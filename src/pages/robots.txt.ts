import type { APIRoute } from 'astro';
import { getSettings } from '../lib/db';
import { absUrl } from '../lib/seo';

export const GET: APIRoute = async () => {
  const settings = await getSettings();
  const body = `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /cari\nSitemap: ${absUrl(settings, '/sitemap.xml')}\n`;
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600',
    },
  });
};
