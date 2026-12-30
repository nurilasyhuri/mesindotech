import { timingSafeEqual } from 'node:crypto';
import type { APIRoute } from 'astro';
import { runDueScheduler } from '../../../lib/scheduler';

export const GET: APIRoute = async ({ request }) => {
  const secret = (process.env.CRON_SECRET || '').trim();
  const auth = request.headers.get('authorization') || '';
  const expected = `Bearer ${secret}`;

  const a = Buffer.from(auth);
  const b = Buffer.from(expected);
  if (!secret || a.length !== b.length || !timingSafeEqual(a, b)) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  }

  const res = await runDueScheduler();
  return new Response(JSON.stringify({ ok: true, ...res, ranAt: new Date().toISOString() }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
};
