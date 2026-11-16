import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify admin auth
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Não autorizado" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Não autorizado" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check admin role
    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });

    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Acesso negado" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Parse optional body
    let onlyApproved = false;
    let forceResend = false;
    try {
      const body = await req.json();
      onlyApproved = body?.only_approved === true;
      forceResend = body?.force_resend === true;
    } catch { /* no body */ }

    // Fetch inscritos based on filters
    let query = supabase
      .from("inscritos")
      .select("id, nome, email, tipo_ingresso, valor, status_pagamento, email_enviado, email_pagamento_enviado");

    if (onlyApproved) {
      query = query.eq("status_pagamento", "aprovado");
    }

    if (!forceResend) {
      query = onlyApproved ? query.eq("email_pagamento_enviado", false) : query.or("email_enviado.eq.false,email_pagamento_enviado.eq.false");
    }

    const { data: pendingInscritos, error: fetchError } = await query;

    if (fetchError) {
      console.error("Fetch error:", fetchError);
      return new Response(JSON.stringify({ error: "Erro ao buscar inscritos" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!pendingInscritos || pendingInscritos.length === 0) {
      return new Response(JSON.stringify({ sent: 0, failed: 0, message: "Nenhum e-mail pendente" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let sent = 0;
    let failed = 0;

    for (const inscrito of pendingInscritos) {
      try {
        const tipo = inscrito.status_pagamento === "aprovado" ? "pagamento_aprovado" : "inscricao";

        const response = await fetch(`${supabaseUrl}/functions/v1/send-confirmation-email`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${supabaseServiceKey}`,
          },
          body: JSON.stringify({
            inscrito_id: inscrito.id,
            to: inscrito.email,
            nome: inscrito.nome,
            tipo,
            tipo_ingresso: inscrito.tipo_ingresso,
            valor: inscrito.valor,
          }),
        });

        const result = await response.json().catch(() => ({}));
        if (response.ok && result.success === true) {
          sent++;
          console.log("batch_email_confirmed");
        } else {
          failed++;
          console.error("batch_email_failed", response.status);
        }
      } catch (err) {
        failed++;
        console.error("batch_email_failed");
      }
    }

    console.log(`Batch complete: ${sent} sent, ${failed} failed`);
    return new Response(JSON.stringify({ sent, failed, total: pendingInscritos.length }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Batch resend error:", error);
    return new Response(JSON.stringify({ error: "Erro ao processar reenvio" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
