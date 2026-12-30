import { execute } from './db';

let lastCheckMs = 0;

export function normalizePublishAtToIso(input: string | null | undefined): string {
  const raw = (input || '').trim();
  if (!raw) return '';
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

export async function runDueScheduler(): Promise<{ publishedProducts: number; publishedArticles: number }> {
  const nowIso = new Date().toISOString();
  const pRes = await execute(
    `UPDATE products
     SET status = 'published', updated_at = to_char(CURRENT_DATE, 'YYYY-MM-DD')
     WHERE status = 'draft' AND publish_at != '' AND publish_at <= $1`,
    [nowIso],
  );
  const aRes = await execute(
    `UPDATE articles
     SET status = 'published', updated_at = to_char(CURRENT_DATE, 'YYYY-MM-DD')
     WHERE status = 'draft' AND publish_at != '' AND publish_at <= $1`,
    [nowIso],
  );
  lastCheckMs = Date.now();
  return {
    publishedProducts: Number(pRes.rowCount || 0),
    publishedArticles: Number(aRes.rowCount || 0),
  };
}

export async function runDueSchedulerThrottled(intervalMs = 60_000): Promise<void> {
  if (Date.now() - lastCheckMs < intervalMs) return;
  try {
    await runDueScheduler();
  } catch {
    // Non-fatal on read requests
  }
}
