import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { syncVerifiedPayment, sendRegistrationEmail, findPaymentIds } from '../_shared/payment-safety.ts';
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
    const ids = await findPaymentIds(mp, inscrito.id);
    if (body.payment_id && !ids.includes(String(body.payment_id))) ids.push(String(body.payment_id));
    let status = inscrito.status_pagamento;
    for (const paymentId of ids) {
      const response = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, { headers: { Authorization: `Bearer ${mp}` }, signal: AbortSignal.timeout(20000) });
      if (!response.ok) { await response.text(); throw new Error('PAYMENT_FETCH_FAILED'); }
      const result = await syncVerifiedPayment(db, await response.json(), paymentId, inscrito.id);
      status = result.status;
    }
    if (status === 'aprovado') {
      await sendRegistrationEmail(url, key, inscrito.id, 'pagamento_aprovado');
    }
    return json({ status, verified: ids.length > 0 });
  } catch { console.error('payment_verification_failed'); return json({ error: 'Não foi possível verificar pagamento' }, 502); }
});
