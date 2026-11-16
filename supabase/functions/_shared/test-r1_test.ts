/* eslint-disable @typescript-eslint/no-explicit-any -- Mocks. */
import { assertEquals, assertRejects } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { buildTestPreference, handleTestPayment, isAllowedTestUser, isTestReference, validTestPayment } from './test-r1.ts';

const oid = '11111111-1111-4111-8111-111111111111';
const pay = { id: 55, external_reference: `TEST_R1:${oid}`, currency_id: 'BRL', transaction_amount: 1, status: 'approved' };

Deno.test('both exact confirmed accounts pass after trim and lower-case normalization', () => {
  assertEquals(isAllowedTestUser({ id: 'u1', email: 'jotacecil1@gmail.com', email_confirmed_at: 'x' }), true);
  assertEquals(isAllowedTestUser({ id: 'u2', email: '  JOAO.LADOB@HOTMAIL.COM ', email_confirmed_at: 'x' }), true);
});
Deno.test('third parties, whole domains, missing ids and unconfirmed accounts are denied', () => {
  assertEquals(isAllowedTestUser({ id: 'u', email: 'joao.ladob@gmail.com', email_confirmed_at: 'x' }), false);
  assertEquals(isAllowedTestUser({ id: 'u', email: 'other@gmail.com', email_confirmed_at: 'x' }), false);
  assertEquals(isAllowedTestUser({ id: 'u', email: 'anyone@ladob.com', email_confirmed_at: 'x' }), false);
  assertEquals(isAllowedTestUser({ id: 'u', email: 'joao.ladob@hotmail.com', email_confirmed_at: null }), false);
  assertEquals(isAllowedTestUser({ id: 'u', email: 'jotacecil1@gmail.com', email_confirmed_at: undefined }), false);
  assertEquals(isAllowedTestUser({ email: 'joao.ladob@hotmail.com', email_confirmed_at: 'x' }), false);
  assertEquals(isAllowedTestUser(null), false);
});
Deno.test('preference is always exactly BRL 1.00 with test reference', () => {
  const p = buildTestPreference(oid, 'a@b.c', 'https://x', 'https://s');
  assertEquals(p.items[0].unit_price, 1.00); assertEquals(p.items[0].currency_id, 'BRL');
  assertEquals(p.external_reference, `TEST_R1:${oid}`);
});
Deno.test('tampered amount, currency, id or reference is refused', () => {
  assertEquals(validTestPayment(pay, '55'), oid);
  for (const c of [{ transaction_amount: 0.5 }, { transaction_amount: 299.99 }, { currency_id: 'USD' }, { id: 56 }, { external_reference: oid }, { external_reference: 'TEST_R1:bad' }]) assertEquals(validTestPayment({ ...pay, ...c }, '55'), null);
});
Deno.test('normal registration references are not treated as test', () => { assertEquals(isTestReference(oid), false); });

function mockDb() {
  const st = { status: 'pending', email: 'not_sent', sends: 0 };
  return { st, rpc: async (fn: string, a: any) => {
    if (fn === 'apply_test_payment') {
      if (st.status === 'approved') return { data: { status: 'approved' } };
      st.status = a.p_status === 'approved' ? 'approved' : a.p_status === 'rejected' ? 'rejected' : 'pending';
      return { data: { status: st.status } };
    }
    if (fn === 'claim_test_email') { if (st.email !== 'not_sent') return { data: { claimed: false } }; st.email = 'sending'; return { data: { claimed: true, email: 'j', code: oid } }; }
    if (fn === 'finish_test_email') { st.email = a.p_ok ? 'submitted' : 'failed'; return { data: null }; }
    return { data: null };
  } };
}
Deno.test('pending does not approve nor email; duplicate approved sends email once; late pending keeps approved', async () => {
  const db = mockDb(); const send = async () => { db.st.sends++; return { ok: true, id: 'e1' }; };
  assertEquals((await handleTestPayment(db, { ...pay, status: 'pending' }, '55', send)).status, 'pending');
  assertEquals(db.st.sends, 0);
  await handleTestPayment(db, pay, '55', send); await handleTestPayment(db, pay, '55', send);
  assertEquals(db.st.sends, 1);
  assertEquals((await handleTestPayment(db, { ...pay, status: 'rejected' }, '55', send)).status, 'approved');
});
Deno.test('simultaneous duplicate approvals keep one approved payment and one email', async () => {
  const db = mockDb(); const send = async () => { db.st.sends++; return { ok: true, id: 'e1' }; };
  const results = await Promise.all([
    handleTestPayment(db, pay, '55', send),
    handleTestPayment(db, pay, '55', send),
  ]);
  assertEquals(results.map(result => result.status), ['approved', 'approved']);
  assertEquals(db.st.status, 'approved');
  assertEquals(db.st.sends, 1);
});
Deno.test('mismatched payment never reaches the database', async () => {
  const db = mockDb();
  await assertRejects(() => handleTestPayment(db, { ...pay, transaction_amount: 2 }, '55', async () => ({ ok: true })));
  assertEquals(db.st.status, 'pending');
});
