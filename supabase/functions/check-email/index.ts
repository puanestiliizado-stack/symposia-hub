import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const EmailSchema = z.object({
  email: z.string().email().max(255).transform(val => val.toLowerCase().trim()),
});

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const rawBody = await req.json();
    const parseResult = EmailSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return new Response(JSON.stringify({ error: "E-mail inválido." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { email } = parseResult.data;

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check if email has inscriptions
    const { count } = await supabase
      .from("inscritos")
      .select("id", { count: "exact", head: true })
      .eq("email", email);

    const hasInscricao = (count || 0) > 0;

    // Check if there's already a user account with this email
    const { data: users } = await supabase.auth.admin.listUsers();
    const hasAccount = users?.users?.some(u => u.email?.toLowerCase() === email) || false;

    return new Response(JSON.stringify({ hasInscricao, hasAccount }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Check email error:", error);
    return new Response(JSON.stringify({ error: "Erro ao verificar e-mail." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
