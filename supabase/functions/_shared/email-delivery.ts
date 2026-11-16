/* eslint-disable @typescript-eslint/no-explicit-any -- Provider/database adapter is injected for isolated tests. */
// The database claim serializes delivery; Resend's stable key also covers crash-after-send retries.
export async function deliverEmail(db: any, id: string, tipo: string, send: (record: any, key: string) => Promise<boolean>) {
  const { data: claim, error } = await db.rpc('claim_registration_email', { p_inscrito_id: id, p_tipo: tipo });
  if (error) throw new Error('EMAIL_CLAIM_FAILED');
  if (!claim?.claimed) return { success: claim?.reason === 'sent', skipped: true, reason: claim?.reason };
  let accepted = false;
  let definitiveFailure = false;
  try {
    accepted = await send(claim.record, `registration-${id}-${tipo}`);
    definitiveFailure = !accepted;
    if (!accepted) throw new Error('EMAIL_PROVIDER_FAILED');
    const { error: finishError } = await db.rpc('finish_registration_email', {
      p_inscrito_id: id, p_tipo: tipo, p_claim: claim.token, p_success: true, p_definitive_failure: false,
    });
    if (finishError) throw new Error('EMAIL_STATE_FAILED');
    return { success: true };
  } catch {
    // Ambiguous network/DB failure retains the same provider key and first-attempt window.
    await db.rpc('finish_registration_email', {
      p_inscrito_id: id, p_tipo: tipo, p_claim: claim.token, p_success: false, p_definitive_failure: definitiveFailure,
    });
    throw new Error(accepted ? 'EMAIL_STATE_FAILED' : 'EMAIL_DELIVERY_FAILED');
  }
}