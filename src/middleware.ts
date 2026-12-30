import { defineMiddleware } from 'astro:middleware';
import { getMemberSessionFromCookie, getSessionFromCookie, verifySameOrigin } from './lib/auth';
import { getSettings } from './lib/db';
import { runDueSchedulerThrottled } from './lib/scheduler';

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

function isPublicAdminPath(pathname: string): boolean {
  return pathname === '/admin/login' || pathname === '/admin/login/';
}

function isMemberPath(pathname: string): boolean {
  return pathname === '/member' || pathname.startsWith('/member/');
}

function isPublicMemberPath(pathname: string): boolean {
  return (
    pathname === '/member/login' ||
    pathname === '/member/login/' ||
    pathname === '/member/register' ||
    pathname === '/member/register/'
  );
}

async function applySecurityHeaders(headers: Headers, isPrivate: boolean): Promise<void> {
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  let ga4 = '';
  let pixel = '';
  try {
    const s = await getSettings();
    ga4 = s.ga4_id;
    pixel = s.meta_pixel_id;
  } catch {
    // Keep security headers intact even if DB is temporarily unreachable
  }
  const extraScripts: string[] = [];
  const extraConnect: string[] = [];
  if (ga4) {
    extraScripts.push('https://www.googletagmanager.com');
    extraConnect.push('https://www.google-analytics.com', 'https://region1.google-analytics.com');
  }
  if (pixel) {
    extraScripts.push('https://connect.facebook.net');
    extraConnect.push('https://www.facebook.com');
  }
  const scriptSrc = ["'self'", "'unsafe-inline'", ...extraScripts].join(' ');
  const connectSrc = ["'self'", ...extraConnect].join(' ');
  headers.set(
    'Content-Security-Policy',
    `default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; script-src ${scriptSrc}; connect-src ${connectSrc}; font-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'self'`,
  );
  if (isPrivate) {
    headers.set('Cache-Control', 'no-store, private');
    headers.set('X-Robots-Tag', 'noindex, nofollow');
  } else if (!headers.has('Cache-Control')) {
    const ct = headers.get('Content-Type') || '';
    if (ct.includes('text/html')) {
      headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    }
  }
}

export const onRequest = defineMiddleware(async (context, next) => {
  const pathname = context.url.pathname;

  context.locals.user = null;
  context.locals.sessionTokenHash = null;
  context.locals.csrfToken = null;
  context.locals.memberUser = null;
  context.locals.memberSessionTokenHash = null;
  context.locals.memberCsrfToken = null;

  if (pathname === '/index.php') {
    return context.redirect('/', 301);
  }

  await runDueSchedulerThrottled();

  const adminRoute = isAdminPath(pathname);
  const memberRoute = isMemberPath(pathname);
  const isPrivate = adminRoute || memberRoute;

  const method = context.request.method.toUpperCase();
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    if (!verifySameOrigin(context.request, context.url)) {
      const res = new Response('Forbidden: cross-origin request rejected', { status: 403 });
      await applySecurityHeaders(res.headers, isPrivate);
      return res;
    }
  }

  if (adminRoute) {
    const session = await getSessionFromCookie(context.cookies);
    if (session) {
      context.locals.user = session.user;
      context.locals.sessionTokenHash = session.tokenHash;
      context.locals.csrfToken = session.csrfToken;
    }

    if (!isPublicAdminPath(pathname) && !session) {
      const nextTarget = encodeURIComponent(pathname + context.url.search);
      const res = context.redirect(`/admin/login?next=${nextTarget}`, 302);
      await applySecurityHeaders(res.headers, true);
      return res;
    }
  }

  if (memberRoute) {
    const session = await getMemberSessionFromCookie(context.cookies);
    if (session) {
      context.locals.memberUser = session.user;
      context.locals.memberSessionTokenHash = session.tokenHash;
      context.locals.memberCsrfToken = session.csrfToken;
    }

    if (!isPublicMemberPath(pathname) && !session) {
      const nextTarget = encodeURIComponent(pathname + context.url.search);
      const res = context.redirect(`/member/login?next=${nextTarget}`, 302);
      await applySecurityHeaders(res.headers, true);
      return res;
    }
  }

  const response = await next();
  await applySecurityHeaders(response.headers, isPrivate);
  return response;
});
