import { verifyFirebaseToken } from '@/lib/auth';
import { isAdminUser } from '@/lib/admin';

export type AdminAuthResult =
  | { ok: true; uid: string; email?: string | null }
  | { ok: false; status: number; error: string };

/**
 * Admin check:
 * - env allowlist (ADMIN_EMAILS)
 * - or DB user role === 'admin'
 */
export async function requireAdmin(token?: string | null): Promise<AdminAuthResult> {
  const decoded = await verifyFirebaseToken(token);
  if (!decoded) return { ok: false, status: 401, error: 'Unauthorized' };

  const ok = await isAdminUser(decoded.uid, decoded.email);
  if (!ok) return { ok: false, status: 403, error: 'Forbidden' };

  return { ok: true, uid: decoded.uid, email: decoded.email };
}
