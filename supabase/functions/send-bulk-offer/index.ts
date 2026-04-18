import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface BulkOfferRequest {
  mode: "test" | "send";
  test_email?: string;
  inscrito_ids?: string[]; // optional filter; otherwise all pendentes
  config: {
    subject: string;
    preheader: string;
    title: string;
    eventName: string;
    date: string;
    time: string;
    location: string;
    price: string;
    units: number;
    ctaText: string;
    finalText: string;
  };
}

function buildHtml(nome: string, paymentLink: string, c: BulkOfferRequest["config"]): string {
  const primary = "#1a1a2e";
  const accent = "#16a34a";
  const danger = "#dc2626";
  const firstName = nome.trim().split(/\s+/)[0] || "amigo(a)";
  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"/><title>${c.subject}</title></head>
<body style="margin:0;padding:0;background:#f4f4f7;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;">${c.preheader}</div>
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f7;padding:24px 0;">
  <tr><td align="center">
    <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.06);">
      <tr><td style="background:linear-gradient(135deg,${primary} 0%,#16213e 100%);padding:32px 24px;text-align:center;">
        <div style="display:inline-block;background:${danger};color:#fff;font-size:11px;font-weight:700;letter-spacing:1px;padding:6px 14px;border-radius:20px;margin-bottom:14px;">⚡ OFERTA-RELÂMPAGO</div>
        <h1 style="color:#fff;margin:0;font-size:24px;font-weight:700;line-height:1.3;">${c.title}</h1>
      </td></tr>
      <tr><td style="padding:32px 28px;color:#333;font-size:15px;line-height:1.6;">
        <p style="margin:0 0 16px;">Olá, <strong>${firstName}</strong></p>
        <p style="margin:0 0 16px;">Percebemos que sua inscrição ficou <strong>pendente</strong>. Para facilitar sua participação, liberamos hoje uma <strong>oferta-relâmpago por tempo limitado</strong> no valor de <strong style="color:${danger};">${c.price}</strong>, sujeita à disponibilidade da condição promocional no momento da finalização.</p>
        <p style="margin:0 0 24px;">Esta é uma oportunidade especial para confirmar sua presença no <strong>${c.eventName}</strong> e garantir seu lugar em um encontro pensado para gerar aprendizado, conexão e uma experiência realmente valiosa.</p>
        <div style="background:#f8f9fb;border-left:4px solid ${accent};padding:18px 20px;border-radius:8px;margin:0 0 28px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#888;margin-bottom:10px;">Detalhes do evento</div>
          <div style="font-weight:700;color:${primary};font-size:16px;margin-bottom:8px;">${c.eventName}</div>
          <div style="color:#555;font-size:14px;line-height:1.8;">📅 ${c.date}<br/>🕢 ${c.time}<br/>📍 ${c.location}</div>
        </div>
        <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:8px 0 24px;">
          <a href="${paymentLink}" style="display:inline-block;background:${accent};color:#fff;text-decoration:none;font-weight:700;font-size:16px;padding:16px 36px;border-radius:10px;box-shadow:0 4px 12px rgba(22,163,74,0.3);">${c.ctaText}</a>
        </td></tr></table>
        <p style="margin:0;font-size:13px;color:#888;text-align:center;font-style:italic;">${c.finalText}</p>
      </td></tr>
      <tr><td style="background:#f8f9fb;padding:18px 24px;text-align:center;color:#999;font-size:12px;">
        © ${new Date().getFullYear()} II Simpósio Piauiense de TEA & TDAH
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;
}

