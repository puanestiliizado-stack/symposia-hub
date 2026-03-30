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

    if (!external_reference) {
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
      console.error("Inscrito not found:", external_reference);
      return new Response(JSON.stringify({ error: "Inscrição não encontrada" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Already approved — no need to verify
    if (inscrito.status_pagamento === "aprovado") {
      return new Response(JSON.stringify({ status: "aprovado", already_approved: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // If we have a payment_id, verify directly with Mercado Pago API
    if (payment_id) {
      const mpAccessToken = Deno.env.get("MERCADO_PAGO_ACCESS_TOKEN");
      if (!mpAccessToken) {
        console.error("MERCADO_PAGO_ACCESS_TOKEN not configured");
        return new Response(JSON.stringify({ error: "Config error" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const mpResponse = await fetch(`https://api.mercadopago.com/v1/payments/${payment_id}`, {
        headers: { "Authorization": `Bearer ${mpAccessToken}` },
      });

      if (!mpResponse.ok) {
        console.error("Failed to fetch payment from MP:", mpResponse.status);
        return new Response(JSON.stringify({ status: "pendente", verified: false }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const payment = await mpResponse.json();
      console.log("MP payment verified:", payment.id, "status:", payment.status, "ref:", payment.external_reference);

      // Verify external_reference matches
      if (payment.external_reference !== external_reference) {
        console.warn("External reference mismatch:", payment.external_reference, "vs", external_reference);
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

      // Update inscrito
      if (statusPagamento !== inscrito.status_pagamento) {
        await supabase
          .from("inscritos")
          .update({ status_pagamento: statusPagamento })
          .eq("id", inscrito.id);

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
        } else {
          await supabase.from("pagamentos").insert({
            inscrito_id: inscrito.id,
            valor: Number(payment.transaction_amount),
            metodo,
            status: statusPagamento,
            referencia_externa: String(payment_id),
            status_detail: statusDetail,
            motivo_recusa: motivoRecusa,
          });
        }

        // Update lead status
        if (statusPagamento === "aprovado") {
          await supabase
            .from("leads")
            .update({ status: "convertido" })
            .eq("inscrito_id", inscrito.id);

          // Send confirmation email
          try {
            await fetch(`${supabaseUrl}/functions/v1/send-confirmation-email`, {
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
            console.log("Confirmation email sent via verify-payment");
          } catch (emailErr) {
            console.error("Email send failed:", emailErr);
          }
        }

        console.log(`Inscrito ${inscrito.id} updated to ${statusPagamento} via verify-payment`);
      }

      return new Response(JSON.stringify({ status: statusPagamento, verified: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // No payment_id — return current status
    return new Response(JSON.stringify({ status: inscrito.status_pagamento, verified: false }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Verify payment error:", error);
    return new Response(JSON.stringify({ error: "Erro ao verificar pagamento" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
