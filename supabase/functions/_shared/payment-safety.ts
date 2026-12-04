/* eslint-disable @typescript-eslint/no-explicit-any -- Shared adapter accepts both SDK clients and isolated provider mocks. */
export function isInternal(req: Request, serviceKey: string | undefined): boolean {
  return !!serviceKey && req.headers.get('authorization') === `Bearer ${serviceKey}`;
}

export function validatePayment(payment: any, requestedId: string, inscrito: any, discount = 0): boolean {
  const expected = Math.round(Number(inscrito.valor) * (1 - discount / 100) * 100);
  return /^\d+$/.test(requestedId) && String(payment.id) === requestedId &&
    payment.external_reference === inscrito.id && payment.currency_id === 'BRL' &&
    Number.isFinite(Number(payment.transaction_amount)) && expected > 0 &&
    Math.round(Number(payment.transaction_amount) * 100) === expected &&
    Number.isFinite(Date.parse(payment.date_last_updated)) &&
    ['approved', 'pending', 'in_process', 'authorized', 'in_mediation', 'rejected', 'cancelled', 'refunded', 'charged_back'].includes(payment.status);
}

export async function verifySignature(signature: string, requestId: string, dataId: string, secret: string): Promise<boolean> {
  const parts: Record<string, string> = Object.fromEntries(signature.split(',').map(p => p.trim().split('=')));
  if (!/^\d+$/.test(parts.ts || '') || !/^[a-f0-9]{64}$/i.test(parts.v1 || '') || !requestId || !dataId) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  const bytes = Uint8Array.from(parts.v1.match(/../g) || [], x => parseInt(x, 16));
  return crypto.subtle.verify('HMAC', key, bytes, new TextEncoder().encode(`id:${dataId.toLowerCase()};request-id:${requestId};ts:${parts.ts};`));
}

export async function sendRegistrationEmail(url: string, key: string, id: string, tipo: 'inscricao' | 'pagamento_aprovado', fetcher = fetch): Promise<boolean> {
  const response = await fetcher(`${url}/functions/v1/send-confirmation-email`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ inscrito_id: id, tipo }),
  });
  const body = await response.json().catch(() => ({}));
  return response.ok && body.success === true;
}

// Search the provider even when the webhook never created a local payment row.
export async function findPaymentIds(mpKey: string, registrationId: string, fetcher = fetch): Promise<string[]> {
  const ids: string[] = [];
  for (let offset = 0; ; offset += 50) {
    const params = new URLSearchParams({ external_reference: registrationId, sort: 'date_created', criteria: 'desc', limit: '50', offset: String(offset) });
    const response = await fetcher(`https://api.mercadopago.com/v1/payments/search?${params}`, {
      headers: { Authorization: `Bearer ${mpKey}` }, signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) { await response.text(); throw new Error(`PAYMENT_SEARCH_FAILED_${response.status}`); }
    const body = await response.json();
    if (!Array.isArray(body.results)) throw new Error('PAYMENT_SEARCH_INVALID');
    for (const payment of body.results) {
      if (payment.external_reference !== registrationId || !/^\d+$/.test(String(payment.id))) throw new Error('PAYMENT_SEARCH_MISMATCH');
      ids.push(String(payment.id));
    }
    if (body.results.length < 50 || offset + 50 >= Number(body.paging?.total)) break;
  }
  return [...new Set(ids)];
}

export async function syncVerifiedPayment(db: any, payment: any, requestedId: string, expectedInscritoId?: string) {
  if (expectedInscritoId && payment.external_reference !== expectedInscritoId) throw new Error('PAYMENT_MISMATCH');
  const { data: inscrito, error } = await db.from('inscritos').select('id, valor, cupom_codigo').eq('id', payment.external_reference).single();
  if (error || !inscrito) throw new Error('PAYMENT_MISMATCH');
  let discount = 0;
  if (inscrito.cupom_codigo) {
    const { data: coupon, error: couponError } = await db.from('cupons').select('desconto_percentual').eq('codigo', inscrito.cupom_codigo).single();
    if (couponError || !coupon) throw new Error('PAYMENT_MISMATCH');
    discount = Number(coupon.desconto_percentual);
  }
  if (!validatePayment(payment, requestedId, inscrito, discount)) throw new Error('PAYMENT_MISMATCH');
  const { data, error: syncError } = await db.rpc('apply_verified_mp_payment', {
    p_inscrito_id: inscrito.id, p_payment_id: requestedId, p_amount: Number(payment.transaction_amount),
    p_status: payment.status, p_updated_at: payment.date_last_updated,
    p_method: ['credit_card', 'debit_card'].includes(payment.payment_type_id) ? 'cartao' : 'pix',
    p_detail: payment.status_detail || null,
  });
  if (syncError) throw new Error('PAYMENT_PERSIST_FAILED');
  return { id: inscrito.id, status: data.status };
}