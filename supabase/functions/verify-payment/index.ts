import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { payment_id, external_reference, collection_status } = await req.json();

    console.log("[verify-payment] Called with:", {
      payment_id,
      external_reference,
      collection_status,
    });

    if (!external_reference) {
      console.warn("[verify-payment] Missing external_reference");
      return new Response(JSON.stringify({ error: "Missing external_reference" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check current inscrito status
    const { data: inscrito, error: inscritoError } = await supabase
      .from("inscritos")
      .select("id, status_pagamento, nome, email, tipo_ingresso, valor")
      .eq("id", external_reference)
      .single();

    if (inscritoError || !inscrito) {
      console.error("[verify-payment] Inscrito not found:", external_reference, inscritoError);
      return new Response(JSON.stringify({ error: "Inscrição não encontrada" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("[verify-payment] Inscrito found:", inscrito.id, "current status:", inscrito.status_pagamento);

    // Already approved — no need to verify
    if (inscrito.status_pagamento === "aprovado") {
      console.log("[verify-payment] Already approved, skipping");
      return new Response(JSON.stringify({ status: "aprovado", already_approved: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // If we have a payment_id, verify directly with Mercado Pago API
    if (payment_id) {
      const mpAccessToken = Deno.env.get("MERCADO_PAGO_ACCESS_TOKEN");
      if (!mpAccessToken) {
        console.error("[verify-payment] MERCADO_PAGO_ACCESS_TOKEN not configured");
        return new Response(JSON.stringify({ error: "Config error" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      console.log("[verify-payment] Fetching payment from MP API:", payment_id);

      const mpResponse = await fetch(`https://api.mercadopago.com/v1/payments/${payment_id}`, {
        headers: { "Authorization": `Bearer ${mpAccessToken}` },
      });

      if (!mpResponse.ok) {
        console.error("[verify-payment] MP API error:", mpResponse.status, await mpResponse.text());
        return new Response(JSON.stringify({ status: "pendente", verified: false }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const payment = await mpResponse.json();
      console.log("[verify-payment] MP payment:", {
        id: payment.id,
        status: payment.status,
        status_detail: payment.status_detail,
        external_reference: payment.external_reference,
        payment_type_id: payment.payment_type_id,
      });

      // Verify external_reference matches
      if (payment.external_reference !== external_reference) {
        console.warn("[verify-payment] External reference mismatch:", payment.external_reference, "vs", external_reference);
        return new Response(JSON.stringify({ status: "pendente", verified: false }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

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

      console.log("[verify-payment] Mapped status:", statusPagamento, "from MP status:", payment.status);

      // Update inscrito
      if (statusPagamento !== inscrito.status_pagamento) {
        const { error: updateErr } = await supabase
          .from("inscritos")
          .update({ status_pagamento: statusPagamento })
          .eq("id", inscrito.id);

        if (updateErr) {
          console.error("[verify-payment] Failed to update inscrito:", updateErr);
        } else {
          console.log("[verify-payment] Inscrito updated to:", statusPagamento);
        }

        // Record payment
        const metodo = payment.payment_type_id === "credit_card" || payment.payment_type_id === "debit_card"
          ? "cartao"
          : "pix";

        const statusDetail = payment.status_detail || null;
        const motivoRecusa = statusDetail
          ? `${payment.status}|${statusDetail}|${payment.payment_type_id || "unknown"}`
          : null;

        // Check if payment already exists
        const { data: existingPag } = await supabase
          .from("pagamentos")
          .select("id")
          .eq("referencia_externa", String(payment_id))
          .maybeSingle();

        if (existingPag) {
          await supabase
            .from("pagamentos")
            .update({
              status: statusPagamento,
              status_detail: statusDetail,
              motivo_recusa: motivoRecusa,
            })
            .eq("id", existingPag.id);
          console.log("[verify-payment] Existing pagamento updated:", existingPag.id);
        } else {
          const { error: insertErr } = await supabase.from("pagamentos").insert({
            inscrito_id: inscrito.id,
            valor: Number(payment.transaction_amount),
            metodo,
            status: statusPagamento,
            referencia_externa: String(payment_id),
            status_detail: statusDetail,
            motivo_recusa: motivoRecusa,
          });
          if (insertErr) {
            console.error("[verify-payment] Failed to insert pagamento:", insertErr);
          } else {
            console.log("[verify-payment] New pagamento inserted");
          }
        }

        // Update lead status
        if (statusPagamento === "aprovado") {
          await supabase
            .from("leads")
            .update({ status: "convertido" })
            .eq("inscrito_id", inscrito.id);
          console.log("[verify-payment] Lead marked as convertido");

          // Send confirmation email
          try {
            const emailResp = await fetch(`${supabaseUrl}/functions/v1/send-confirmation-email`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${supabaseServiceKey}`,
              },
              body: JSON.stringify({
                to: inscrito.email,
                nome: inscrito.nome,
                tipo: "pagamento_aprovado",
                tipo_ingresso: inscrito.tipo_ingresso,
                valor: inscrito.valor,
              }),
            });
            console.log("[verify-payment] Email sent:", emailResp.ok);
          } catch (emailErr) {
            console.error("[verify-payment] Email send failed:", emailErr);
          }
        }
      }

      return new Response(JSON.stringify({ status: statusPagamento, verified: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // No payment_id — try to find payment in pagamentos table
    const { data: latestPag } = await supabase
      .from("pagamentos")
      .select("referencia_externa, status")
      .eq("inscrito_id", inscrito.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (latestPag && latestPag.referencia_externa && latestPag.status === "pendente") {
      // Try to verify this payment with MP
      const mpAccessToken = Deno.env.get("MERCADO_PAGO_ACCESS_TOKEN");
      if (mpAccessToken) {
        console.log("[verify-payment] No payment_id provided, checking latest pagamento:", latestPag.referencia_externa);
        const mpResponse = await fetch(`https://api.mercadopago.com/v1/payments/${latestPag.referencia_externa}`, {
          headers: { "Authorization": `Bearer ${mpAccessToken}` },
        });
        if (mpResponse.ok) {
          const payment = await mpResponse.json();
          console.log("[verify-payment] Found payment via fallback:", payment.id, "status:", payment.status);
          if (payment.status === "approved") {
            await supabase.from("inscritos").update({ status_pagamento: "aprovado" }).eq("id", inscrito.id);
            await supabase.from("pagamentos").update({ status: "aprovado" }).eq("referencia_externa", latestPag.referencia_externa);
            await supabase.from("leads").update({ status: "convertido" }).eq("inscrito_id", inscrito.id);
            console.log("[verify-payment] Fallback approved inscrito:", inscrito.id);
            return new Response(JSON.stringify({ status: "aprovado", verified: true }), {
              status: 200,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
          }
        }
      }
    }

    console.log("[verify-payment] Returning current status:", inscrito.status_pagamento);
    return new Response(JSON.stringify({ status: inscrito.status_pagamento, verified: false }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[verify-payment] Error:", error);
    return new Response(JSON.stringify({ error: "Erro ao verificar pagamento" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
