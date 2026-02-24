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
    const tipoLabel = tipo_ingresso === "vip" ? "Geral" : "Estudante";
    const valorFormatado = valor ? `R$ ${valor.toFixed(2).replace(".", ",")}` : "";

    let subject: string;
    let html: string;

    if (tipo === "inscricao") {
      subject = "Inscrição Confirmada — II Simpósio TEA & TDAH";
      html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
    <div style="text-align:center;margin-bottom:32px;">
      <img src="https://symposia-hub.lovable.app/images/ladob-logo.png" alt="LADOB" width="120" style="margin-bottom:16px;" />
      <h1 style="color:#1a1a2e;font-size:24px;margin:0;">II Simpósio TEA & TDAH</h1>
    </div>
    <div style="background:#f8f9fa;border-radius:12px;padding:32px;margin-bottom:24px;">
      <h2 style="color:#1a1a2e;font-size:20px;margin:0 0 16px;">Olá, ${firstName}! 🎉</h2>
      <p style="color:#4a4a4a;font-size:16px;line-height:1.6;margin:0 0 16px;">
        Sua inscrição foi registrada com sucesso! Agora é só realizar o pagamento para garantir sua vaga.
      </p>
      <div style="background:#ffffff;border-radius:8px;padding:16px;border:1px solid #e0e0e0;">
        <p style="margin:4px 0;color:#4a4a4a;font-size:14px;"><strong>Ingresso:</strong> ${tipoLabel}</p>
        <p style="margin:4px 0;color:#4a4a4a;font-size:14px;"><strong>Valor:</strong> ${valorFormatado}</p>
        <p style="margin:4px 0;color:#4a4a4a;font-size:14px;"><strong>Data:</strong> 19 de Abril de 2026</p>
        <p style="margin:4px 0;color:#4a4a4a;font-size:14px;"><strong>Local:</strong> Auditório Colégio Adventista — Teresina/PI</p>
      </div>
    </div>
    <p style="color:#999;font-size:12px;text-align:center;">
      Liga Acadêmica de Distúrbios e Otimização Comportamental — LADOB
    </p>
  </div>
</body>
</html>`;
    } else {
      subject = "Pagamento Aprovado — II Simpósio TEA & TDAH ✅";
      html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
    <div style="text-align:center;margin-bottom:32px;">
      <img src="https://symposia-hub.lovable.app/images/ladob-logo.png" alt="LADOB" width="120" style="margin-bottom:16px;" />
      <h1 style="color:#1a1a2e;font-size:24px;margin:0;">II Simpósio TEA & TDAH</h1>
    </div>
    <div style="background:#f0fdf4;border-radius:12px;padding:32px;margin-bottom:24px;border:1px solid #bbf7d0;">
      <h2 style="color:#166534;font-size:20px;margin:0 0 16px;">Pagamento Aprovado! ✅</h2>
      <p style="color:#4a4a4a;font-size:16px;line-height:1.6;margin:0 0 16px;">
        Olá, ${firstName}! Seu pagamento foi confirmado e sua inscrição está garantida!
      </p>
      <div style="background:#ffffff;border-radius:8px;padding:16px;border:1px solid #e0e0e0;">
        <p style="margin:4px 0;color:#4a4a4a;font-size:14px;"><strong>Ingresso:</strong> ${tipoLabel}</p>
        <p style="margin:4px 0;color:#4a4a4a;font-size:14px;"><strong>Valor pago:</strong> ${valorFormatado}</p>
        <p style="margin:4px 0;color:#4a4a4a;font-size:14px;"><strong>Data:</strong> 19 de Abril de 2026</p>
        <p style="margin:4px 0;color:#4a4a4a;font-size:14px;"><strong>Local:</strong> Auditório Colégio Adventista — Teresina/PI</p>
        <p style="margin:4px 0;color:#4a4a4a;font-size:14px;"><strong>Horário:</strong> 7h30 às 18h30</p>
      </div>
      <p style="color:#4a4a4a;font-size:14px;line-height:1.6;margin:16px 0 0;">
        📌 Lembre-se de levar <strong>1kg de alimento não perecível</strong> no dia do evento.
      </p>
    </div>
    <p style="color:#999;font-size:12px;text-align:center;">
      Liga Acadêmica de Distúrbios e Otimização Comportamental — LADOB
    </p>
  </div>
</body>
</html>`;
    }

    const { error } = await resend.emails.send({
      from: "II Simpósio TEA & TDAH <naoresponda@simposio-piteaetdah.com.br>",
      to: [to],
      subject,
      html,
    });

    if (error) {
      console.error("Resend error:", error);
      return new Response(JSON.stringify({ error: "Failed to send email" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`Email '${tipo}' sent to ${to}`);
    return new Response(JSON.stringify({ success: true }), {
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
