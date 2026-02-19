import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Rate limiting: max 5 requests per IP per 60 seconds
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  entry.count++;
  return entry.count > RATE_LIMIT_MAX;
}

// Zod schema for strict input validation
const LeadSchema = z.object({
  nome: z.string()
    .min(1)
    .max(100)
    .transform(val => val.trim())
    .refine(val => val.length >= 2, { message: "Nome deve ter pelo menos 2 caracteres" }),
  whatsapp: z.string()
    .min(1)
    .transform(val => val.replace(/\D/g, ""))
    .refine(val => val.length >= 10 && val.length <= 15, { message: "WhatsApp deve ter entre 10 e 15 dígitos" }),
  perfil: z.enum(["pai_cuidador", "profissional_saude", "educador", "estudante"]),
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
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(clientIp)) {
      return new Response(JSON.stringify({ error: "Muitas tentativas. Aguarde um momento e tente novamente." }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const rawBody = await req.json();
    
    const parseResult = LeadSchema.safeParse(rawBody);
    
    if (!parseResult.success) {
      console.log("Validation errors:", parseResult.error.issues);
      
      return new Response(JSON.stringify({ error: "Dados inválidos. Verifique os campos e tente novamente." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { nome, whatsapp, perfil, turnstile_token } = parseResult.data;

    // Verify Turnstile CAPTCHA
    const turnstileValid = await verifyTurnstile(turnstile_token);
    if (!turnstileValid) {
      return new Response(JSON.stringify({ error: "Verificação CAPTCHA falhou. Tente novamente." }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    console.log("Creating lead for perfil:", perfil);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data, error } = await supabase
      .from("leads")
      .insert({
        nome,
        whatsapp,
        perfil,
      })
      .select("id")
      .single();

    if (error) {
      console.error("Database error:", error.code, error.message);
      
      return new Response(JSON.stringify({ error: "Não foi possível salvar seu interesse. Tente novamente." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Lead created successfully:", data.id);

    return new Response(JSON.stringify({ success: true }), {
      status: 201,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Create lead error:", error);
    
    return new Response(JSON.stringify({ error: "Erro ao processar sua solicitação." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
