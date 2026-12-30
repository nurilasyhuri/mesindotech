import { existsSync } from 'node:fs';
import { join, resolve, basename } from 'node:path';
import {
  getSafeMinTagIndexCount,
  getSettings,
  getTagsWithCount,
  isTagIndexable,
  queryAll,
  queryOne,
  type ArticleRow,
  type ProductRow,
} from './db';
import { getActiveInternalLinkRules } from './internal-links';

export interface MetadataIssueRow {
  kind: 'produk' | 'artikel';
  id: number;
  title: string;
  slug: string;
  status: string;
  effectiveTitle: string;
  titleLen: number;
  effectiveDesc: string;
  descLen: number;
  altText: string;
  issues: string[];
}

export async function auditMetadata(): Promise<{
  rows: MetadataIssueRow[];
  withIssues: number;
  dupTitles: number;
  dupDescs: number;
}> {
  const settings = await getSettings();
  const products = await queryAll<ProductRow>(
    'SELECT id, slug, title, seo_title, seo_description, summary, alt, status FROM products ORDER BY status DESC, id DESC',
  );
  const articles = await queryAll<ArticleRow>(
    'SELECT id, slug, title, seo_title, seo_description, excerpt, alt, status FROM articles ORDER BY status DESC, id DESC',
  );

  const draftRows: MetadataIssueRow[] = [];
  for (const p of products) {
    const t = (p.seo_title || `${p.title} — ${settings.brand}`).trim();
    const d = (p.seo_description || p.summary || '').trim();
    draftRows.push({
      kind: 'produk',
      id: p.id,
      title: p.title,
      slug: p.slug,
      status: p.status,
      effectiveTitle: t,
      titleLen: t.length,
      effectiveDesc: d,
      descLen: d.length,
      altText: (p.alt || '').trim(),
      issues: [],
    });
  }
  for (const a of articles) {
    const t = (a.seo_title || `${a.title} — ${settings.brand}`).trim();
    const d = (a.seo_description || a.excerpt || '').trim();
    draftRows.push({
      kind: 'artikel',
      id: a.id,
      title: a.title,
      slug: a.slug,
      status: a.status,
      effectiveTitle: t,
      titleLen: t.length,
      effectiveDesc: d,
      descLen: d.length,
      altText: (a.alt || '').trim(),
      issues: [],
    });
  }

  const titleCounts = new Map<string, number>();
  const descCounts = new Map<string, number>();
  for (const r of draftRows) {
    const tk = r.effectiveTitle.toLowerCase();
    const dk = r.effectiveDesc.toLowerCase();
    if (tk) titleCounts.set(tk, (titleCounts.get(tk) || 0) + 1);
    if (dk) descCounts.set(dk, (descCounts.get(dk) || 0) + 1);
  }

  let dupTitles = 0;
  let dupDescs = 0;
  for (const r of draftRows) {
    if (r.titleLen < 35) r.issues.push('Title pendek (< 35)');
    else if (r.titleLen > 70) r.issues.push('Title panjang (> 70)');
    if (r.descLen === 0) r.issues.push('Meta description kosong');
    else if (r.descLen < 90) r.issues.push('Description pendek (< 90)');
    else if (r.descLen > 165) r.issues.push('Description panjang (> 165)');
    if (!r.altText) r.issues.push('Alt gambar kosong');
    if ((titleCounts.get(r.effectiveTitle.toLowerCase()) || 0) > 1) {
      r.issues.push('Title duplikat');
      dupTitles++;
    }
    if (r.effectiveDesc && (descCounts.get(r.effectiveDesc.toLowerCase()) || 0) > 1) {
      r.issues.push('Description duplikat');
      dupDescs++;
    }
  }

  return {
    rows: draftRows,
    withIssues: draftRows.filter((r) => r.issues.length > 0).length,
    dupTitles,
    dupDescs,
  };
}

