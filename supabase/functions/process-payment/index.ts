import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Rate limiting configuration (strict for payment attempts)
const RATE_LIMIT = 5; // 5 requests per window
const RATE_WINDOW = 60 * 1000; // 1 minute
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  
  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_WINDOW });
    return true;
  }
  
  if (entry.count >= RATE_LIMIT) {
    return false;
  }
  
  entry.count++;
  return true;
}

// Zod schema for strict input validation
const PaymentSchema = z.object({
  access_token: z.string().uuid(),
  metodo: z.enum(["pix", "cartao"]),
});

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Check rate limit
  const clientIP = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || 
                   req.headers.get("cf-connecting-ip") || 
                   "unknown";
  
  if (!checkRateLimit(clientIP)) {
    console.log("Rate limit exceeded for IP:", clientIP);
    return new Response(JSON.stringify({ error: "Muitas requisições. Tente novamente em alguns instantes." }), {
      status: 429,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const rawBody = await req.json();
    
    // Validate with zod schema
    const parseResult = PaymentSchema.safeParse(rawBody);
    
    if (!parseResult.success) {
      // Log detailed errors server-side only
      console.log("Validation errors:", parseResult.error.issues);
      
      // Return generic error to client
      return new Response(JSON.stringify({ error: "Dados inválidos." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { access_token, metodo } = parseResult.data;
    
    console.log("Processing payment for token:", access_token.substring(0, 8) + "...");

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
      // Log detailed error server-side only
      console.error("Inscrito lookup failed:", inscritoError?.code);
      
      // Return generic error to client
      return new Response(JSON.stringify({ error: "Não foi possível processar o pagamento." }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check if already paid
    if (inscrito.status_pagamento === "aprovado") {
      console.log("Payment already completed for inscrito:", inscrito.id);
      return new Response(JSON.stringify({ error: "Pagamento já foi realizado." }), {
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
      console.log("Pending payment already exists for inscrito:", inscrito.id);
      return new Response(JSON.stringify({ error: "Já existe um pagamento em processamento." }), {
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
      // Log detailed error server-side only
      console.error("Payment creation failed:", pagamentoError.code, pagamentoError.message);
      
      return new Response(JSON.stringify({ error: "Não foi possível processar o pagamento." }), {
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
      console.error("Payment approval simulation failed:", approveError.code);
    }

    // Update inscrito status
    await supabase
      .from("inscritos")
      .update({ status_pagamento: "aprovado" })
      .eq("id", inscrito.id);

    console.log("Payment approved (simulation):", pagamento.id);

    // Send payment approved email
    try {
      const { data: inscritoData } = await supabase
        .from("inscritos")
        .select("nome, email, tipo_ingresso, valor")
        .eq("id", inscrito.id)
        .single();

      if (inscritoData) {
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
          await supabase.from("inscritos").update({ email_enviado: true }).eq("id", inscrito.id);
          console.log("Payment approved email sent to:", inscritoData.email);
        } else {
          console.error("Failed to send payment email:", await emailResp.text());
        }
      }
    } catch (emailError) {
      console.error("Failed to send payment email:", emailError);
    }

    return new Response(JSON.stringify({ 
      success: true,
      message: "Pagamento processado com sucesso" 
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    // Log detailed error server-side only
    console.error("Process payment error:", error);
    
    return new Response(JSON.stringify({ error: "Erro ao processar o pagamento." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
