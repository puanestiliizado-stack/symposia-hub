/* eslint-disable @typescript-eslint/no-explicit-any -- Accepts SDK clients and isolated mocks. */
export const TEST_R1_EMAILS = ['jotacecil1@gmail.com', 'joao.ladob@hotmail.com'] as const;
export const TEST_R1_PREFIX = 'TEST_R1:';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isAllowedTestUser(user: any): boolean {
  const email = typeof user?.email === 'string' ? user.email.trim().toLowerCase() : '';
  return !!user?.id && TEST_R1_EMAILS.some(allowed => allowed === email) && !!user?.email_confirmed_at;
}
export function isTestReference(ref: unknown): boolean { return typeof ref === 'string' && ref.startsWith(TEST_R1_PREFIX); }
export function testOrderId(ref: string): string | null { const id = ref.slice(TEST_R1_PREFIX.length); return UUID.test(id) ? id : null; }

export function buildTestPreference(orderId: string, email: string, supabaseUrl: string, siteUrl: string) {
  const back = `${siteUrl}/teste-ingresso-r1`;
  return {
    items: [{ id: 'TEST_R1', title: 'COMPRA DE TESTE R$1 - III Simpósio (SEM ACESSO)', quantity: 1, unit_price: 1.00, currency_id: 'BRL' }],
    payer: { email },
    payment_methods: { installments: 1 },
    back_urls: { success: back, failure: back, pending: back },
    auto_return: 'approved',
    external_reference: `${TEST_R1_PREFIX}${orderId}`,
    notification_url: `${supabaseUrl}/functions/v1/mp-webhook`,
    statement_descriptor: 'SIMPOSIO TESTE',
  };
}

export function validTestPayment(payment: any, requestedId: string): string | null {
  if (!/^\d+$/.test(requestedId) || String(payment?.id) !== requestedId || !isTestReference(payment?.external_reference)) return null;
  if (payment.currency_id !== 'BRL' || Math.round(Number(payment.transaction_amount) * 100) !== 100) return null;
  return testOrderId(payment.external_reference);
}

export async function handleTestPayment(db: any, payment: any, requestedId: string, sendEmail: (to: string, code: string, key: string) => Promise<{ ok: boolean; id?: string; error?: string }>) {
  const orderId = validTestPayment(payment, requestedId);
  if (!orderId) throw new Error('TEST_PAYMENT_MISMATCH');
  const { data, error } = await db.rpc('apply_test_payment', { p_order: orderId, p_payment_id: requestedId, p_status: String(payment.status), p_amount: Number(payment.transaction_amount), p_currency: payment.currency_id });
  if (error) throw new Error('TEST_PAYMENT_PERSIST_FAILED');
  if (data.status !== 'approved') return { status: data.status, email: 'skipped' };
  const { data: claim } = await db.rpc('claim_test_email', { p_order: orderId });
  if (!claim?.claimed) return { status: 'approved', email: 'already' };
  let r: { ok: boolean; id?: string; error?: string };
  try { r = await sendEmail(claim.email, claim.code, `test-r1-${orderId}`); } catch { r = { ok: false, error: 'exception' }; }
  await db.rpc('finish_test_email', { p_order: orderId, p_ok: r.ok, p_provider_id: r.id ?? null, p_error: r.error ?? null });
  return { status: 'approved', email: r.ok ? 'submitted' : 'failed' };
}

export async function resendTestEmail(apiKey: string, to: string, code: string, key: string) {
  const html = `<p><strong>TESTE CONFIRMADO</strong> — pagamento real de R$ 1,00 aprovado.</p><p>Código da compra de teste: <code>${code}</code></p><p>Esta compra é apenas um teste técnico e <strong>NÃO é um ingresso válido</strong> para o III Simpósio Piauiense de TEA &amp; TDAH.</p>`;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify({ from: 'III Simpósio TEA & TDAH <contato@simposio-piteaetdah.com.br>', to: [to], subject: 'TESTE CONFIRMADO — pagamento R$1,00', html }),
    signal: AbortSignal.timeout(20000),
  });
  const body = await res.json().catch(() => ({}));
  return res.ok && body.id ? { ok: true, id: String(body.id) } : { ok: false, error: `resend_${res.status}` };
}
