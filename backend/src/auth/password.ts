import * as bcrypt from 'bcryptjs';
import { timingSafeEqual, createHash } from 'crypto';

const BCRYPT_ROUNDS = 12;

export function isPasswordHash(stored: string): boolean {
  return /^\$2[aby]\$\d{2}\$/.test(stored);
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

/**
 * Verifies a password against the stored value. Supports legacy plaintext values
 * (from before hashing was introduced); in that case `needsRehash` is true and the
 * caller should replace the stored value with a hash.
 */
export async function verifyPassword(password: string, stored: string): Promise<{ ok: boolean; needsRehash: boolean }> {
  if (isPasswordHash(stored)) {
    return { ok: await bcrypt.compare(password, stored), needsRehash: false };
  }
  // Legacy plaintext: compare digests in constant time.
  const a = createHash('sha256').update(password).digest();
  const b = createHash('sha256').update(stored).digest();
  const ok = timingSafeEqual(a, b);
  return { ok, needsRehash: ok };
}

/** Session tokens are stored as SHA-256 digests so a DB leak does not leak live sessions. */
export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
