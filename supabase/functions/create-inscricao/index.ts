import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Lot configuration - server-side price calculation
const LOT_THRESHOLDS = [100, 200, 300, 380, 440];
const VIP_BASE_PRICE = 249.90;
const VIP_INCREMENT = 49.90;

function getServerPrice(totalSold: number, tipoIngresso: string): number {
  let currentLot = 1;
  for (let i = 0; i < LOT_THRESHOLDS.length; i++) {
    if (totalSold < LOT_THRESHOLDS[i]) {
      currentLot = i + 1;
      break;
    }
    if (i === LOT_THRESHOLDS.length - 1) {
      currentLot = LOT_THRESHOLDS.length;
    }
  }
  const vipPrice = VIP_BASE_PRICE + (currentLot - 1) * VIP_INCREMENT;
  if (tipoIngresso === "vip") return Math.round(vipPrice * 100) / 100;
  return Math.round(vipPrice * 0.5 * 100) / 100; // estudante = 50% VIP
}

// Zod schema for strict input validation
const InscricaoSchema = z.object({
  nome: z.string()
    .min(1)
    .max(100)
    .transform(val => val.trim())
    .refine(val => val.length >= 2, { message: "Nome deve ter pelo menos 2 caracteres" }),
  nome_cracha: z.string()
    .max(20)
    .transform(val => val.trim())
    .optional()
    .default(""),
  email: z.string()
    .email()
    .max(255)
    .transform(val => val.toLowerCase().trim()),
  whatsapp: z.string()
    .min(1)
    .transform(val => val.replace(/\D/g, ""))
    .refine(val => val.length >= 10 && val.length <= 15, { message: "WhatsApp deve ter entre 10 e 15 dígitos" }),
  perfil: z.enum(["pai_cuidador", "profissional_saude", "educador", "estudante"]),
  tipo_ingresso: z.enum(["estudante", "vip"]),
  turnstile_token: z.string().min(1, { message: "CAPTCHA é obrigatório" }),
});

async function verifyTurnstile(token: string): Promise<boolean> {
  const secret = Deno.env.get("TURNSTILE_SECRET_KEY");
  if (!secret) {
    console.error("TURNSTILE_SECRET_KEY not configured");
    return false;
  }
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret, response: token }),
  });
  const result = await res.json();
  return result.success === true;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const rawBody = await req.json();
    
    // Validate with zod schema
    const parseResult = InscricaoSchema.safeParse(rawBody);
    
    if (!parseResult.success) {
      console.log("Validation errors:", parseResult.error.issues);
      
      return new Response(JSON.stringify({ error: "Dados inválidos. Verifique os campos e tente novamente." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { nome, nome_cracha, email, whatsapp, perfil, tipo_ingresso, turnstile_token } = parseResult.data;

    // Verify Turnstile CAPTCHA
    const turnstileValid = await verifyTurnstile(turnstile_token);
    if (!turnstileValid) {
      return new Response(JSON.stringify({ error: "Verificação CAPTCHA falhou. Tente novamente." }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    console.log("Creating inscricao for:", email);

    // SERVER-SIDE price calculation based on current lot
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Count current inscriptions to determine lot
    const { count: totalSold } = await supabase
      .from("inscritos")
      .select("id", { count: "exact", head: true })
      .neq("status_pagamento", "cancelado");

    const valor = getServerPrice(totalSold || 0, tipo_ingresso);

    const { data, error } = await supabase
      .from("inscritos")
      .insert({
        nome,
        nome_cracha: nome_cracha || nome.split(" ")[0],
        email,
        whatsapp,
        perfil,
        tipo_ingresso,
        valor,
      })
      .select("id, access_token")
      .single();

    if (error) {
      console.error("Database error:", error.code, error.message);
      
      return new Response(JSON.stringify({ error: "Não foi possível processar sua inscrição. Tente novamente." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Inscricao created successfully:", data.id);

    return new Response(JSON.stringify({ 
      id: data.id, 
      access_token: data.access_token 
    }), {
      status: 201,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Create inscricao error:", error);
    
    return new Response(JSON.stringify({ error: "Erro ao processar sua solicitação." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
