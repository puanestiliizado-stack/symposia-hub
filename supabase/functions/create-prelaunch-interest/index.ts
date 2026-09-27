import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const attempts = new Map<string, { count: number; resetAt: number }>();

const utm = z.string().trim().max(200).nullable().optional();
const schema = z.object({
  primeiro_nome: z.string().trim().min(2).max(80),
  canal: z.enum(["whatsapp", "email"]),
  email: z.string().trim().email().max(255).nullable().optional(),
  whatsapp: z.string().transform((value) => value.replace(/\D/g, "")).nullable().optional(),
  cidade_uf: z.string().trim().max(120).nullable().optional(),
  consentimento: z.literal(true),
  consentimento_versao: z.string().trim().min(3).max(80),
  website: z.string().max(0).optional(),
  utm_source: utm,
  utm_medium: utm,
  utm_campaign: utm,
  utm_content: utm,
  utm_term: utm,
}).superRefine((data, ctx) => {
  if (data.canal === "email" && !data.email) ctx.addIssue({ code: "custom", path: ["email"], message: "E-mail obrigatório" });
  if (data.canal === "whatsapp" && (!data.whatsapp || data.whatsapp.length < 10 || data.whatsapp.length > 13)) {
    ctx.addIssue({ code: "custom", path: ["whatsapp"], message: "WhatsApp inválido" });
  }
});

function rateLimited(ip: string) {
  const now = Date.now();
  const current = attempts.get(ip);
  if (!current || now > current.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  current.count += 1;
  return current.count > 5;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Método não permitido." }), { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (rateLimited(ip)) return new Response(JSON.stringify({ error: "Muitas tentativas. Aguarde um minuto e tente novamente." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return new Response(JSON.stringify({ error: "Revise os campos informados e tente novamente." }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    if (parsed.data.website) return new Response(JSON.stringify({ success: true }), { status: 201, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { website: _website, ...input } = parsed.data;
    const contactFilter = input.canal === "email" ? { email: input.email?.toLowerCase() } : { whatsapp: input.whatsapp };
    const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const query = client.from("prelaunch_interessados").select("id");
    const existing = input.canal === "email"
      ? await query.ilike("email", contactFilter.email || "").maybeSingle()
      : await query.eq("whatsapp", contactFilter.whatsapp || "").maybeSingle();

    const payload = {
      primeiro_nome: input.primeiro_nome,
      canal: input.canal,
      email: input.canal === "email" ? input.email?.toLowerCase() : null,
      whatsapp: input.canal === "whatsapp" ? input.whatsapp : null,
      cidade_uf: input.cidade_uf || null,
      consentimento: true,
      consentimento_em: new Date().toISOString(),
      consentimento_versao: input.consentimento_versao,
      comunicacoes_ativas: true,
      cancelado_em: null,
      utm_source: input.utm_source || null,
      utm_medium: input.utm_medium || null,
      utm_campaign: input.utm_campaign || null,
      utm_content: input.utm_content || null,
      utm_term: input.utm_term || null,
    };

    const result = existing.data?.id
      ? await client.from("prelaunch_interessados").update(payload).eq("id", existing.data.id)
      : await client.from("prelaunch_interessados").insert(payload);
    if (result.error) throw result.error;

    return new Response(JSON.stringify({ success: true }), { status: 201, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("create-prelaunch-interest", error instanceof Error ? error.message : "unknown");
    return new Response(JSON.stringify({ error: "Não foi possível registrar seu interesse agora. Tente novamente." }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});