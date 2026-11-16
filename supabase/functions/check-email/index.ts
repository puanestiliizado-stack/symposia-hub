import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const EmailSchema = z.object({
  email: z.string().email().max(255).transform((val) => val.toLowerCase().trim()),
});

const EDITION_III_ID = "00000000-0000-0000-0000-000000000003";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  try {
    const parse = EmailSchema.safeParse(await req.json());
    if (!parse.success) return json({ error: "E-mail inválido." }, 400);
    const { email } = parse.data;

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const [insc, pre, acc] = await Promise.all([
      supabase.from("inscritos").select("id", { count: "exact", head: true }).ilike("email", email),
      supabase.from("prelaunch_interessados").select("id", { count: "exact", head: true }).ilike("email", email),
      supabase.rpc("admin_invite_account_exists", { p_email: email }),
    ]);

    let hasAccount = acc.data === true;
    if (acc.error) {
      // Fallback: paginate through users
      for (let page = 1; page <= 20 && !hasAccount; page++) {
        const { data } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
        const users = data?.users ?? [];
        hasAccount = users.some((u) => u.email?.toLowerCase() === email);
        if (users.length < 1000) break;
      }
    }

    const hasInscricao = (insc.count || 0) > 0;
    const hasPreInscricao = (pre.count || 0) > 0;
    return json({ hasAccount, hasInscricao, hasPreInscricao, hasHistory: hasInscricao || hasPreInscricao });
  } catch (error) {
    console.error("Check email error:", error);
    return json({ error: "Erro ao verificar e-mail." }, 500);
  }
});
