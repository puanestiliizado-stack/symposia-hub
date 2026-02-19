import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-access-token",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Handle GET requests (Mercado Pago URL verification)
  if (req.method === "GET") {
    console.log("GET request received (URL verification)");
    return new Response(JSON.stringify({ status: "ok" }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    // Safely parse body - Mercado Pago sometimes sends empty bodies
    let body: any;
    try {
      const text = await req.text();
      if (!text || text.trim() === "") {
        console.log("Empty body received, acknowledging");
        return new Response(JSON.stringify({ received: true }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      body = JSON.parse(text);
    } catch (parseError) {
      console.error("Failed to parse body:", parseError);
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Webhook received:", JSON.stringify(body));

    // Mercado Pago sends different notification types
    // We care about "payment" type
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

    // Fetch payment details from Mercado Pago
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

    const payment = await mpResponse.json();
    console.log("Payment details:", payment.id, "status:", payment.status, "external_ref:", payment.external_reference);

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

    // Also record in pagamentos table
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
      }, { onConflict: "referencia_externa" });

    if (pagamentoError) {
      console.error("Error recording pagamento:", pagamentoError);
    }

    console.log(`Inscrito ${inscritoId} updated to ${statusPagamento}`);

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
