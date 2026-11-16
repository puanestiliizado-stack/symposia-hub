import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { syncVerifiedPayment, sendRegistrationEmail } from '../_shared/payment-safety.ts';
serve(async req => {
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return json({});
  if (req.method !== 'POST') return json({ error: 'Método não permitido' }, 405);
  try {
    const body = await req.json();
    if (!body || typeof body.external_reference !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.external_reference) ||
      (body.payment_id != null && !/^\d+$/.test(String(body.payment_id)))) return json({ error: 'Dados inválidos' }, 400);
    const url = Deno.env.get('SUPABASE_URL'); const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'); const mp = Deno.env.get('MERCADO_PAGO_ACCESS_TOKEN');
    if (!url || !key || !mp) return json({ error: 'Serviço indisponível' }, 503);
    const db = createClient(url, key);
    const { data: inscrito, error } = await db.from('inscritos').select('id,status_pagamento').eq('id', body.external_reference).single();
    if (error || !inscrito) return json({ error: 'Inscrição não encontrada' }, 404);
    let paymentId = body.payment_id ? String(body.payment_id) : '';
    if (!paymentId) {
      const { data: latest } = await db.from('pagamentos').select('referencia_externa').eq('inscrito_id', inscrito.id).order('created_at', { ascending: false }).limit(1).maybeSingle();
      paymentId = /^\d+$/.test(latest?.referencia_externa || '') ? latest?.referencia_externa || '' : '';
    }
    if (!paymentId) return json({ status: inscrito.status_pagamento, verified: false });
    const response = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, { headers: { Authorization: `Bearer ${mp}` }, signal: AbortSignal.timeout(20000) });
    if (!response.ok) { await response.text(); return json({ status: inscrito.status_pagamento, verified: false }); }
    const result = await syncVerifiedPayment(db, await response.json(), paymentId, inscrito.id);
    if (result.status === 'aprovado') {
      await sendRegistrationEmail(url, key, inscrito.id, 'pagamento_aprovado');
    }
    return json({ status: result.status, verified: true });
  } catch { console.error('payment_verification_failed'); return json({ error: 'Não foi possível verificar pagamento' }, 502); }
});
