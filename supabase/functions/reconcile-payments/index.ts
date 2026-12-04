import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { isInternal, syncVerifiedPayment, sendRegistrationEmail, findPaymentIds } from '../_shared/payment-safety.ts';
serve(async req => {
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return json({});
  if (req.method !== 'POST') return json({ error: 'Método não permitido' }, 405);
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!isInternal(req, key)) return json({ error: 'Não autorizado' }, 401);
  const url = Deno.env.get('SUPABASE_URL'); const mp = Deno.env.get('MERCADO_PAGO_ACCESS_TOKEN');
  if (!key || !url || !mp) return json({ error: 'Serviço indisponível' }, 503);
  try {
    const db = createClient(url, key);
    // Approved records must also be rechecked to recover failed confirmation sends.
    const { data: rows, error } = await db.from('pagamentos').select('inscrito_id,referencia_externa,inscritos!inner(edition_id)').eq('inscritos.edition_id', '00000000-0000-0000-0000-000000000003').in('status', ['pendente', 'aprovado']).order('created_at', { ascending: false });
    if (error) throw new Error('DB_FAILED');
    const totals = { checked: 0, updated: 0, failed: 0, emails_confirmed: 0 };
    for (const row of rows || []) {
      if (!/^\d+$/.test(row.referencia_externa || '')) continue;
      totals.checked++;
      try {
        const response = await fetch(`https://api.mercadopago.com/v1/payments/${row.referencia_externa}`, { headers: { Authorization: `Bearer ${mp}` }, signal: AbortSignal.timeout(20000) });
        if (!response.ok) { await response.text(); totals.failed++; continue; }
        const result = await syncVerifiedPayment(db, await response.json(), row.referencia_externa || '', row.inscrito_id);
        if (result.status !== 'pendente') totals.updated++;
        if (result.status === 'aprovado') {
          if (await sendRegistrationEmail(url, key, result.id, 'pagamento_aprovado')) totals.emails_confirmed++;
          else totals.failed++;
        }
      } catch { totals.failed++; }
    }
    // A missed webhook leaves no pagamentos row: recover by registration reference.
    const { data: pending, error: pendingError } = await db.from('inscritos').select('id').eq('edition_id', '00000000-0000-0000-0000-000000000003').eq('status_pagamento', 'pendente');
    if (pendingError) throw new Error('DB_FAILED');
    for (const row of pending || []) {
      try {
        const ids = await findPaymentIds(mp, row.id);
        for (const paymentId of ids) {
          totals.checked++;
          const response = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, { headers: { Authorization: `Bearer ${mp}` }, signal: AbortSignal.timeout(20000) });
          if (!response.ok) { await response.text(); totals.failed++; continue; }
          const result = await syncVerifiedPayment(db, await response.json(), paymentId, row.id);
          if (result.status !== 'pendente') totals.updated++;
          if (result.status === 'aprovado') {
            if (await sendRegistrationEmail(url, key, row.id, 'pagamento_aprovado')) totals.emails_confirmed++;
            else totals.failed++;
          }
        }
      } catch { totals.failed++; }
    }
    // Formal courtesies may also retry, but the sender verifies their audit record.
    const { data: courtesies, error: courtesyError } = await db.from('inscritos').select('id').eq('edition_id', '00000000-0000-0000-0000-000000000003').eq('status_pagamento', 'aprovado').eq('email_pagamento_enviado', false).eq('valor', 0);
    if (courtesyError) throw new Error('DB_FAILED');
    for (const row of courtesies || []) {
      try { if (await sendRegistrationEmail(url, key, row.id, 'pagamento_aprovado')) totals.emails_confirmed++; else totals.failed++; }
      catch { totals.failed++; }
    }
    return json(totals);
  } catch { console.error('reconciliation_failed'); return json({ error: 'Reconciliação indisponível' }, 502); }
});
