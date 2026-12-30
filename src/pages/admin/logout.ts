import type { APIRoute } from 'astro';
import { clearSessionCookie, destroySession, verifyCsrf } from '../../lib/auth';

export const POST: APIRoute = async ({ request, locals, cookies, redirect }) => {
  const fd = await request.formData();
  const csrf = String(fd.get('csrf') || '');
  if (!verifyCsrf(csrf, locals.csrfToken)) {
    return new Response('Invalid CSRF token', { status: 403 });
  }
  await destroySession(locals.sessionTokenHash);
  clearSessionCookie(cookies);
  return redirect('/admin/login', 302);
};
