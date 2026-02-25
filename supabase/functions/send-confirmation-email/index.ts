import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EmailRequest {
  to: string;
  nome: string;
  tipo: "inscricao" | "pagamento_aprovado";
  tipo_ingresso?: string;
  valor?: number;
}

function buildEmailTemplate(
  firstName: string,
  tipo: string,
  tipoLabel: string,
  valorFormatado: string
): { subject: string; html: string } {
  const logoUrl = "https://symposia-hub.lovable.app/images/ladob-logo.png";
  const primaryColor = "#1a1a2e";
  const accentColor = "#6C63FF";
  const greenColor = "#16a34a";

  const header = `
    <div style="background:linear-gradient(135deg, ${primaryColor} 0%, #16213e 100%);padding:32px 24px;text-align:center;border-radius:12px 12px 0 0;">
      <img src="${logoUrl}" alt="LADOB" width="80" height="80" style="border-radius:50%;margin-bottom:12px;border:3px solid rgba(255,255,255,0.2);" />
      <h1 style="color:#ffffff;font-size:22px;margin:0;font-weight:700;letter-spacing:-0.5px;">II Simpósio TEA & TDAH</h1>
      <p style="color:rgba(255,255,255,0.7);font-size:13px;margin:6px 0 0;">Piauí • 19 de Abril de 2026</p>
    </div>
  `;

  const eventDetails = `
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #f0f0f0;">
          <span style="color:#888;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">Ingresso</span><br/>
          <span style="color:${primaryColor};font-size:15px;font-weight:600;">${tipoLabel}</span>
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #f0f0f0;text-align:right;">
          <span style="color:#888;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">Valor</span><br/>
          <span style="color:${primaryColor};font-size:15px;font-weight:600;">${valorFormatado}</span>
        </td>
      </tr>
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #f0f0f0;">
          <span style="color:#888;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">Data</span><br/>
          <span style="color:${primaryColor};font-size:15px;font-weight:600;">19 de Abril de 2026</span>
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #f0f0f0;text-align:right;">
          <span style="color:#888;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">Horário</span><br/>
          <span style="color:${primaryColor};font-size:15px;font-weight:600;">7h30 às 18h30</span>
        </td>
      </tr>
      <tr>
        <td colspan="2" style="padding:10px 12px;">
          <span style="color:#888;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">Local</span><br/>
          <span style="color:${primaryColor};font-size:15px;font-weight:600;">Auditório Colégio Adventista — Teresina/PI</span>
        </td>
      </tr>
    </table>
  `;

  const footer = `
    <div style="text-align:center;padding:24px 20px;border-top:1px solid #f0f0f0;">
      <p style="color:#aaa;font-size:11px;margin:0 0 4px;">Liga Acadêmica de Distúrbios e Otimização Comportamental — LADOB</p>
      <p style="color:#ccc;font-size:11px;margin:0;">Este é um e-mail automático. Não responda.</p>
    </div>
  `;

  if (tipo === "inscricao") {
    return {
      subject: "📋 Inscrição Confirmada — II Simpósio TEA & TDAH",
      html: `
<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#f4f4f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',sans-serif;">
  <div style="max-width:560px;margin:32px auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    ${header}
    <div style="padding:28px 24px;">
      <h2 style="color:${primaryColor};font-size:20px;margin:0 0 8px;">Olá, ${firstName}! 🎉</h2>
      <p style="color:#555;font-size:15px;line-height:1.6;margin:0 0 20px;">
        Sua <strong>inscrição foi registrada</strong> com sucesso! Agora é só realizar o pagamento para garantir sua vaga.
      </p>
      <div style="background:#f8f9fb;border-radius:8px;padding:4px 0;border:1px solid #eee;">
        ${eventDetails}
      </div>
      <div style="background:#fffbeb;border-radius:8px;padding:14px 16px;margin-top:16px;border:1px solid #fde68a;">
        <p style="color:#92400e;font-size:14px;margin:0;line-height:1.5;">
          ⚠️ <strong>Atenção:</strong> Sua vaga só será garantida após a confirmação do pagamento.
        </p>
      </div>
    </div>
    ${footer}
  </div>
</body>
</html>`,
    };
  } else {
    return {
      subject: "✅ Pagamento Aprovado — II Simpósio TEA & TDAH",
      html: `
<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#f4f4f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',sans-serif;">
  <div style="max-width:560px;margin:32px auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    ${header}
    <div style="padding:28px 24px;">
      <div style="background:#f0fdf4;border-radius:8px;padding:16px;margin-bottom:20px;border:1px solid #bbf7d0;text-align:center;">
        <span style="font-size:36px;">✅</span>
        <h2 style="color:${greenColor};font-size:20px;margin:8px 0 0;">Pagamento Aprovado!</h2>
      </div>
      <p style="color:#555;font-size:15px;line-height:1.6;margin:0 0 20px;">
        Olá, <strong>${firstName}</strong>! Seu pagamento foi confirmado e sua <strong>inscrição está garantida</strong>!
      </p>
      <div style="background:#f8f9fb;border-radius:8px;padding:4px 0;border:1px solid #eee;">
        ${eventDetails}
      </div>
      <div style="background:#eff6ff;border-radius:8px;padding:14px 16px;margin-top:16px;border:1px solid #bfdbfe;">
        <p style="color:#1e40af;font-size:14px;margin:0;line-height:1.5;">
          📌 Lembre-se de levar <strong>1kg de alimento não perecível</strong> no dia do evento.
        </p>
      </div>
      <div style="background:#faf5ff;border-radius:8px;padding:14px 16px;margin-top:12px;border:1px solid #e9d5ff;">
        <p style="color:#7c3aed;font-size:14px;margin:0;line-height:1.5;">
          🎫 Seu ingresso e certificado serão disponibilizados por e-mail próximo à data do evento.
        </p>
      </div>
    </div>
    ${footer}
  </div>
</body>
</html>`,
    };
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      console.error("RESEND_API_KEY not configured");
      return new Response(JSON.stringify({ error: "Email service not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const resend = new Resend(resendApiKey);
    const { to, nome, tipo, tipo_ingresso, valor }: EmailRequest = await req.json();

    if (!to || !nome || !tipo) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const firstName = nome.split(" ")[0];
    const tipoLabel = tipo_ingresso === "estudante" ? "Estudante (Meia)" : "Geral (Inteira)";
    const valorFormatado = valor ? `R$ ${valor.toFixed(2).replace(".", ",")}` : "";

    const { subject, html } = buildEmailTemplate(firstName, tipo, tipoLabel, valorFormatado);

    // Use verified domain or Resend test domain
    // Temporary: using Resend test domain until simposio-piteaetdah.com.br is verified
    const fromEmail = "II Simpósio TEA & TDAH <onboarding@resend.dev>";

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [to],
      subject,
      html,
    });

    if (error) {
      console.error("Resend error:", JSON.stringify(error));
      return new Response(JSON.stringify({ error: "Failed to send email", details: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`Email '${tipo}' sent to ${to} - ID: ${data?.id}`);
    return new Response(JSON.stringify({ success: true, emailId: data?.id }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Email function error:", error);
    return new Response(JSON.stringify({ error: "Email sending failed" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
