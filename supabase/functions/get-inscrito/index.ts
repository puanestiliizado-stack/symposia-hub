import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { checkoutAmount } from '../_shared/checkout-safety.ts';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-access-token",
};

// Rate limiting configuration (moderate for data retrieval)
const RATE_LIMIT = 20; // 20 requests per window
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
const AccessTokenSchema = z.string().uuid();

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
    // Get access_token from custom header (more secure than URL params)
    const accessToken = req.headers.get("x-access-token");
    
    // Validate with zod schema
    const parseResult = AccessTokenSchema.safeParse(accessToken);
    
    if (!parseResult.success) {
      // Log detailed errors server-side only
      console.log("Invalid access token format");
      
      // Return generic error to client
      return new Response(JSON.stringify({ error: "Acesso não autorizado." }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const validToken = parseResult.data;
    
    console.log("Getting inscrito for token:", validToken.substring(0, 8) + "...");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data, error } = await supabase
      .from("inscritos")
      .select("id, nome, email, whatsapp, perfil, tipo_ingresso, valor, status_pagamento, created_at, edition_id, cupom_codigo")
      .eq("access_token", validToken)
      .single();

    if (error || !data) {
      // Log detailed error server-side only
      console.error("Inscrito lookup failed:", error?.code);
      
      // Return generic error to client
      return new Response(JSON.stringify({ error: "Registro não encontrado." }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Inscrito found:", data.id);

    let couponDiscount = 0;
    if (data.cupom_codigo) {
      const { data: coupon, error: couponError } = await supabase.from('cupons').select('desconto_percentual').eq('codigo', data.cupom_codigo).single();
      if (couponError || !coupon) throw new Error('SAVED_COUPON_LOOKUP_FAILED');
      couponDiscount = Number(coupon.desconto_percentual);
    }

    return new Response(JSON.stringify({ ...data, desconto_percentual: couponDiscount, total_pagamento: checkoutAmount(Number(data.valor), couponDiscount) }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    // Log detailed error server-side only
    console.error("Get inscrito error:", error);
    
    return new Response(JSON.stringify({ error: "Erro ao processar a solicitação." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