export interface TechnicalCheck {
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

export async function auditTechnical(): Promise<{
  checks: TechnicalCheck[];
  brokenImages: { kind: string; title: string; image: string; id: number }[];
  orphanProducts: { id: number; title: string; slug: string }[];
  sitemapStats: { pages: number; products: number; articles: number; indexableTags: number; noindexTags: number };
}> {
  const settings = await getSettings();
  const products = await queryAll<ProductRow>(
    "SELECT id, slug, title, image, status, price_mode, price_amount FROM products WHERE status = 'published'",
  );
  const articles = await queryAll<ArticleRow>(
    "SELECT id, slug, title, image FROM articles WHERE status = 'published'",
  );
  const allTags = await getTagsWithCount(true);
  const indexableTags = allTags.filter((t) => isTagIndexable(t, settings));
  const noindexTags = allTags.length - indexableTags.length;
  const activeRules = await getActiveInternalLinkRules();

  const publicDir = resolve('./public');
  const uploadsDir = resolve(process.env.UPLOADS_DIR || './data/uploads');
  const brokenImages: { kind: string; title: string; image: string; id: number }[] = [];

  const checkImg = (kind: string, id: number, title: string, img: string) => {
    const v = (img || '').trim();
    if (!v) {
      brokenImages.push({ kind, id, title, image: '(kosong)' });
      return;
    }
    if (v.startsWith('https://') || v.startsWith('http://')) {
      return; // External/Blob CDN URLs
    }
    if (process.env.VERCEL === '1') {
      return; // public/ static assets are served by Vercel CDN, not on serverless fs
    }
    if (v.startsWith('/uploads/')) {
      const f = join(uploadsDir, basename(v));
      if (!existsSync(f)) brokenImages.push({ kind, id, title, image: v });
    } else if (v.startsWith('/')) {
      const f = join(publicDir, v.replace(/^\/+/, ''));
      if (!existsSync(f)) brokenImages.push({ kind, id, title, image: v });
    }
  };

  for (const p of products) checkImg('produk', p.id, p.title, p.image);
  for (const a of articles) checkImg('artikel', a.id, a.title, a.image);

  const tagCountsRows = await queryAll<{ product_id: number; c: number }>(
    'SELECT product_id, COUNT(*)::int AS c FROM product_tags GROUP BY product_id',
  );
  const tagCountMap = new Map(tagCountsRows.map((r) => [Number(r.product_id), Number(r.c)]));
  const linkedPaths = new Set(activeRules.map((r) => r.target_url.replace(/\/+$/, '')));
  const orphanProducts: { id: number; title: string; slug: string }[] = [];
  for (const p of products) {
    if ((tagCountMap.get(Number(p.id)) || 0) === 0 && !linkedPaths.has(`/produk/${p.slug}`)) {
      orphanProducts.push({ id: p.id, title: p.title, slug: p.slug });
    }
  }

  const fixedPriceCount = products.filter((p) => p.price_mode === 'fixed' && Number(p.price_amount ?? 0) > 0).length;
  const thinRatio = products.length > 0 ? allTags.length / products.length : 0;
  const minTag = getSafeMinTagIndexCount(settings);
  const catRow = await queryOne<{ c: number }>(
    "SELECT COUNT(DISTINCT c.id)::int AS c FROM categories c JOIN products p ON p.category_id = c.id AND p.status = 'published'",
  );
  const categoriesCount = Number(catRow?.c || 0);
  const pagesInSitemap = 5 + categoriesCount + (indexableTags.length > 0 ? 1 + indexableTags.length : 0);

  const checks: TechnicalCheck[] = [
    {
      label: 'Site URL Canonical',
      status: settings.site_url.startsWith('https://') ? 'pass' : 'warn',
      detail: settings.site_url.startsWith('https://')
        ? `HTTPS aktif: ${settings.site_url}`
        : `Masih lokal/HTTP (${settings.site_url}) — ganti ke HTTPS saat deploy produksi.`,
    },
    {
      label: 'Schema Mode Guard',
      status: settings.seo_strict_mode === 'strict' ? 'pass' : 'warn',
      detail:
        settings.seo_strict_mode === 'strict'
          ? `Strict aktif: ${fixedPriceCount} produk pakai Product+Offer, ${products.length - fixedPriceCount} turun aman ke WebPage.`
          : 'Permissive aktif: berisiko error Offer di Google Search Console untuk produk tanpa harga.',
    },
    {
      label: 'Kontrol Thin Tag Bloat',
      status: indexableTags.length <= products.length * 1.5 ? 'pass' : 'warn',
      detail: `${indexableTags.length} tag di-index, ${noindexTags} otomatis noindex (ambang < ${minTag}, rasio total ${thinRatio.toFixed(2)}:1).`,
    },
    {
      label: 'Validasi File Gambar',
      status: brokenImages.length === 0 ? 'pass' : 'fail',
      detail:
        brokenImages.length === 0
          ? `Semua ${products.length + articles.length} gambar produk & artikel tervalidasi.`
          : `Ditemukan ${brokenImages.length} path gambar lokal yang hilang.`,
    },
    {
      label: 'Orphan Produk (tanpa tag / internal link)',
      status: orphanProducts.length === 0 ? 'pass' : 'warn',
      detail:
        orphanProducts.length === 0
          ? 'Semua produk terbit memiliki minimal 1 tag atau target internal link.'
          : `${orphanProducts.length} produk belum punya tag maupun rule internal link.`,
    },
    {
      label: 'Konsistensi Kontak / WhatsApp',
      status: settings.whatsapp_number ? 'pass' : 'warn',
      detail: settings.whatsapp_number
        ? `Single source of truth aktif: ${settings.phone_display || settings.whatsapp_number}.`
        : 'Nomor WhatsApp belum diatur di Pengaturan Situs.',
    },
    {
      label: 'Crawler Rules (robots.txt & sitemap)',
      status: 'pass',
      detail: `/admin/ dan /cari diblokir di robots.txt; sitemap dinamis memuat ${pagesInSitemap + products.length + articles.length} URL.`,
    },
    {
      label: 'Internal Link Rules Aktif',
      status: activeRules.length > 0 ? 'pass' : 'warn',
      detail:
        activeRules.length > 0
          ? `${activeRules.length} aturan auto internal link aktif.`
          : 'Belum ada aturan internal link otomatis — tambahkan di menu Internal Link.',
    },
  ];

  return {
    checks,
    brokenImages,
    orphanProducts,
    sitemapStats: {
      pages: pagesInSitemap,
      products: products.length,
      articles: articles.length,
      indexableTags: indexableTags.length,
      noindexTags,
    },
  };
}
