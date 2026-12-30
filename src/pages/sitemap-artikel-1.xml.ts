import type { APIRoute } from 'astro';
import { getDb, getSettings } from '../lib/db';
import { absUrl, xmlEscape } from '../lib/seo';

export const GET: APIRoute = () => {
  const settings = getSettings();
  const db = getDb();
  const rows = db
    .prepare("SELECT slug, updated_at FROM articles WHERE status = 'published' ORDER BY updated_at DESC, id DESC")
    .all() as { slug: string; updated_at: string }[];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows
  .map(
    (r) =>
      `  <url><loc>${xmlEscape(absUrl(settings, `/artikel/${r.slug}`))}</loc><lastmod>${xmlEscape(r.updated_at.slice(0, 10))}</lastmod></url>`,
  )
  .join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300',
    },
  });
};