async function createMpPreference(inscrito: { id: string; nome: string; email: string }, price: number, mpToken: string, supabaseUrl: string) {
  const preference = {
    items: [{
      title: `Oferta-relâmpago - II Simpósio TEA & TDAH`,
      quantity: 1,
      unit_price: price,
      currency_id: "BRL",
    }],
    payer: { name: inscrito.nome, email: inscrito.email },
    payment_methods: { excluded_payment_types: [{ id: "ticket" }], installments: 6 },
    back_urls: {
      success: `${new URL(supabaseUrl).origin.replace("supabase.co", "lovable.app")}/pagamento/aprovado`,
      failure: `${new URL(supabaseUrl).origin.replace("supabase.co", "lovable.app")}/pagamento/recusado`,
      pending: `${new URL(supabaseUrl).origin.replace("supabase.co", "lovable.app")}/pagamento/aprovado`,
    },
    auto_return: "approved",
    external_reference: inscrito.id,
    notification_url: `${supabaseUrl}/functions/v1/mp-webhook`,
    statement_descriptor: "SIMPOSIO TEA TDAH",
  };

  const res = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${mpToken}` },
    body: JSON.stringify(preference),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`MP error ${res.status}`);
  const data = await res.json();
  return data.init_point as string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendKey = Deno.env.get("RESEND_API_KEY")!;
    const mpToken = Deno.env.get("MERCADO_PAGO_ACCESS_TOKEN")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // ---- Admin auth ----
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "Não autorizado" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return new Response(JSON.stringify({ error: "Não autorizado" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
    if (!isAdmin) return new Response(JSON.stringify({ error: "Acesso negado" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const body = (await req.json()) as BulkOfferRequest;
    if (!body?.config) return new Response(JSON.stringify({ error: "Config ausente" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const resend = new Resend(resendKey);
    const fromAddress = Deno.env.get("BULK_FROM_EMAIL") || "II Simpósio TEA & TDAH <noreply@simposio-piteaetdah.com.br>";
    const PRICE_NUMBER = 127.90;

    async function sendWithRetry(to: string, subject: string, html: string, attempt = 1): Promise<{ ok: boolean; error?: string }> {
      try {
        const r = await resend.emails.send({ from: fromAddress, to: [to], subject, html });
        if (r.error) {
          const msg = String(r.error);
          if (attempt < 3 && /429|rate/i.test(msg)) {
            await sleep(1500 * attempt);
            return sendWithRetry(to, subject, html, attempt + 1);
          }
          return { ok: false, error: msg };
        }
        return { ok: true };
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        if (attempt < 3 && /429|rate/i.test(msg)) {
          await sleep(1500 * attempt);
          return sendWithRetry(to, subject, html, attempt + 1);
        }
        return { ok: false, error: msg };
      }
    }

    // ---- TEST MODE ----
    if (body.mode === "test") {
      if (!body.test_email) return new Response(JSON.stringify({ error: "test_email obrigatório" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      const previewLink = "#preview-link";
      const html = buildHtml("Teste Admin", previewLink, body.config);
      const r = await sendWithRetry(body.test_email, `[TESTE] ${body.config.subject}`, html);
      return new Response(JSON.stringify({ ok: r.ok, test: true, error: r.error }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ---- BULK SEND ----
    let query = supabase
      .from("inscritos")
      .select("id, nome, email, status_pagamento")
      .eq("status_pagamento", "pendente");
    if (body.inscrito_ids && body.inscrito_ids.length > 0) {
      query = query.in("id", body.inscrito_ids);
    }
    const { data: pendentes, error: fetchErr } = await query;
    if (fetchErr) {
      console.error("Fetch error", fetchErr);
      return new Response(JSON.stringify({ error: "Erro ao buscar pendentes" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    let sent = 0, failed = 0;
    const errors: Array<{ email: string; reason: string }> = [];

    for (const insc of pendentes ?? []) {
      try {
        const link = await createMpPreference(insc, PRICE_NUMBER, mpToken, supabaseUrl);
        const html = buildHtml(insc.nome, link, body.config);
        const r = await sendWithRetry(insc.email, body.config.subject, html);
        if (!r.ok) { failed++; errors.push({ email: insc.email, reason: r.error || "unknown" }); }
        else { sent++; }
      } catch (e) {
        failed++;
        errors.push({ email: insc.email, reason: e instanceof Error ? e.message : String(e) });
        console.error(`Failed for ${insc.email}:`, e);
      }
      await sleep(700); // throttle ~1.4 req/s
    }

    console.log(`Bulk offer: ${sent} sent / ${failed} failed / ${pendentes?.length ?? 0} total`);
    return new Response(JSON.stringify({ ok: true, sent, failed, total: pendentes?.length ?? 0, errors: errors.slice(0, 10) }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("Bulk offer error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Erro desconhecido" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
