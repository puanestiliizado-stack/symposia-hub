import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-access-token",
};

/**
 * Verify Mercado Pago webhook signature using HMAC-SHA256.
 * Follows: https://www.mercadopago.com.br/developers/en/docs/your-integrations/notifications/webhooks
 */
async function verifyMercadoPagoSignature(
  xSignature: string,
  xRequestId: string,
  dataId: string,
  secret: string
): Promise<boolean> {
  // Parse x-signature header: "ts=...,v1=..."
  const parts: Record<string, string> = {};
  for (const part of xSignature.split(",")) {
    const [key, ...valueParts] = part.split("=");
    parts[key.trim()] = valueParts.join("=").trim();
  }

  const ts = parts["ts"];
  const v1 = parts["v1"];
  if (!ts || !v1) return false;

  // Build the manifest string per MP docs
  const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`;

  // Generate HMAC-SHA256
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signatureBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(manifest));

  // Convert to hex
  const computedHex = Array.from(new Uint8Array(signatureBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  return computedHex === v1;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Only accept POST requests (and GET for MP URL verification)
  if (req.method === "GET") {
    console.log("GET request received (URL verification)");
    return new Response(JSON.stringify({ status: "ok" }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  if (req.method !== "POST") {
    console.warn(`Rejected ${req.method} request`);
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    console.log("[mp-webhook] POST received from:", req.headers.get("user-agent"));
    // Safely parse body
    let body: any;
    let rawText: string;
    try {
      rawText = await req.text();
      if (!rawText || rawText.trim() === "") {
        console.log("Empty body received, acknowledging");
        return new Response(JSON.stringify({ received: true }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      body = JSON.parse(rawText);
    } catch (parseError) {
      console.error("Failed to parse body:", parseError);
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // === SIGNATURE VERIFICATION ===
    const xSignature = req.headers.get("x-signature");
    const xRequestId = req.headers.get("x-request-id");

    if (!xSignature || !xRequestId) {
      console.warn("Missing signature headers - rejecting request");
      return new Response(JSON.stringify({ error: "Invalid request" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const webhookSecret = Deno.env.get("MERCADO_PAGO_WEBHOOK_SECRET");
    if (!webhookSecret) {
      console.error("MERCADO_PAGO_WEBHOOK_SECRET not configured");
      return new Response(JSON.stringify({ error: "Server config error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const dataId = body.data?.id?.toString() || "";
    const isValid = await verifyMercadoPagoSignature(
      xSignature,
      xRequestId,
      dataId,
      webhookSecret
    );

    if (!isValid) {
      console.warn("Invalid webhook signature - rejecting request");
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Webhook signature verified successfully");

    console.log("[mp-webhook] Body:", JSON.stringify(body));

    // Filter event types - only process payment events
    if (body.type !== "payment" && body.action !== "payment.updated" && body.action !== "payment.created") {
      console.log("Ignoring notification type:", body.type, body.action);
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const paymentId = body.data?.id;
    if (!paymentId) {
      console.error("No payment ID in webhook");
      return new Response(JSON.stringify({ error: "No payment ID" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // === FETCH PAYMENT FROM MERCADO PAGO API (server-side validation) ===
    const mpAccessToken = Deno.env.get("MERCADO_PAGO_ACCESS_TOKEN");
    if (!mpAccessToken) {
      console.error("MERCADO_PAGO_ACCESS_TOKEN not configured");
      return new Response(JSON.stringify({ error: "Config error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const mpResponse = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { "Authorization": `Bearer ${mpAccessToken}` },
    });

    if (!mpResponse.ok) {
      console.error("Failed to fetch payment from MP API:", mpResponse.status);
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
    console.log("Payment verified from MP API - id:", payment.id, "status:", payment.status, "status_detail:", statusDetail, "external_ref:", payment.external_reference);

    if (!payment.external_reference) {
      console.error("No external_reference in payment");
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const inscritoId = payment.external_reference;
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // === IDEMPOTENCY CHECK ===
    // Check if this payment was already processed with the same status
    const { data: existingPagamento } = await supabase
      .from("pagamentos")
      .select("status")
      .eq("referencia_externa", String(paymentId))
      .maybeSingle();

    // Map Mercado Pago status to our status
    let statusPagamento: "pendente" | "aprovado" | "cancelado";
    switch (payment.status) {
      case "approved":
        statusPagamento = "aprovado";
        break;
      case "rejected":
      case "cancelled":
      case "refunded":
      case "charged_back":
        statusPagamento = "cancelado";
        break;
      default:
        statusPagamento = "pendente";
    }

    // Skip if already processed with same status (idempotency)
    if (existingPagamento && existingPagamento.status === statusPagamento) {
      console.log(`Payment ${paymentId} already processed with status ${statusPagamento} - skipping`);
      return new Response(JSON.stringify({ received: true, status: statusPagamento, skipped: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Update inscrito status
    const { error: updateError } = await supabase
      .from("inscritos")
      .update({ status_pagamento: statusPagamento })
      .eq("id", inscritoId);

    if (updateError) {
      console.error("Error updating inscrito:", updateError);
      return new Response(JSON.stringify({ error: "Database update failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Record in pagamentos table
    const metodo = payment.payment_type_id === "credit_card" || payment.payment_type_id === "debit_card"
      ? "cartao"
      : "pix";

    const { error: pagamentoError } = await supabase
      .from("pagamentos")
      .upsert({
        inscrito_id: inscritoId,
        valor: Number(payment.transaction_amount),
        metodo,
        status: statusPagamento,
        referencia_externa: String(paymentId),
        status_detail: statusDetail,
        motivo_recusa: motivoRecusa,
      }, { onConflict: "referencia_externa" });

    if (pagamentoError) {
      console.error("Error recording pagamento:", pagamentoError);
    }

    console.log(`Inscrito ${inscritoId} updated to ${statusPagamento}`);

    // Update linked lead status
    if (statusPagamento === "aprovado") {
      try {
        await supabase
          .from("leads")
          .update({ status: "convertido" })
          .eq("inscrito_id", inscritoId);
        console.log("Lead marked as convertido for inscrito:", inscritoId);
      } catch (leadErr) {
        console.error("Failed to update lead status:", leadErr);
      }
    }

    // Send payment approved email
    if (statusPagamento === "aprovado") {
      try {
        const { data: inscritoData } = await supabase
          .from("inscritos")
          .select("nome, email, tipo_ingresso, valor")
          .eq("id", inscritoId)
          .single();

        if (inscritoData) {
          await fetch(`${supabaseUrl}/functions/v1/send-confirmation-email`, {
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
          console.log("Payment approved email sent to:", inscritoData.email);
        }
      } catch (emailError) {
        console.error("Failed to send payment email:", emailError);
      }
    }

    return new Response(JSON.stringify({ received: true, status: statusPagamento }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Webhook error:", error);
    return new Response(JSON.stringify({ error: "Webhook processing failed" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
