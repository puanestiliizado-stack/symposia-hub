import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-access-token",
};

async function verifyMercadoPagoSignature(
  xSignature: string,
  xRequestId: string,
  dataId: string,
  secret: string
): Promise<boolean> {
  const parts: Record<string, string> = {};
  for (const part of xSignature.split(",")) {
    const [key, ...valueParts] = part.split("=");
    parts[key.trim()] = valueParts.join("=").trim();
  }

  const ts = parts["ts"];
  const v1 = parts["v1"];
  if (!ts || !v1) return false;

  const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signatureBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(manifest));

  const computedHex = Array.from(new Uint8Array(signatureBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  return computedHex === v1;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method === "GET") {
    return new Response(JSON.stringify({ status: "ok" }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    console.log("[mp-webhook] POST received");

    let body: any;
    try {
      const rawText = await req.text();
      if (!rawText || rawText.trim() === "") {
        return new Response(JSON.stringify({ received: true }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      body = JSON.parse(rawText);
    } catch {
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // === SIGNATURE VERIFICATION ===
    const xSignature = req.headers.get("x-signature");
    const xRequestId = req.headers.get("x-request-id");

    if (!xSignature || !xRequestId) {
      console.warn("[mp-webhook] Missing signature headers");
      return new Response(JSON.stringify({ error: "Invalid request" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const webhookSecret = Deno.env.get("MERCADO_PAGO_WEBHOOK_SECRET");
    if (!webhookSecret) {
      console.error("[mp-webhook] MERCADO_PAGO_WEBHOOK_SECRET not configured");
      return new Response(JSON.stringify({ error: "Server config error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const dataId = body.data?.id?.toString() || "";
    const isValid = await verifyMercadoPagoSignature(xSignature, xRequestId, dataId, webhookSecret);

    if (!isValid) {
      console.warn("[mp-webhook] Invalid signature");
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("[mp-webhook] Signature verified. Body:", JSON.stringify(body));

    // Only process payment events
    if (body.type !== "payment" && body.action !== "payment.updated" && body.action !== "payment.created") {
      console.log("[mp-webhook] Ignoring:", body.type, body.action);
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const paymentId = body.data?.id;
    if (!paymentId) {
      return new Response(JSON.stringify({ error: "No payment ID" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // === FETCH PAYMENT FROM MERCADO PAGO API ===
    const mpAccessToken = Deno.env.get("MERCADO_PAGO_ACCESS_TOKEN");
    if (!mpAccessToken) {
      console.error("[mp-webhook] MERCADO_PAGO_ACCESS_TOKEN not configured");
      return new Response(JSON.stringify({ error: "Config error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const mpResponse = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { "Authorization": `Bearer ${mpAccessToken}` },
    });

    if (!mpResponse.ok) {
      console.error("[mp-webhook] MP API error:", mpResponse.status);
      return new Response(JSON.stringify({ error: "Payment verification failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const payment = await mpResponse.json();
    const statusDetail = payment.status_detail || null;
    const motivoRecusa = statusDetail
      ? `${payment.status}|${statusDetail}|${payment.payment_type_id || "unknown"}`
      : null;

    console.log("[mp-webhook] Payment:", payment.id, "status:", payment.status, "ref:", payment.external_reference);

    if (!payment.external_reference) {
      console.error("[mp-webhook] No external_reference");
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const inscritoId = payment.external_reference;
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Map status
    let statusPagamento: "pendente" | "aprovado" | "cancelado";
    switch (payment.status) {
      case "approved": statusPagamento = "aprovado"; break;
      case "rejected":
      case "cancelled":
      case "refunded":
      case "charged_back": statusPagamento = "cancelado"; break;
      default: statusPagamento = "pendente";
    }

    // === IDEMPOTENCY: check existing payment record ===
    const { data: existingPag } = await supabase
      .from("pagamentos")
      .select("id, status")
      .eq("referencia_externa", String(paymentId))
      .maybeSingle();

    if (existingPag && existingPag.status === statusPagamento) {
      console.log(`[mp-webhook] Already processed ${paymentId} as ${statusPagamento} — skipping`);
      return new Response(JSON.stringify({ received: true, skipped: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const metodo = payment.payment_type_id === "credit_card" || payment.payment_type_id === "debit_card"
      ? "cartao"
      : "pix";

    // === STEP 1: Upsert payment record ===
    if (existingPag) {
      const { error: updatePagErr } = await supabase
        .from("pagamentos")
        .update({
          status: statusPagamento,
          status_detail: statusDetail,
          motivo_recusa: motivoRecusa,
        })
        .eq("id", existingPag.id);
      if (updatePagErr) console.error("[mp-webhook] Update pagamento error:", updatePagErr);
      else console.log("[mp-webhook] Pagamento updated:", existingPag.id);
    } else {
      const { error: insertPagErr } = await supabase.from("pagamentos").insert({
        inscrito_id: inscritoId,
        valor: Number(payment.transaction_amount),
        metodo,
        status: statusPagamento,
        referencia_externa: String(paymentId),
        status_detail: statusDetail,
        motivo_recusa: motivoRecusa,
      });
      if (insertPagErr) console.error("[mp-webhook] Insert pagamento error:", insertPagErr);
      else console.log("[mp-webhook] Pagamento inserted for:", inscritoId);
    }

    // === STEP 2: Update inscrito status ===
    const { error: updateInscritoErr } = await supabase
      .from("inscritos")
      .update({ status_pagamento: statusPagamento })
      .eq("id", inscritoId);

    if (updateInscritoErr) {
      console.error("[mp-webhook] Update inscrito error:", updateInscritoErr);
    } else {
      console.log("[mp-webhook] Inscrito updated to:", statusPagamento);
    }

    // === STEP 3: Update lead ===
    if (statusPagamento === "aprovado") {
      const { error: leadErr } = await supabase
        .from("leads")
        .update({ status: "convertido" })
        .eq("inscrito_id", inscritoId);
      if (leadErr) console.error("[mp-webhook] Lead update error:", leadErr);
      else console.log("[mp-webhook] Lead convertido for:", inscritoId);
    }

    // === STEP 4: Send email ONLY after all DB updates succeed ===
    if (statusPagamento === "aprovado") {
      try {
        const { data: inscritoData } = await supabase
          .from("inscritos")
          .select("nome, email, tipo_ingresso, valor, email_enviado")
          .eq("id", inscritoId)
          .single();

        if (inscritoData && !inscritoData.email_enviado) {
          const emailResp = await fetch(`${supabaseUrl}/functions/v1/send-confirmation-email`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${supabaseServiceKey}`,
            },
            body: JSON.stringify({
              to: inscritoData.email,
              nome: inscritoData.nome,
              tipo: "pagamento_aprovado",
              tipo_ingresso: inscritoData.tipo_ingresso,
              valor: inscritoData.valor,
            }),
          });

          if (emailResp.ok) {
            await supabase.from("inscritos").update({ email_enviado: true } as any).eq("id", inscritoId);
            console.log("[mp-webhook] Email sent to:", inscritoData.email);
          } else {
            console.error("[mp-webhook] Email send failed:", await emailResp.text());
          }
        } else if (inscritoData?.email_enviado) {
          console.log("[mp-webhook] Email already sent for:", inscritoId);
        }
      } catch (emailError) {
        console.error("[mp-webhook] Email error:", emailError);
      }
    }

    return new Response(JSON.stringify({ received: true, status: statusPagamento }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[mp-webhook] Error:", error);
    return new Response(JSON.stringify({ error: "Webhook processing failed" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
