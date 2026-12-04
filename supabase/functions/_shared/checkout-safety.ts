// Keep billing tied to the stored registration; never infer a new price on retry.
export function checkoutAmount(value: number, discount = 0): number {
  if (!Number.isFinite(value) || value < 0 || !Number.isFinite(discount) || discount < 0 || discount > 100) {
    throw new Error('INVALID_STORED_PRICE');
  }
  return Math.round(value * (1 - discount / 100) * 100) / 100;
}

export function checkoutReturnUrls(requestedSuccess: unknown, id: string, token: string) {
  const hosts = new Set(['simposio-piteaetdah.com.br', 'symposia-hub.lovable.app']);
  let origin = 'https://simposio-piteaetdah.com.br';
  if (typeof requestedSuccess === 'string') {
    try {
      const url = new URL(requestedSuccess);
      if (url.protocol === 'https:' && hosts.has(url.host) && !url.username && !url.password) origin = url.origin;
    } catch { /* Preview/local return uses the official public site. */ }
  }
  return {
    success: `${origin}/pagamento/aprovado?external_reference=${encodeURIComponent(id)}`,
    failure: `${origin}/pagamento/recusado?token=${encodeURIComponent(token)}`,
    pending: `${origin}/pagamento/aprovado?external_reference=${encodeURIComponent(id)}`,
  };
}

export function savedCouponConflict(saved: string | null, requested: unknown): boolean {
  return !!saved && typeof requested === 'string' && !!requested.trim() &&
    saved.trim().toUpperCase() !== requested.trim().toUpperCase();
}