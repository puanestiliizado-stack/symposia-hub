import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Body {
  certificado_id: string;
}

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const SITE_URL = "https://simposio-piteaetdah.com.br";
const SIGNED_URL_TTL = 60 * 60 * 24 * 30; // 30 dias

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // Verifica admin via JWT
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace("Bearer ", "");
    if (!token) {
      return new Response(JSON.stringify({ error: "Não autenticado" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const authedClient = createClient(SUPABASE_URL, ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: userData, error: userErr } = await authedClient.auth.getUser();
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "Sessão inválida" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { data: isAdmin } = await authedClient.rpc("is_admin");
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Acesso negado" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = (await req.json()) as Body;
    if (!body?.certificado_id) {
      return new Response(JSON.stringify({ error: "certificado_id obrigatório" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE);
    const { data: cert, error: certErr } = await admin
      .from("certificados_emitidos")
      .select("*")
      .eq("id", body.certificado_id)
      .maybeSingle();
    if (certErr || !cert) {
      return new Response(JSON.stringify({ error: "Certificado não encontrado" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!cert.pdf_path) {
      return new Response(JSON.stringify({ error: "PDF ainda não foi gerado" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // URL assinada do Storage
    const { data: signed, error: signErr } = await admin.storage
      .from("certificados")
      .createSignedUrl(cert.pdf_path, SIGNED_URL_TTL);
    if (signErr || !signed?.signedUrl) {
      throw new Error(signErr?.message || "Falha ao gerar URL assinada");
    }

    const verifyUrl = `${SITE_URL}/verificar/${encodeURIComponent(cert.certificate_token)}`;
    const firstName = cert.nome.split(" ")[0];
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f4f4f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:580px;margin:32px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%);padding:32px 24px;text-align:center;">
      <h1 style="color:#fff;font-size:22px;margin:0;font-weight:700;">II Simpósio Piauiense de TEA &amp; TDAH</h1>
      <p style="color:rgba(255,255,255,0.7);font-size:13px;margin:6px 0 0;">Certificado de Participação</p>
    </div>
    <div style="padding:28px 24px;">
      <h2 style="color:#1a1a2e;font-size:20px;margin:0 0 8px;">Olá, ${firstName}! 🎓</h2>
      <p style="color:#555;font-size:15px;line-height:1.6;margin:0 0 20px;">
        Seu certificado oficial de participação no <strong>II Simpósio Piauiense de TEA &amp; TDAH</strong> está pronto.
      </p>
      <div style="text-align:center;margin:24px 0;">
        <a href="${signed.signedUrl}" style="display:inline-block;background:#16a34a;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px;">
          📄 Baixar meu certificado
        </a>
      </div>
      <p style="color:#888;font-size:12px;line-height:1.5;text-align:center;margin:16px 0 0;">
        Link válido por 30 dias. Caso expire, entre em contato com a organização.
      </p>
      <div style="background:#f0fdf4;border-radius:8px;padding:14px 16px;margin-top:20px;border:1px solid #bbf7d0;">
        <p style="color:#166534;font-size:13px;margin:0 0 6px;font-weight:600;">Autenticidade</p>
        <p style="color:#15803d;font-size:13px;margin:0;line-height:1.5;">
          Cada certificado possui um QR Code que aponta para a página oficial de verificação:
          <a href="${verifyUrl}" style="color:#15803d;">${verifyUrl}</a>
        </p>
      </div>
    </div>
    <div style="text-align:center;padding:20px;border-top:1px solid #f0f0f0;">
      <p style="color:#aaa;font-size:11px;margin:0;">Este é um e-mail automático. Não responda.</p>
    </div>
  </div>
</body></html>`;

    const resend = new Resend(RESEND_API_KEY);
    const { data: sent, error: sendErr } = await resend.emails.send({
      from: "II Simpósio TEA & TDAH <contato@simposio-piteaetdah.com.br>",
      to: [cert.email],
      subject: "🎓 Seu Certificado — II Simpósio TEA & TDAH",
      html,
    });

    if (sendErr) {
      await admin
        .from("certificados_emitidos")
        .update({
          status_envio: "erro",
          erro_envio: sendErr.message || "Erro desconhecido",
        })
        .eq("id", cert.id);
      return new Response(JSON.stringify({ error: "Falha no envio", details: sendErr.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    await admin
      .from("certificados_emitidos")
      .update({
        status_envio: "enviado",
        enviado_email_em: new Date().toISOString(),
        erro_envio: null,
      })
      .eq("id", cert.id);

    return new Response(JSON.stringify({ success: true, emailId: sent?.id }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("send-certificate-email error", e);
    return new Response(
      JSON.stringify({ error: "Erro interno", details: e instanceof Error ? e.message : String(e) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
