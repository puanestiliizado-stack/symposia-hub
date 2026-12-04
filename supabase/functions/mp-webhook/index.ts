import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-access-token",
};

import { verifySignature, syncVerifiedPayment, sendRegistrationEmail } from '../_shared/payment-safety.ts';
import { isTestReference, handleTestPayment, resendTestEmail } from '../_shared/test-r1.ts';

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

    const dataId = new URL(req.url).searchParams.get("data.id") || body.data?.id?.toString() || "";
    if (dataId !== String(body.data?.id || "")) return new Response("Invalid ID", { status: 400, headers: corsHeaders });
    const isValid = await verifySignature(xSignature, xRequestId, dataId, webhookSecret);

    if (!isValid) {
      console.warn("[mp-webhook] Invalid signature");
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("[mp-webhook] Signature verified");

    // Only process payment events
    if (body.type !== "payment" && body.action !== "payment.updated" && body.action !== "payment.created") {
      console.log("[mp-webhook] Ignoring:", body.type, body.action);
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const paymentId = body.data?.id;
    if (!paymentId || !/^\d+$/.test(String(paymentId))) {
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
      await mpResponse.text();
      if (mpResponse.status === 404) return new Response(JSON.stringify({ received: true }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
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
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Isolated R$1 test purchase: never touches inscritos, vagas, cupons or registration emails.
    if (isTestReference(payment.external_reference)) {
      const resendKey = Deno.env.get("RESEND_API_KEY") || "";
      const t = await handleTestPayment(supabase, payment, String(paymentId), (to, code, key) => resendTestEmail(resendKey, to, code, key));
      console.log("[mp-webhook] test_r1", t.status, t.email);
      return new Response(JSON.stringify({ received: true, status: t.status }), { status: t.email === 'failed' ? 503 : 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const result = await syncVerifiedPayment(supabase, payment, String(paymentId));
    if (result.status === 'aprovado') {
      const sent = await sendRegistrationEmail(supabaseUrl, supabaseServiceKey, result.id, 'pagamento_aprovado');
      if (!sent) return new Response(JSON.stringify({ error: 'Email retry required' }), { status: 503, headers: corsHeaders });
    }
    return new Response(JSON.stringify({ received: true, status: result.status }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error("webhook_processing_failed");
    return new Response(JSON.stringify({ error: "Webhook processing failed" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
