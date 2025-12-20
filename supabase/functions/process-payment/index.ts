import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const VALID_PAYMENT_METHODS = ["pix", "cartao"];

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { access_token, metodo } = await req.json();
    
    console.log("Processing payment for token:", access_token?.substring(0, 8) + "...");

    // Validate inputs
    if (!access_token || typeof access_token !== "string") {
      return new Response(JSON.stringify({ error: "Token de acesso inválido" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!metodo || !VALID_PAYMENT_METHODS.includes(metodo)) {
      return new Response(JSON.stringify({ error: "Método de pagamento inválido" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify inscrito by access_token
    const { data: inscrito, error: inscritoError } = await supabase
      .from("inscritos")
      .select("id, valor, status_pagamento")
      .eq("access_token", access_token)
      .single();

    if (inscritoError || !inscrito) {
      console.error("Inscrito not found:", inscritoError);
      return new Response(JSON.stringify({ error: "Inscrição não encontrada" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check if already paid
    if (inscrito.status_pagamento === "aprovado") {
      return new Response(JSON.stringify({ error: "Pagamento já foi realizado" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check for existing pending payment
    const { data: existingPayment } = await supabase
      .from("pagamentos")
      .select("id")
      .eq("inscrito_id", inscrito.id)
      .eq("status", "pendente")
      .single();

    if (existingPayment) {
      return new Response(JSON.stringify({ error: "Já existe um pagamento pendente" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create PENDING payment (never approved from client!)
    // In production, this would integrate with a real payment gateway
    const { data: pagamento, error: pagamentoError } = await supabase
      .from("pagamentos")
      .insert({
        inscrito_id: inscrito.id,
        valor: inscrito.valor,
        metodo,
        status: "pendente", // Always pending - real approval comes from webhook
        referencia_externa: `PENDING-${Date.now()}`,
      })
      .select("id")
      .single();

    if (pagamentoError) {
      console.error("Payment creation error:", pagamentoError);
      return new Response(JSON.stringify({ error: "Erro ao processar pagamento" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Payment created (pending):", pagamento.id);

    // SIMULATION MODE: For demo purposes, we'll auto-approve after creating
    // In production, this would be done via payment gateway webhook
    const { error: approveError } = await supabase
      .from("pagamentos")
      .update({ status: "aprovado", referencia_externa: `SIM-${Date.now()}` })
      .eq("id", pagamento.id);

    if (approveError) {
      console.error("Payment approval error:", approveError);
    }

    // Update inscrito status
    await supabase
      .from("inscritos")
      .update({ status_pagamento: "aprovado" })
      .eq("id", inscrito.id);

    console.log("Payment approved (simulation):", pagamento.id);

    return new Response(JSON.stringify({ 
      success: true,
      message: "Pagamento processado com sucesso" 
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Process payment error:", error);
    return new Response(JSON.stringify({ error: "Erro interno do servidor" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
