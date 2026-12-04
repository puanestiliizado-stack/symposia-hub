import { assertEquals, assertThrows, assertRejects } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { checkoutAmount, checkoutReturnUrls, savedCouponConflict } from './checkout-safety.ts';
import { findPaymentIds, syncVerifiedPayment, validatePayment } from './payment-safety.ts';

const id = '10000000-0000-4000-8000-000000000001';
const token = '20000000-0000-4000-8000-000000000001';
const record = { id, valor: 299.99, cupom_codigo: null };
const payment = { id: 123, external_reference: id, currency_id: 'BRL', transaction_amount: 299.99, status: 'approved', date_last_updated: '2026-12-04T03:00:00Z' };

Deno.test('preserves configured general and student prices and existing coupon arithmetic', () => {
  assertEquals(checkoutAmount(299.99), 299.99);
  assertEquals(checkoutAmount(149.99), 149.99);
  assertEquals(checkoutAmount(299.99, 15), 254.99);
  assertEquals(checkoutAmount(149.99, 15), 127.49);
  assertEquals(checkoutAmount(299.99, 100), 0);
  assertThrows(() => checkoutAmount(NaN));
  assertThrows(() => checkoutAmount(299.99, 101));
});
Deno.test('return URLs preserve reference and retry token and reject foreign/local origins', () => {
  for (const origin of ['http://localhost:8080', 'https://evil.example', 'https://symposia-hub.lovable.app.evil.example', 'invalid']) {
    const urls = checkoutReturnUrls(origin, id, token);
    assertEquals(new URL(urls.success).origin, 'https://simposio-piteaetdah.com.br');
    assertEquals(new URL(urls.pending).searchParams.get('external_reference'), id);
    assertEquals(new URL(urls.failure).searchParams.get('token'), token);
  }
  assertEquals(new URL(checkoutReturnUrls('https://symposia-hub.lovable.app/pagamento/aprovado', id, token).success).origin, 'https://symposia-hub.lovable.app');
});
Deno.test('retry cannot replace saved coupon and omission keeps it available', () => {
  assertEquals(savedCouponConflict('OLD15', 'NEW15'), true);
  assertEquals(savedCouponConflict('OLD15', ' old15 '), false);
  assertEquals(savedCouponConflict('OLD15', null), false);
  assertEquals(savedCouponConflict(null, 'NEW15'), false);
});
Deno.test('provider search recovers payments without a local payment row and deduplicates IDs', async () => {
  let requests = 0;
  const mock = (async (url: string | URL | Request) => {
    requests++;
    assertEquals(new URL(String(url)).searchParams.get('external_reference'), id);
    return new Response(JSON.stringify({ results: [payment, payment], paging: { total: 2 } }));
  }) as typeof fetch;
  assertEquals(await findPaymentIds('mock-key', id, mock), ['123']);
  assertEquals(requests, 1);
});
Deno.test('search errors and unrelated references fail closed', async () => {
  await assertRejects(() => findPaymentIds('mock-key', id, (async () => new Response('denied', { status: 403 })) as typeof fetch));
  await assertRejects(() => findPaymentIds('mock-key', id, (async () => new Response(JSON.stringify({ results: [{ ...payment, external_reference: 'other' }] }))) as typeof fetch));
});
Deno.test('approved pending and rejected forward only verified provider state; repeat uses same payment ID', async () => {
  const calls: { p_status: string; p_payment_id: string }[] = [];
  const db = {
    from: () => ({ select: () => ({ eq: () => ({ single: async () => ({ data: record }) }) }) }),
    rpc: async (_name: string, args: { p_status: string; p_payment_id: string }) => {
      calls.push(args);
      return { data: { status: args.p_status === 'approved' ? 'aprovado' : args.p_status === 'rejected' ? 'cancelado' : 'pendente' } };
    },
  };
  assertEquals((await syncVerifiedPayment(db, payment, '123', id)).status, 'aprovado');
  assertEquals((await syncVerifiedPayment(db, { ...payment, status: 'pending' }, '123', id)).status, 'pendente');
  assertEquals((await syncVerifiedPayment(db, { ...payment, status: 'rejected' }, '123', id)).status, 'cancelado');
  await syncVerifiedPayment(db, payment, '123', id);
  assertEquals(calls.map(c => c.p_payment_id), ['123', '123', '123', '123']);
  assertEquals(calls.map(c => c.p_status), ['approved', 'pending', 'rejected', 'approved']);
  assertEquals(validatePayment({ ...payment, status: 'browser-approved' }, '123', record), false);
});