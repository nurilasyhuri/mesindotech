import type { APIRoute } from 'astro';
import { getCategoriesWithCount, getSettings, getTagsWithCount, isTagIndexable } from '../lib/db';
import { absUrl, xmlEscape } from '../lib/seo';

export const GET: APIRoute = async () => {
  const settings = await getSettings();
  const categories = (await getCategoriesWithCount(true)).filter((c) => Number(c.product_count ?? 0) > 0);
  const indexableTags = (await getTagsWithCount(true)).filter((t) => isTagIndexable(t, settings));

  const urls = [
    '/',
    '/produk',
    '/tentang',
    '/kontak',
    '/kategori',
    ...categories.map((c) => `/kategori/${c.slug}`),
    ...(indexableTags.length > 0 ? ['/tag', ...indexableTags.map((t) => `/tag/${t.slug}`)] : []),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${xmlEscape(absUrl(settings, u))}</loc></url>`).join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300',
    },
  });
};
