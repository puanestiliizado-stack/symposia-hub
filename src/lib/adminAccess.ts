// Fail closed: authentication alone never grants administrative access.
export function isAdminAccessGranted(userId: string | undefined, role: unknown, error: unknown): boolean {
  return Boolean(userId) && role === true && !error;
}