import { timingSafeEqual } from 'node:crypto';
import type { APIRoute } from 'astro';
import { getSettings } from '../../../lib/db';
import { publishNextAutoArticle, runDueScheduler } from '../../../lib/scheduler';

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

  const due = await runDueScheduler();
  const settings = await getSettings();
  let autoArticle: { published: boolean; slug?: string; title?: string; remaining: number } | null = null;
  if (settings.auto_daily_article === '1' && due.publishedArticles === 0) {
    autoArticle = await publishNextAutoArticle();
  }

  return new Response(JSON.stringify({ ok: true, ...due, autoArticle, ranAt: new Date().toISOString() }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
};
