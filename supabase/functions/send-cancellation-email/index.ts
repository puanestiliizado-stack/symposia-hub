import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify user is admin
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (!roleData) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { inscrito_id } = await req.json();
    if (!inscrito_id) {
      return new Response(JSON.stringify({ error: "inscrito_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get inscrito data
    const { data: inscrito, error: inscritoError } = await supabase
      .from("inscritos")
      .select("*")
      .eq("id", inscrito_id)
      .single();

    if (inscritoError || !inscrito) {
      return new Response(JSON.stringify({ error: "Inscrito not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      return new Response(JSON.stringify({ error: "Email service not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const resend = new Resend(resendApiKey);
    const firstName = inscrito.nome.split(" ")[0];
    const tipoLabel = inscrito.tipo_ingresso === "estudante" ? "Estudante (Meia)" : "Geral (Inteira)";
    const valorFormatado = `R$ ${Number(inscrito.valor).toFixed(2).replace(".", ",")}`;
    const dataInscricao = new Date(inscrito.created_at).toLocaleDateString("pt-BR");

    const primaryColor = "#1a1a2e";

    const html = `
<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#f4f4f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',sans-serif;">
  <div style="max-width:560px;margin:32px auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg, ${primaryColor} 0%, #16213e 100%);padding:32px 24px;text-align:center;border-radius:12px 12px 0 0;">
      <h1 style="color:#ffffff;font-size:22px;margin:0;font-weight:700;">II Simpósio TEA & TDAH</h1>
      <p style="color:rgba(255,255,255,0.7);font-size:13px;margin:6px 0 0;">Piauí • 19 de Abril de 2026</p>
    </div>
    <div style="padding:28px 24px;">
      <div style="background:#fef2f2;border-radius:8px;padding:16px;margin-bottom:20px;border:1px solid #fecaca;text-align:center;">
        <span style="font-size:36px;">🔄</span>
        <h2 style="color:#dc2626;font-size:20px;margin:8px 0 0;">Estorno Processado</h2>
      </div>
      <p style="color:#555;font-size:15px;line-height:1.6;margin:0 0 20px;">
        Olá, <strong>${firstName}</strong>. Informamos que seu estorno foi processado e sua inscrição/pagamento foi cancelado(a).
      </p>
      <div style="background:#f8f9fb;border-radius:8px;padding:12px 16px;border:1px solid #eee;margin-bottom:16px;">
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="padding:8px 0;color:#888;font-size:12px;text-transform:uppercase;">Ingresso</td>
            <td style="padding:8px 0;text-align:right;font-weight:600;color:${primaryColor};">${tipoLabel}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;border-top:1px solid #f0f0f0;color:#888;font-size:12px;text-transform:uppercase;">Valor</td>
            <td style="padding:8px 0;border-top:1px solid #f0f0f0;text-align:right;font-weight:600;color:${primaryColor};">${valorFormatado}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;border-top:1px solid #f0f0f0;color:#888;font-size:12px;text-transform:uppercase;">Data da inscrição</td>
            <td style="padding:8px 0;border-top:1px solid #f0f0f0;text-align:right;font-weight:600;color:${primaryColor};">${dataInscricao}</td>
          </tr>
        </table>
      </div>
      <div style="background:#eff6ff;border-radius:8px;padding:14px 16px;border:1px solid #bfdbfe;">
        <p style="color:#1e40af;font-size:14px;margin:0;line-height:1.5;">
          📞 Em caso de dúvidas, entre em contato com o suporte pelo WhatsApp: <strong>+55 86 99907-7363</strong>
        </p>
      </div>
    </div>
    <div style="text-align:center;padding:24px 20px;border-top:1px solid #f0f0f0;">
      <p style="color:#aaa;font-size:11px;margin:0 0 4px;">Liga Acadêmica de Distúrbios e Otimização Comportamental — LADOB</p>
      <p style="color:#ccc;font-size:11px;margin:0;">Este é um e-mail automático. Não responda.</p>
    </div>
  </div>
</body>
</html>`;

    const { data: emailData, error: emailError } = await resend.emails.send({
      from: "II Simpósio TEA & TDAH <contato@simposio-piteaetdah.com.br>",
      to: [inscrito.email],
      subject: "🔄 Estorno Processado — II Simpósio TEA & TDAH",
      html,
    });

    if (emailError) {
      console.error("Resend error:", JSON.stringify(emailError));
      return new Response(JSON.stringify({ error: "Failed to send email", details: emailError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`Cancellation email sent to ${inscrito.email} - ID: ${emailData?.id}`);
    return new Response(JSON.stringify({ success: true, emailId: emailData?.id }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Cancellation email error:", error);
    return new Response(JSON.stringify({ error: "Email sending failed" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
