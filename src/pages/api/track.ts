import type { APIRoute } from 'astro';
import { execute } from '../../lib/db';

const ALLOWED_EVENTS = new Set([
  'ai_referral_landing',
  'whatsapp_click',
  'rfq_add',
  'rfq_drawer_open',
  'rfq_submit',
]);

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const eventName = String(body.event || '').trim();
    if (!ALLOWED_EVENTS.has(eventName)) {
      return new Response(JSON.stringify({ ok: false, error: 'Unsupported event' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    const pagePath = String(body.page_path || '/').slice(0, 180);
    const source = String(body.source || 'direct').replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 40) || 'direct';
    const label = String(body.label || '').slice(0, 100);

    await execute(
      'INSERT INTO analytics_events (event_name, page_path, source, label) VALUES ($1, $2, $3, $4)',
      [eventName, pagePath.startsWith('/') ? pagePath : '/', source, label],
    );
    return new Response(JSON.stringify({ ok: true }), {
      status: 201,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Permintaan tidak valid.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
