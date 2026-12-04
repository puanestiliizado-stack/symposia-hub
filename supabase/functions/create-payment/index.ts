import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { sendRegistrationEmail } from '../_shared/payment-safety.ts';
import { checkoutAmount, checkoutReturnUrls, savedCouponConflict } from '../_shared/checkout-safety.ts';

const MP_TIMEOUT_MS = 20000;
const MP_MAX_RETRIES = 3;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-access-token",
};

async function createMercadoPagoPreference(preference: unknown, mpAccessToken: string) {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= MP_MAX_RETRIES; attempt++) {
    try {
      const mpResponse = await fetch("https://api.mercadopago.com/checkout/preferences", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${mpAccessToken}`,
        },
        body: JSON.stringify(preference),
        signal: AbortSignal.timeout(MP_TIMEOUT_MS),
      });

      const contentType = mpResponse.headers.get("content-type") || "";
      const mpData = contentType.includes("application/json")
        ? await mpResponse.json()
        : { raw: await mpResponse.text() };

      if (mpResponse.status >= 400 && mpResponse.status < 500) {
        const message = (mpData as any)?.message || "Erro de validação no pagamento.";
        throw new Error(`MP_CLIENT_ERROR_${mpResponse.status}:${message}`);
      }

      if (!mpResponse.ok) {
        throw new Error(`MP_SERVER_ERROR_${mpResponse.status}`);
      }

      if (!(mpData as any)?.id || !(mpData as any)?.init_point) {
        throw new Error("MP_INVALID_RESPONSE");
      }

      return mpData;
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      lastError = err;

      const nonRetryable = err.message.startsWith("MP_CLIENT_ERROR_") || err.message === "MP_INVALID_RESPONSE";
      if (nonRetryable || attempt === MP_MAX_RETRIES) {
        break;
      }

      await sleep(1000 * 2 ** (attempt - 1));
    }
  }

  throw lastError ?? new Error("MP_UNKNOWN_ERROR");
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== 'POST') return new Response(JSON.stringify({ error: 'Método não permitido.' }), { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  try {
    const accessToken = req.headers.get("x-access-token");
    if (!accessToken || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(accessToken)) {
      return new Response(JSON.stringify({ error: "Token de acesso não fornecido." }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { success_url, failure_url, cupom_codigo, payment_method } = await req.json();
    if (!['pix', 'cartao'].includes(payment_method) || (cupom_codigo != null && (typeof cupom_codigo !== 'string' || cupom_codigo.length > 100))) {
      return new Response(JSON.stringify({ error: 'Dados de pagamento inválidos.' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    const isPix = payment_method === "pix";

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch inscrito by access_token
    const { data: inscrito, error: fetchError } = await supabase
      .from("inscritos")
      .select("id, nome, email, tipo_ingresso, valor, status_pagamento, cupom_codigo, edition_id")
      .eq("access_token", accessToken)
      .single();

    if (fetchError || !inscrito) {
      console.error("Inscrito not found:", fetchError);
      return new Response(JSON.stringify({ error: "Inscrição não encontrada." }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (inscrito.status_pagamento === "aprovado") {
      return new Response(JSON.stringify({ error: "Pagamento já foi aprovado." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: edition, error: editionError } = await supabase.from('event_editions').select('status').eq('id', inscrito.edition_id).single();
    if (editionError || !edition) throw new Error('EDITION_LOOKUP_FAILED');
    if (edition.status !== 'ativo') return new Response(JSON.stringify({ error: 'As vendas desta edição estão encerradas.' }), { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    if (savedCouponConflict(inscrito.cupom_codigo, cupom_codigo)) return new Response(JSON.stringify({ error: 'Esta inscrição já possui um cupom vinculado. Ele será preservado nas novas tentativas de pagamento.' }), { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    const returnUrls = checkoutReturnUrls(success_url, inscrito.id, accessToken);

    // NO automatic discounts — price is always the full registered value
    let finalPrice = checkoutAmount(Number(inscrito.valor));

    // === COUPON VALIDATION (only source of discount) ===
    let appliedCupom: string | null = null;

    // On retries the checkout may not resend the coupon; reuse the one already
    // saved on the registration so the charge matches payment verification.
    const requestedCupom = (typeof cupom_codigo === "string" && cupom_codigo.trim()) ? cupom_codigo : inscrito.cupom_codigo;
    if (requestedCupom && typeof requestedCupom === "string") {
      const code = requestedCupom.trim().toUpperCase();
      const holdsSaved = (inscrito.cupom_codigo || "").toUpperCase() === code;

      const { data: cupom, error: cupomError } = await supabase
        .from("cupons")
        .select("id, codigo, desconto_percentual, tipo_ingresso, limite_usos, usos_atuais, ativo, edition_id")
        .eq("codigo", code)
        .single();

      if (cupomError || !cupom || (!cupom.ativo && !holdsSaved)) {
        return new Response(JSON.stringify({ error: "Cupom inválido ou expirado." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if ((cupom.tipo_ingresso !== "todos" && cupom.tipo_ingresso !== inscrito.tipo_ingresso) || (cupom.edition_id && cupom.edition_id !== inscrito.edition_id)) {
        return new Response(JSON.stringify({ error: "Cupom não válido para este tipo de ingresso." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Same inscrito retrying with its own coupon does not consume another use
      const alreadyHolds = (inscrito.cupom_codigo || "").toUpperCase() === cupom.codigo;
      if (!alreadyHolds && cupom.usos_atuais >= cupom.limite_usos) {
        return new Response(JSON.stringify({ error: "Cupom esgotado." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Apply coupon discount on the full price
      finalPrice = checkoutAmount(finalPrice, Number(cupom.desconto_percentual));
      appliedCupom = cupom.codigo;

      // Increment usage atomically
      if (!alreadyHolds) {
        const { error: usageError } = await supabase.rpc("increment_cupom_uso" as any, { cupom_id: cupom.id });
        if (usageError) throw new Error('COUPON_USAGE_FAILED');
      }

      // Save coupon on inscrito
      const { error: couponSaveError } = await supabase
        .from("inscritos")
        .update({ cupom_codigo: appliedCupom } as any)
        .eq("id", inscrito.id);
      if (couponSaveError) throw new Error('COUPON_SAVE_FAILED');

      console.log(`Coupon ${appliedCupom} applied. Original: ${inscrito.valor}, After coupon: ${finalPrice}`);
    }

    // === 100% DISCOUNT — auto-approve without payment ===
    if (finalPrice <= 0) {
      console.log(`Free ticket via coupon ${appliedCupom} for inscrito ${inscrito.id}`);

      const { error: courtesyError } = await supabase.rpc('finalize_formal_courtesy', {
        p_inscrito_id: inscrito.id, p_code: appliedCupom,
      });
      if (courtesyError) throw new Error('COURTESY_PERSIST_FAILED');

      // Sender verifies the persisted formal courtesy and marks only provider acceptance.
      try { await sendRegistrationEmail(supabaseUrl, supabaseServiceKey, inscrito.id, 'pagamento_aprovado'); }
      catch { console.error('courtesy_email_failed'); }

      return new Response(JSON.stringify({
        free: true,
        redirect_url: returnUrls.success,
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const mpAccessToken = Deno.env.get("MERCADO_PAGO_ACCESS_TOKEN");
    if (!mpAccessToken) {
      console.error("MERCADO_PAGO_ACCESS_TOKEN not configured");
      return new Response(JSON.stringify({ error: "Configuração de pagamento indisponível." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Build payment method restrictions based on selection
    const paymentMethods = isPix
      ? {
          excluded_payment_types: [
            { id: "credit_card" },
            { id: "debit_card" },
            { id: "ticket" },
          ],
        }
      : {
          excluded_payment_types: [
            { id: "ticket" },
            { id: "bank_transfer" },
          ],
          // Up to 6 installments; interest is charged to the buyer by Mercado Pago
          installments: 6,
        };

    const titleSuffix = appliedCupom ? `(Cupom: ${appliedCupom})` : "";

    const preference = {
      items: [
        {
          title: `Ingresso ${inscrito.tipo_ingresso === "vip" ? "Geral" : "Estudante"} - ${inscrito.edition_id === "00000000-0000-0000-0000-000000000003" ? "III" : "II"} Simpósio TEA & TDAH ${titleSuffix}`.trim(),
          quantity: 1,
          unit_price: finalPrice,
          currency_id: "BRL",
        },
      ],
      payer: {
        name: inscrito.nome,
        email: inscrito.email,
      },
      payment_methods: paymentMethods,
      back_urls: returnUrls,
      auto_return: "approved",
      external_reference: inscrito.id,
      notification_url: `${Deno.env.get("SUPABASE_URL")}/functions/v1/mp-webhook`,
      statement_descriptor: "SIMPOSIO TEA TDAH",
    };

    let mpData: any;

    try {
      mpData = await createMercadoPagoPreference(preference, mpAccessToken);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error("Mercado Pago create preference error:", message);

      const isClientError = message.startsWith("MP_CLIENT_ERROR_");
      const status = isClientError ? 400 : 502;

      return new Response(JSON.stringify({
        error: isClientError
          ? "Não foi possível iniciar o pagamento. Verifique os dados e tente novamente."
          : "O provedor de pagamento está instável no momento. Tente novamente em alguns instantes."
      }), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Preference created:", mpData.id, "for inscrito:", inscrito.id, "method:", payment_method, "price:", finalPrice);

    return new Response(JSON.stringify({
      checkout_url: mpData.init_point,
      preference_id: mpData.id,
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Create payment error:", error);
    return new Response(JSON.stringify({ error: "Erro ao processar pagamento." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
