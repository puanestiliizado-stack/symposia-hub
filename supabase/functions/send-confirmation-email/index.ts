import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { isInternal } from '../_shared/payment-safety.ts';
import { deliverEmail } from '../_shared/email-delivery.ts';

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
      <h1 style="color:#ffffff;font-size:22px;margin:0;font-weight:700;letter-spacing:-0.5px;">III Simpósio TEA & TDAH</h1>
      <p style="color:rgba(255,255,255,0.7);font-size:13px;margin:6px 0 0;">Teresina–PI • 20 de Junho de 2027</p>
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
          <span style="color:${primaryColor};font-size:15px;font-weight:600;">20 de Junho de 2027</span>
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #f0f0f0;text-align:right;">
          <span style="color:#888;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">Horário</span><br/>
          <span style="color:${primaryColor};font-size:15px;font-weight:600;">A divulgar</span>
        </td>
      </tr>
      <tr>
        <td colspan="2" style="padding:10px 12px;">
          <span style="color:#888;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">Local</span><br/>
          <span style="color:${primaryColor};font-size:15px;font-weight:600;">Teresina–PI (local completo a divulgar)</span>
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
      subject: "Inscrição recebida — pagamento pendente | III Simpósio TEA & TDAH",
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
      subject: "✅ Pagamento Aprovado — III Simpósio TEA & TDAH",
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
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return json({});
  if (req.method !== 'POST') return json({ error: 'Método não permitido' }, 405);
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!isInternal(req, serviceKey)) return json({ error: 'Não autorizado' }, 401);
  const url = Deno.env.get('SUPABASE_URL');
  const resendKey = Deno.env.get('RESEND_API_KEY');
  if (!url || !serviceKey || !resendKey) return json({ error: 'Serviço indisponível' }, 503);
  let body;
  try { body = await req.json(); } catch { return json({ error: 'Dados inválidos' }, 400); }
  if (!body || typeof body.inscrito_id !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.inscrito_id) || !['inscricao', 'pagamento_aprovado'].includes(body.tipo)) return json({ error: 'Dados inválidos' }, 400);
  try {
    const db = createClient(url, serviceKey);
    const result = await deliverEmail(db, body.inscrito_id, body.tipo, async (record, idempotencyKey) => {
      const escape = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c));
      const { subject, html } = buildEmailTemplate(escape(record.nome.split(' ')[0]), body.tipo,
        record.tipo_ingresso === 'estudante' ? 'Estudante (Meia)' : 'Geral (Inteira)',
        `R$ ${Number(record.valor).toFixed(2).replace('.', ',')}`);
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST', headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
        body: JSON.stringify({ from: 'III Simpósio TEA & TDAH <contato@simposio-piteaetdah.com.br>', to: [record.email], subject, html }),
        signal: AbortSignal.timeout(20000),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.id) {
        console.error('email_provider_rejected', response.status);
        // 5xx are ambiguous; retain the original deduplication window.
        if (response.status >= 500) throw new Error('PROVIDER_UNCERTAIN');
        return false;
      }
      return true;
    });
    return json(result, result.success ? 200 : result.reason === 'busy' ? 409 : 422);
  } catch {
    console.error('confirmation_email_failed');
    return json({ error: 'Não foi possível confirmar o envio; tente novamente.' }, 502);
  }
});
