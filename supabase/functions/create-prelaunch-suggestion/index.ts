import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const attempts = new Map<string, { count: number; resetAt: number }>();
const categories = ["tema_palestra", "pergunta_debate", "oficina_atividade", "palestrante_area", "acolhimento_acessibilidade", "acao_social", "outra_ideia"] as const;
const utm = z.string().trim().max(200).nullable().optional();
const schema = z.object({
  categoria: z.enum(categories),
  sugestao: z.string().trim().min(10).max(1500),
  nome: z.string().trim().max(100).nullable().optional(),
  website: z.string().max(0).optional(),
  utm_source: utm,
  utm_medium: utm,
  utm_campaign: utm,
  utm_content: utm,
  utm_term: utm,
});

function rateLimited(ip: string) {
  const now = Date.now();
  const current = attempts.get(ip);
  if (!current || now > current.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  current.count += 1;
  return current.count > 4;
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
    const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const since = new Date(Date.now() - 10 * 60_000).toISOString();
    const duplicate = await client.from("prelaunch_sugestoes").select("id").eq("categoria", input.categoria).eq("sugestao", input.sugestao).gte("created_at", since).maybeSingle();
    if (!duplicate.data?.id) {
      const { error } = await client.from("prelaunch_sugestoes").insert({ ...input, nome: input.nome || null });
      if (error) throw error;
    }
    return new Response(JSON.stringify({ success: true }), { status: 201, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("create-prelaunch-suggestion", error instanceof Error ? error.message : "unknown");
    return new Response(JSON.stringify({ error: "Não foi possível receber sua sugestão agora. Tente novamente." }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});