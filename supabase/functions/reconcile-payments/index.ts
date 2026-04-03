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
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const mpAccessToken = Deno.env.get("MERCADO_PAGO_ACCESS_TOKEN");
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    if (!mpAccessToken) {
      return new Response(JSON.stringify({ error: "MERCADO_PAGO_ACCESS_TOKEN not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Find all pending pagamentos with external references (real MP payments)
    const { data: pendingPayments, error } = await supabase
      .from("pagamentos")
      .select("id, inscrito_id, referencia_externa, status")
      .eq("status", "pendente")
      .not("referencia_externa", "is", null)
      .not("referencia_externa", "like", "PENDING-%")
      .not("referencia_externa", "like", "SIM-%");

    if (error) {
      console.error("[reconcile] Error fetching pending payments:", error);
      return new Response(JSON.stringify({ error: "DB error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`[reconcile] Found ${pendingPayments?.length || 0} pending payments to check`);

    const results: any[] = [];

    for (const pag of pendingPayments || []) {
      try {
        const mpResponse = await fetch(`https://api.mercadopago.com/v1/payments/${pag.referencia_externa}`, {
          headers: { "Authorization": `Bearer ${mpAccessToken}` },
        });

        if (!mpResponse.ok) {
          console.warn(`[reconcile] MP API error for ${pag.referencia_externa}:`, mpResponse.status);
          results.push({ id: pag.id, ref: pag.referencia_externa, result: "mp_error" });
          continue;
        }

        const payment = await mpResponse.json();
        let newStatus: "pendente" | "aprovado" | "cancelado";

        switch (payment.status) {
          case "approved": newStatus = "aprovado"; break;
          case "rejected":
          case "cancelled":
          case "refunded":
          case "charged_back": newStatus = "cancelado"; break;
          default: newStatus = "pendente";
        }

        if (newStatus !== "pendente") {
          const statusDetail = payment.status_detail || null;
          const motivoRecusa = statusDetail
            ? `${payment.status}|${statusDetail}|${payment.payment_type_id || "unknown"}`
            : null;

          await supabase.from("pagamentos").update({
            status: newStatus,
            status_detail: statusDetail,
            motivo_recusa: motivoRecusa,
          }).eq("id", pag.id);

          await supabase.from("inscritos").update({
            status_pagamento: newStatus,
          }).eq("id", pag.inscrito_id);

          if (newStatus === "aprovado") {
            await supabase.from("leads").update({ status: "convertido" }).eq("inscrito_id", pag.inscrito_id);

            // Send confirmation email
            try {
              const { data: inscrito } = await supabase
                .from("inscritos")
                .select("nome, email, tipo_ingresso, valor")
                .eq("id", pag.inscrito_id)
                .single();

              if (inscrito) {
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
              }
            } catch (emailErr) {
              console.error("[reconcile] Email error:", emailErr);
            }
          }

          console.log(`[reconcile] Updated ${pag.referencia_externa}: ${newStatus}`);
          results.push({ id: pag.id, ref: pag.referencia_externa, result: newStatus });
        } else {
          results.push({ id: pag.id, ref: pag.referencia_externa, result: "still_pending" });
        }
      } catch (err) {
        console.error(`[reconcile] Error processing ${pag.referencia_externa}:`, err);
        results.push({ id: pag.id, ref: pag.referencia_externa, result: "error" });
      }
    }

    // Also check inscritos with pending status but NO pagamento record
    const { data: orphanInscritos } = await supabase
      .from("inscritos")
      .select("id")
      .eq("status_pagamento", "pendente");

    const inscritoIds = (orphanInscritos || []).map(i => i.id);
    const { data: pagRecords } = await supabase
      .from("pagamentos")
      .select("inscrito_id")
      .in("inscrito_id", inscritoIds);

    const withPayment = new Set((pagRecords || []).map(p => p.inscrito_id));
    const orphans = inscritoIds.filter(id => !withPayment.has(id));

    const summary = {
      checked: pendingPayments?.length || 0,
      updated: results.filter(r => r.result === "aprovado" || r.result === "cancelado").length,
      still_pending: results.filter(r => r.result === "still_pending").length,
      orphan_inscritos_no_payment: orphans.length,
      details: results,
    };

    console.log("[reconcile] Summary:", JSON.stringify(summary));

    return new Response(JSON.stringify(summary), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[reconcile] Error:", error);
    return new Response(JSON.stringify({ error: "Reconciliation failed" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
