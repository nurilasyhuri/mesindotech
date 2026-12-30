import type { APIRoute } from 'astro';
import { clearMemberSessionCookie, destroySession, verifyCsrf } from '../../lib/auth';

export const POST: APIRoute = async ({ request, locals, cookies, redirect }) => {
  const fd = await request.formData();
  const csrf = String(fd.get('csrf') || '');
  if (!verifyCsrf(csrf, locals.memberCsrfToken)) {
    return new Response('Invalid CSRF token', { status: 403 });
  }
  await destroySession(locals.memberSessionTokenHash);
  clearMemberSessionCookie(cookies);
  return redirect('/member/login', 302);
};
