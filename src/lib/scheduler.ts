import { AUTO_ARTICLE_TOPICS } from './auto-article-topics';
import { execute, queryAll, queryOne } from './db';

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

export async function getAutoArticleQueueStatus(): Promise<{
  total: number;
  published: number;
  remaining: number;
  nextTopics: { slug: string; title: string; category_slug: string }[];
}> {
  const existingRows = await queryAll<{ slug: string }>('SELECT slug FROM articles');
  const existing = new Set(existingRows.map((r) => r.slug));
  const pending = AUTO_ARTICLE_TOPICS.filter((t) => !existing.has(t.slug));
  return {
    total: AUTO_ARTICLE_TOPICS.length,
    published: AUTO_ARTICLE_TOPICS.length - pending.length,
    remaining: pending.length,
    nextTopics: pending.slice(0, 5).map((t) => ({ slug: t.slug, title: t.title, category_slug: t.category_slug })),
  };
}

export async function publishNextAutoArticle(): Promise<{
  published: boolean;
  slug?: string;
  title?: string;
  remaining: number;
}> {
  const existingRows = await queryAll<{ slug: string }>('SELECT slug FROM articles');
  const existing = new Set(existingRows.map((r) => r.slug));
  const next = AUTO_ARTICLE_TOPICS.find((t) => !existing.has(t.slug));
  if (!next) {
    return { published: false, remaining: 0 };
  }
  const cat = await queryOne<{ id: number }>('SELECT id FROM categories WHERE slug = $1', [next.category_slug]);
  await execute(
    `INSERT INTO articles (
       slug, title, excerpt, category_id, image, alt, read_time, sections_json,
       seo_title, seo_description, status, publish_at, review_note, created_at, updated_at
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'published','','',to_char(CURRENT_DATE,'YYYY-MM-DD'),to_char(CURRENT_DATE,'YYYY-MM-DD'))
     ON CONFLICT (slug) DO NOTHING`,
    [
      next.slug,
      next.title,
      next.excerpt,
      cat ? Number(cat.id) : null,
      next.image,
      next.alt,
      next.read_time,
      JSON.stringify(next.sections),
      next.seo_title,
      next.seo_description,
    ],
  );
  const remaining = AUTO_ARTICLE_TOPICS.filter((t) => t.slug !== next.slug && !existing.has(t.slug)).length;
  return { published: true, slug: next.slug, title: next.title, remaining };
}
