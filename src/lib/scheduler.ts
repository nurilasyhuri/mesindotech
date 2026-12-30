import { getDb } from './db';

let lastCheckMs = 0;

export function normalizePublishAtToIso(input: string | null | undefined): string {
  const raw = (input || '').trim();
  if (!raw) return '';
  // datetime-local inputs have no timezone; interpret as WIB (+07:00) for Indonesian operator clarity
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw)) {
    const dt = new Date(`${raw}:00+07:00`);
    return Number.isNaN(dt.getTime()) ? '' : dt.toISOString();
  }
  const dt = new Date(raw);
  return Number.isNaN(dt.getTime()) ? '' : dt.toISOString();
}

export function isoToWibLocalInput(iso: string | null | undefined): string {
  if (!iso) return '';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  const wibMs = dt.getTime() + 7 * 60 * 60 * 1000;
  return new Date(wibMs).toISOString().slice(0, 16);
}

export function formatWibDisplay(iso: string | null | undefined): string {
  if (!iso) return '-';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return (
    new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(dt) + ' WIB'
  );
}

export function runDueScheduler(): { publishedProducts: number; publishedArticles: number } {
  const db = getDb();
  const nowIso = new Date().toISOString();
  const pRes = db
    .prepare(
      `UPDATE products
       SET status = 'published', updated_at = date('now')
       WHERE status = 'draft' AND publish_at != '' AND publish_at <= ?`,
    )
    .run(nowIso);
  const aRes = db
    .prepare(
      `UPDATE articles
       SET status = 'published', updated_at = date('now')
       WHERE status = 'draft' AND publish_at != '' AND publish_at <= ?`,
    )
    .run(nowIso);
  lastCheckMs = Date.now();
  return {
    publishedProducts: Number(pRes.changes || 0),
    publishedArticles: Number(aRes.changes || 0),
  };
}

export function runDueSchedulerThrottled(intervalMs = 60_000): void {
  if (Date.now() - lastCheckMs < intervalMs) return;
  try {
    runDueScheduler();
  } catch {
    // Non-fatal on read requests
  }
}
