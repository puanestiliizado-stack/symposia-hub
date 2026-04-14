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

    console.log("[verify-payment] Called with:", { payment_id, external_reference, collection_status });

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
      .select("id, status_pagamento, nome, email, tipo_ingresso, valor, email_enviado")
      .eq("id", external_reference)
      .single();

    if (inscritoError || !inscrito) {
      console.error("[verify-payment] Inscrito not found:", external_reference);
      return new Response(JSON.stringify({ error: "Inscrição não encontrada" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Already approved — return immediately
    if (inscrito.status_pagamento === "aprovado") {
      console.log("[verify-payment] Already approved");
      return new Response(JSON.stringify({ status: "aprovado", already_approved: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // If we have a payment_id, verify directly with Mercado Pago API
    const mpPaymentId = payment_id || null;
    const mpAccessToken = Deno.env.get("MERCADO_PAGO_ACCESS_TOKEN");

    if (mpPaymentId && mpAccessToken) {
      console.log("[verify-payment] Verifying with MP API:", mpPaymentId);

      const mpResponse = await fetch(`https://api.mercadopago.com/v1/payments/${mpPaymentId}`, {
        headers: { "Authorization": `Bearer ${mpAccessToken}` },
      });

      if (!mpResponse.ok) {
        console.error("[verify-payment] MP API error:", mpResponse.status);
        return new Response(JSON.stringify({ status: "pendente", verified: false }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const payment = await mpResponse.json();
      console.log("[verify-payment] MP payment status:", payment.status, "ref:", payment.external_reference);

      // Verify external_reference matches
      if (payment.external_reference !== external_reference) {
        console.warn("[verify-payment] External reference mismatch");
        return new Response(JSON.stringify({ status: "pendente", verified: false }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      let statusPagamento: "pendente" | "aprovado" | "cancelado";
      switch (payment.status) {
        case "approved": statusPagamento = "aprovado"; break;
        case "rejected":
        case "cancelled":
        case "refunded":
        case "charged_back": statusPagamento = "cancelado"; break;
        default: statusPagamento = "pendente";
      }

      // Only update if status changed
      if (statusPagamento !== inscrito.status_pagamento) {
        const statusDetail = payment.status_detail || null;
        const motivoRecusa = statusDetail
          ? `${payment.status}|${statusDetail}|${payment.payment_type_id || "unknown"}`
          : null;
        const metodo = payment.payment_type_id === "credit_card" || payment.payment_type_id === "debit_card"
          ? "cartao" : "pix";

        // STEP 1: Upsert payment record
        const { data: existingPag } = await supabase
          .from("pagamentos")
          .select("id")
          .eq("referencia_externa", String(mpPaymentId))
          .maybeSingle();

        if (existingPag) {
          await supabase.from("pagamentos").update({
            status: statusPagamento,
            status_detail: statusDetail,
            motivo_recusa: motivoRecusa,
          }).eq("id", existingPag.id);
        } else {
          await supabase.from("pagamentos").insert({
            inscrito_id: inscrito.id,
            valor: Number(payment.transaction_amount),
            metodo,
            status: statusPagamento,
            referencia_externa: String(mpPaymentId),
            status_detail: statusDetail,
            motivo_recusa: motivoRecusa,
          });
        }

        // STEP 2: Update inscrito
        await supabase.from("inscritos")
          .update({ status_pagamento: statusPagamento })
          .eq("id", inscrito.id);

        console.log("[verify-payment] Updated inscrito to:", statusPagamento);

        // STEP 3: Update lead
        if (statusPagamento === "aprovado") {
          await supabase.from("leads")
            .update({ status: "convertido" })
            .eq("inscrito_id", inscrito.id);

          // STEP 4: Send email only if not already sent
          if (!inscrito.email_enviado) {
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
              if (emailResp.ok) {
                await supabase.from("inscritos").update({ email_enviado: true } as any).eq("id", inscrito.id);
                console.log("[verify-payment] Email sent");
              }
            } catch (emailErr) {
              console.error("[verify-payment] Email error:", emailErr);
            }
          }
        }
      }

      return new Response(JSON.stringify({ status: statusPagamento, verified: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // No payment_id — try to find payment in pagamentos table and check with MP
    if (mpAccessToken) {
      const { data: latestPag } = await supabase
        .from("pagamentos")
        .select("referencia_externa, status")
        .eq("inscrito_id", inscrito.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latestPag?.referencia_externa && latestPag.status === "pendente" &&
          !latestPag.referencia_externa.startsWith("PENDING-") &&
          !latestPag.referencia_externa.startsWith("SIM-") &&
          !latestPag.referencia_externa.startsWith("cupom-")) {
        console.log("[verify-payment] Checking latest pagamento:", latestPag.referencia_externa);
        const mpResponse = await fetch(`https://api.mercadopago.com/v1/payments/${latestPag.referencia_externa}`, {
          headers: { "Authorization": `Bearer ${mpAccessToken}` },
        });
        if (mpResponse.ok) {
          const payment = await mpResponse.json();
          if (payment.status === "approved") {
            await supabase.from("pagamentos").update({ status: "aprovado" }).eq("referencia_externa", latestPag.referencia_externa);
            await supabase.from("inscritos").update({ status_pagamento: "aprovado" }).eq("id", inscrito.id);
            await supabase.from("leads").update({ status: "convertido" }).eq("inscrito_id", inscrito.id);
            
            if (!inscrito.email_enviado) {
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
                if (emailResp.ok) {
                  await supabase.from("inscritos").update({ email_enviado: true } as any).eq("id", inscrito.id);
                }
              } catch {}
            }

            console.log("[verify-payment] Fallback approved:", inscrito.id);
            return new Response(JSON.stringify({ status: "aprovado", verified: true }), {
              status: 200,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
          }
        }
      }
    }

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
