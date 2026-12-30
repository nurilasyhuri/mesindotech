import type { APIRoute } from 'astro';
import { getSettings, queryOne } from '../lib/db';
import { absUrl, xmlEscape } from '../lib/seo';

export const GET: APIRoute = async () => {
  const settings = await getSettings();
  const row = await queryOne<{ cnt: number }>("SELECT COUNT(*)::int AS cnt FROM articles WHERE status = 'published'");
  const sitemaps = [
    absUrl(settings, '/sitemap-pages.xml'),
    absUrl(settings, '/sitemap-produk-1.xml'),
  ];
  if (Number(row?.cnt || 0) > 0) {
    sitemaps.push(absUrl(settings, '/sitemap-artikel-1.xml'));
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps.map((loc) => `  <sitemap><loc>${xmlEscape(loc)}</loc></sitemap>`).join('\n')}
</sitemapindex>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300',
    },
  });
};
