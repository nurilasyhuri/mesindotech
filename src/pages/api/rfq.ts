import type { APIRoute } from 'astro';
import { getDb } from '../../lib/db';

interface CartItemPayload {
  title?: string;
  slug?: string;
  qty?: number;
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    // Honeypot
    if (String(body.website_hp || '').trim() !== '') {
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const name = String(body.name || '').trim().slice(0, 120);
    const phone = String(body.phone || '').trim().slice(0, 40);
    const city = String(body.city || '').trim().slice(0, 80);
    const notes = String(body.notes || '').trim().slice(0, 1500);
    const rawItems = Array.isArray(body.items) ? (body.items as CartItemPayload[]) : [];
    const items = rawItems
      .filter((it) => it && typeof it.title === 'string' && it.title.trim())
      .slice(0, 30)
      .map((it) => ({
        title: String(it.title).trim().slice(0, 140),
        slug: String(it.slug || '').trim().slice(0, 120),
        qty: Math.max(1, Math.min(999, Math.round(Number(it.qty) || 1))),
      }));

    if (name.length < 2) {
      return new Response(JSON.stringify({ ok: false, error: 'Nama minimal 2 karakter.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (phone.replace(/\D/g, '').length < 8) {
      return new Response(JSON.stringify({ ok: false, error: 'Nomor WhatsApp / telepon tidak valid.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (items.length === 0 && notes.length < 5) {
      return new Response(JSON.stringify({ ok: false, error: 'Daftar item atau catatan kebutuhan wajib diisi.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const itemLines = items.map((it) => `- ${it.title} (${it.qty}x)`).join('\n');
    const message = [
      items.length > 0 ? `Daftar RFQ (${items.length} item):\n${itemLines}` : '',
      notes ? `\nCatatan:\n${notes}` : '',
    ]
      .filter(Boolean)
      .join('\n')
      .trim();

    const subject = items.length > 0 ? `RFQ Keranjang (${items.length} item)` : 'Konsultasi RFQ';
    const source = String(body.source || 'direct').replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 40) || 'direct';

    const db = getDb();
    db.prepare(
      'INSERT INTO inquiries (name, phone, city, subject, message, product_slug, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
    ).run(name, phone, city, subject, message, items[0]?.slug || '', 'new');
    db.prepare('INSERT INTO analytics_events (event_name, page_path, source, label) VALUES (?, ?, ?, ?)').run(
      'rfq_submit',
      '/api/rfq',
      source,
      subject,
    );

    return new Response(JSON.stringify({ ok: true, count: items.length }), {
      status: 201,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Permintaan tidak dapat diproses.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
