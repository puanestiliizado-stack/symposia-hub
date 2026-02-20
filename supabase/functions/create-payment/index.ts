import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-access-token",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const accessToken = req.headers.get("x-access-token");
    if (!accessToken) {
      return new Response(JSON.stringify({ error: "Token de acesso não fornecido." }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { success_url, failure_url } = await req.json();

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch inscrito by access_token
    const { data: inscrito, error: fetchError } = await supabase
      .from("inscritos")
      .select("id, nome, email, tipo_ingresso, valor, status_pagamento")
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

    const mpAccessToken = Deno.env.get("MERCADO_PAGO_ACCESS_TOKEN");
    if (!mpAccessToken) {
      console.error("MERCADO_PAGO_ACCESS_TOKEN not configured");
      return new Response(JSON.stringify({ error: "Configuração de pagamento indisponível." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create Mercado Pago preference
    const preference = {
      items: [
        {
          title: `Ingresso ${inscrito.tipo_ingresso === "vip" ? "Geral" : "Estudante"} - II Simpósio TEA & TDAH`,
          quantity: 1,
          unit_price: Number(inscrito.valor),
          currency_id: "BRL",
        },
      ],
      payer: {
        name: inscrito.nome,
        email: inscrito.email,
      },
      payment_methods: {
        excluded_payment_types: [
          { id: "ticket" },
        ],
        installments: 6,
      },
      back_urls: {
        success: success_url,
        failure: failure_url,
        pending: success_url,
      },
      auto_return: "approved",
      external_reference: inscrito.id,
      notification_url: `${Deno.env.get("SUPABASE_URL")}/functions/v1/mp-webhook`,
      statement_descriptor: "SIMPOSIO TEA TDAH",
    };

    const mpResponse = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${mpAccessToken}`,
      },
      body: JSON.stringify(preference),
    });

    const mpData = await mpResponse.json();

    if (!mpResponse.ok) {
      console.error("Mercado Pago error:", JSON.stringify(mpData));
      return new Response(JSON.stringify({ error: "Erro ao criar pagamento no Mercado Pago." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Preference created:", mpData.id, "for inscrito:", inscrito.id);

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
