/* eslint-disable @typescript-eslint/no-explicit-any -- Deliberately partial provider/database mocks. */
import { assertEquals, assertRejects } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { isInternal, validatePayment, verifySignature, syncVerifiedPayment, sendRegistrationEmail } from './payment-safety.ts';
import { deliverEmail } from './email-delivery.ts';

const id = '00000000-0000-0000-0000-000000000003';
const payment = { id: 123, external_reference: id, currency_id: 'BRL', transaction_amount: 299.99, status: 'approved', date_last_updated: '2026-11-16T05:00:00Z' };
const record = { id, valor: 299.99, email_enviado: true, email_pagamento_enviado: false };

Deno.test('internal endpoint refuses anonymous and user credentials', () => {
  assertEquals(isInternal(new Request('https://local'), 'mock-service'), false);
  assertEquals(isInternal(new Request('https://local', { headers: { Authorization: 'Bearer mock-user' } }), 'mock-service'), false);
  assertEquals(isInternal(new Request('https://local', { headers: { Authorization: 'Bearer mock-service' } }), 'mock-service'), true);
});
Deno.test('approved payment requires exact BRL amount, ID and reference', () => {
  assertEquals(validatePayment(payment, '123', record), true);
  for (const change of [{ transaction_amount: 127.90 }, { currency_id: 'USD' }, { id: 124 }, { external_reference: 'other' }, { date_last_updated: 'invalid' }]) {
    assertEquals(validatePayment({ ...payment, ...change }, '123', record), false);
  }
});
Deno.test('existing 15% coupon validates exact 254.99 without changing prices', () => {
  assertEquals(validatePayment({ ...payment, transaction_amount: 254.99 }, '123', record, 15), true);
  assertEquals(validatePayment({ ...payment, transaction_amount: 254.98 }, '123', record, 15), false);
});
Deno.test('pending remains pending even when browser claims approved', async () => {
  let passedStatus = '';
  const db = {
    from: () => ({ select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: record }) }) }) }),
    rpc: (_name: string, args: any) => { passedStatus = args.p_status; return Promise.resolve({ data: { status: args.p_status === 'approved' ? 'aprovado' : 'pendente' } }); },
  };
  const result = await syncVerifiedPayment(db, { ...payment, status: 'pending' }, '123', id);
  assertEquals(passedStatus, 'pending'); assertEquals(result.status, 'pendente');
});
Deno.test('fallback/reconciliation rejects mismatched payment before writes', async () => {
  let writes = 0;
  const db = { rpc: () => { writes++; }, from: () => ({ select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: record }) }) }) }) };
  await assertRejects(() => syncVerifiedPayment(db, { ...payment, external_reference: 'other' }, '123', id));
  await assertRejects(() => syncVerifiedPayment(db, { ...payment, transaction_amount: 1 }, '123', id));
  assertEquals(writes, 0);
});

function deliveryDb(eligible = true) {
  let locked = false, sent = false;
  return {
    get sent() { return sent; },
    async rpc(name: string, args: any) {
      if (name === 'claim_registration_email') {
        if (!eligible) return { data: { claimed: false, reason: 'unverified' } };
        if (sent || locked) return { data: { claimed: false, reason: sent ? 'sent' : 'busy' } };
        locked = true;
        return { data: { claimed: true, token: 'claim', record } };
      }
      sent = args.p_success; locked = false;
      return { error: null };
    },
  };
}
Deno.test('initial email already sent does not suppress payment email; duplicate is skipped', async () => {
  const db = deliveryDb(); let requests = 0;
  const send = async () => { requests++; return true; };
  assertEquals((await deliverEmail(db, id, 'pagamento_aprovado', send)).success, true);
  assertEquals((await deliverEmail(db, id, 'pagamento_aprovado', send)).success, true);
  assertEquals(requests, 1); assertEquals(db.sent, true);
});
Deno.test('concurrent webhook and reconciliation produce one provider submission', async () => {
  const db = deliveryDb(); let requests = 0;
  const send = async () => { requests++; await Promise.resolve(); return true; };
  await Promise.all([deliverEmail(db, id, 'pagamento_aprovado', send), deliverEmail(db, id, 'pagamento_aprovado', send)]);
  assertEquals(requests, 1);
});
Deno.test('Resend failure never marks sent and retry reuses idempotency key', async () => {
  const db = deliveryDb(); const keys: string[] = [];
  await assertRejects(() => deliverEmail(db, id, 'pagamento_aprovado', async (_r, key) => { keys.push(key); return false; }));
  assertEquals(db.sent, false);
  await deliverEmail(db, id, 'pagamento_aprovado', async (_r, key) => { keys.push(key); return true; });
  assertEquals(db.sent, true); assertEquals(keys[0], keys[1]);
});
Deno.test('pending or unverified approval never submits email', async () => {
  let requests = 0;
  const result = await deliverEmail(deliveryDb(false), id, 'pagamento_aprovado', async () => { requests++; return true; });
  assertEquals(result.success, false); assertEquals(requests, 0);
});
Deno.test('internal callers require provider success, not just HTTP 200', async () => {
  const mock = async (_url: any, options: any) => {
    assertEquals(JSON.parse(options.body), { inscrito_id: id, tipo: 'pagamento_aprovado' });
    return new Response(JSON.stringify({ success: false }), { status: 200 });
  };
  assertEquals(await sendRegistrationEmail('https://local', 'mock-service', id, 'pagamento_aprovado', mock as typeof fetch), false);
});
Deno.test('valid HMAC accepted; invalid and altered payment ID rejected', async () => {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode('fixture-secret'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signed = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('id:123;request-id:request;ts:1794808000;'));
  const hex = [...new Uint8Array(signed)].map(x => x.toString(16).padStart(2, '0')).join('');
  assertEquals(await verifySignature(`ts=1794808000,v1=${hex}`, 'request', '123', 'fixture-secret'), true);
  assertEquals(await verifySignature(`ts=1794808000,v1=${hex}`, 'request', '124', 'fixture-secret'), false);
  assertEquals(await verifySignature('ts=1,v1=invalid', 'request', '123', 'fixture-secret'), false);
});