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

function applySecurityHeaders(headers: Headers, isPrivate: boolean): void {
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  const s = getSettings();
  const extraScripts: string[] = [];
  const extraConnect: string[] = [];
  if (s.ga4_id) {
    extraScripts.push('https://www.googletagmanager.com');
    extraConnect.push('https://www.google-analytics.com', 'https://region1.google-analytics.com');
  }
  if (s.meta_pixel_id) {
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
  // Always read normalized context.url.pathname (never raw context.request.url)
  // to avoid //admin or /%61dmin authorization bypasses.
  const pathname = context.url.pathname;

  context.locals.user = null;
  context.locals.sessionTokenHash = null;
  context.locals.csrfToken = null;
  context.locals.memberUser = null;
  context.locals.memberSessionTokenHash = null;
  context.locals.memberCsrfToken = null;

  // Redirect legacy /index.php to /
  if (pathname === '/index.php') {
    return context.redirect('/', 301);
  }

  // Promote scheduled draft products/articles whose publish_at timestamp is due (throttled 60s)
  runDueSchedulerThrottled();

  const adminRoute = isAdminPath(pathname);
  const memberRoute = isMemberPath(pathname);
  const isPrivate = adminRoute || memberRoute;

  const method = context.request.method.toUpperCase();
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    if (!verifySameOrigin(context.request, context.url)) {
      const res = new Response('Forbidden: cross-origin request rejected', { status: 403 });
      applySecurityHeaders(res.headers, isPrivate);
      return res;
    }
  }

  if (adminRoute) {
    const session = getSessionFromCookie(context.cookies);
    if (session) {
      context.locals.user = session.user;
      context.locals.sessionTokenHash = session.tokenHash;
      context.locals.csrfToken = session.csrfToken;
    }

    if (!isPublicAdminPath(pathname) && !session) {
      const nextTarget = encodeURIComponent(pathname + context.url.search);
      const res = context.redirect(`/admin/login?next=${nextTarget}`, 302);
      applySecurityHeaders(res.headers, true);
      return res;
    }
  }

  if (memberRoute) {
    const session = getMemberSessionFromCookie(context.cookies);
    if (session) {
      context.locals.memberUser = session.user;
      context.locals.memberSessionTokenHash = session.tokenHash;
      context.locals.memberCsrfToken = session.csrfToken;
    }

    if (!isPublicMemberPath(pathname) && !session) {
      const nextTarget = encodeURIComponent(pathname + context.url.search);
      const res = context.redirect(`/member/login?next=${nextTarget}`, 302);
      applySecurityHeaders(res.headers, true);
      return res;
    }
  }

  const response = await next();
  applySecurityHeaders(response.headers, isPrivate);
  return response;
});
