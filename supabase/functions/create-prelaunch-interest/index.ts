import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const EDITION_III_ID = "00000000-0000-0000-0000-000000000003";
const attempts = new Map<string, { count: number; resetAt: number }>();

const utm = z.string().trim().max(200).nullable().optional();
const schema = z.object({
  primeiro_nome: z.string().trim().min(2).max(80),
  canal: z.enum(["whatsapp", "email"]),
  email: z.string().trim().email().max(255),
  whatsapp: z.string().transform((value) => value.replace(/\D/g, "")),
  cidade_uf: z.string().trim().min(2).max(120),
  consentimento: z.literal(true),
  consentimento_versao: z.string().trim().min(3).max(80),
  website: z.string().max(0).optional(),
  utm_source: utm,
  utm_medium: utm,
  utm_campaign: utm,
  utm_content: utm,
  utm_term: utm,
}).superRefine((data, ctx) => {
  if (data.whatsapp.length < 10 || data.whatsapp.length > 13) {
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
    if (parsed.data.website) return new Response(JSON.stringify({ status: "duplicate" }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { website: _website, ...input } = parsed.data;
    let phone = input.whatsapp;
    if ((phone.length === 12 || phone.length === 13) && phone.startsWith("55")) phone = phone.slice(2);
    if (phone.length < 10 || phone.length > 11) return new Response(JSON.stringify({ error: "Informe um WhatsApp válido com DDD.", field: "whatsapp" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data, error } = await client.rpc("register_prelaunch_interest", {
      p_edition_id: EDITION_III_ID,
      p_primeiro_nome: input.primeiro_nome,
      p_canal: input.canal,
      p_email: input.email.toLowerCase(),
      p_whatsapp: phone,
      p_cidade_uf: input.cidade_uf,
      p_consentimento_versao: input.consentimento_versao,
      p_utm_source: input.utm_source || null,
      p_utm_medium: input.utm_medium || null,
      p_utm_campaign: input.utm_campaign || null,
      p_utm_content: input.utm_content || null,
      p_utm_term: input.utm_term || null,
    });
    if (error) throw error;
    const result = data as { status: string; beneficio?: boolean };
    if (result.status === "duplicate") {
      return new Response(JSON.stringify({ status: "duplicate" }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    return new Response(JSON.stringify({ success: true, status: "created", beneficio: result.beneficio === true }), { status: 201, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("create-prelaunch-interest", error instanceof Error ? error.message : "unknown");
    return new Response(JSON.stringify({ error: "Não foi possível registrar seu interesse agora. Tente novamente." }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});