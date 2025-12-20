import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-access-token",
};

// Zod schema for strict input validation
const AccessTokenSchema = z.string().uuid();

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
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
      .select("id, nome, email, whatsapp, perfil, tipo_ingresso, valor, status_pagamento, created_at")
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

    return new Response(JSON.stringify(data), {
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
