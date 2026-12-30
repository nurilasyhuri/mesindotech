import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { AstroCookies } from 'astro';
import { getDb, type UserRow } from './db';

export const ADMIN_COOKIE_NAME = 'mesindo_admin_sid';
export const MEMBER_COOKIE_NAME = 'mesindo_member_sid';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 min
const RATE_MAX_ATTEMPTS = 5;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hex] = parts;
  const expected = Buffer.from(hex, 'hex');
  const actual = scryptSync(password, salt, expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function hashToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex');
}

export function isRateLimited(rateKey: string): boolean {
  const db = getDb();
  const cutoff = Date.now() - RATE_WINDOW_MS;
  db.prepare('DELETE FROM login_attempts WHERE created_at < ?').run(cutoff);
  const row = db
    .prepare('SELECT COUNT(*) AS cnt FROM login_attempts WHERE rate_key = ? AND created_at >= ?')
    .get(rateKey, cutoff) as { cnt: number };
  return Number(row?.cnt || 0) >= RATE_MAX_ATTEMPTS;
}

export function recordFailedLogin(rateKey: string): void {
  const db = getDb();
  db.prepare('INSERT INTO login_attempts (rate_key, created_at) VALUES (?, ?)').run(rateKey, Date.now());
}

export function clearFailedLogins(rateKey: string): void {
  const db = getDb();
  db.prepare('DELETE FROM login_attempts WHERE rate_key = ?').run(rateKey);
}

export function createSession(userId: number): { rawToken: string; tokenHash: string; csrfToken: string; expiresAt: number } {
  const db = getDb();
  const rawToken = randomBytes(32).toString('base64url');
  const tokenHash = hashToken(rawToken);
  const csrfToken = randomBytes(32).toString('hex');
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  db.prepare('INSERT INTO sessions (token_hash, user_id, csrf_token, expires_at) VALUES (?, ?, ?, ?)').run(
    tokenHash,
    userId,
    csrfToken,
    expiresAt,
  );
  return { rawToken, tokenHash, csrfToken, expiresAt };
}

function getSessionByCookieName(
  cookies: AstroCookies,
  cookieName: string,
  requiredRole: 'admin' | 'member',
): { user: App.PortalUser; tokenHash: string; csrfToken: string } | null {
  const raw = cookies.get(cookieName)?.value;
  if (!raw || raw.length < 20) return null;
  const db = getDb();
  const tokenHash = hashToken(raw);
  const now = Math.floor(Date.now() / 1000);
  const row = db
    .prepare(
      `SELECT s.token_hash, s.csrf_token, s.expires_at, u.id, u.email, u.name, u.role, u.status, u.company, u.phone
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`,
    )
    .get(tokenHash) as
    | {
        token_hash: string;
        csrf_token: string;
        expires_at: number;
        id: number;
        email: string;
        name: string;
        role: string;
        status: string;
        company: string;
        phone: string;
      }
    | undefined;
  if (!row) return null;
  if (row.expires_at <= now || row.role !== requiredRole || row.status !== 'approved') {
    if (row.expires_at <= now) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    return null;
  }
  return {
    tokenHash: row.token_hash,
    csrfToken: row.csrf_token,
    user: {
      id: row.id,
      email: row.email,
      name: row.name,
      role: row.role,
      status: row.status,
      company: row.company || '',
      phone: row.phone || '',
    },
  };
}

export function getSessionFromCookie(cookies: AstroCookies) {
  return getSessionByCookieName(cookies, ADMIN_COOKIE_NAME, 'admin');
}

export function getMemberSessionFromCookie(cookies: AstroCookies) {
  return getSessionByCookieName(cookies, MEMBER_COOKIE_NAME, 'member');
}

export function destroySession(tokenHash: string | null | undefined): void {
  if (!tokenHash) return;
  const db = getDb();
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
}

export function setSessionCookie(cookies: AstroCookies, rawToken: string, isHttps: boolean): void {
  cookies.set(ADMIN_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/admin',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(cookies: AstroCookies): void {
  cookies.delete(ADMIN_COOKIE_NAME, { path: '/admin' });
}

export function setMemberSessionCookie(cookies: AstroCookies, rawToken: string, isHttps: boolean): void {
  cookies.set(MEMBER_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/member',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearMemberSessionCookie(cookies: AstroCookies): void {
  cookies.delete(MEMBER_COOKIE_NAME, { path: '/member' });
}

export function verifyCsrf(provided: string | null | undefined, expected: string | null | undefined): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function verifySameOrigin(request: Request, url: URL): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    const o = new URL(origin);
    if (o.protocol !== 'http:' && o.protocol !== 'https:') return false;
    const hostHeader = (request.headers.get('host') || '').trim();
    const expectedHost = hostHeader || url.host;
    return o.host.toLowerCase() === expectedHost.toLowerCase();
  } catch {
    return false;
  }
}

export function findUserByEmail(email: string): UserRow | null {
  const db = getDb();
  return (db.prepare('SELECT * FROM users WHERE lower(email) = lower(?)').get(email.trim()) as unknown as UserRow) || null;
}

export function safeNextAdminPath(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') return '/admin';
  if (!raw.startsWith('/admin') || raw.startsWith('//') || raw.includes('\\')) return '/admin';
  return raw;
}

export function safeNextMemberPath(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') return '/member';
  if (!raw.startsWith('/member') || raw.startsWith('//') || raw.includes('\\')) return '/member';
  return raw;
}
