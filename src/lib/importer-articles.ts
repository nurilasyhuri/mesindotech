import { queryAll, slugifyText, withTransaction } from './db';

export interface ImportArticleItem {
  title: string;
  slug?: string;
  category_slug?: string;
  excerpt?: string;
  image?: string;
  alt?: string;
  read_time?: string;
  sections?: { heading: string; paragraphs?: string[]; bullets?: string[] }[];
  seo_title?: string;
  seo_description?: string;
  status?: 'draft' | 'published';
}

export interface ParsedArticleRow {
  index: number;
  ok: boolean;
  error?: string;
  exists?: boolean;
  data?: {
    slug: string;
    title: string;
    category_slug: string;
    category_id: number | null;
    excerpt: string;
    image: string;
    alt: string;
    read_time: string;
    sections: { heading: string; paragraphs?: string[]; bullets?: string[] }[];
    seo_title: string;
    seo_description: string;
    status: 'draft' | 'published';
  };
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') inQuotes = false;
      else cur += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ',') {
      out.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

export function parseArticleImport(rawText: string, format: 'json' | 'csv'): { items: ImportArticleItem[]; error?: string } {
  const trimmed = rawText.trim();
  if (!trimmed) return { items: [], error: 'Data import artikel kosong.' };

  if (format === 'json') {
    try {
      const parsed = JSON.parse(trimmed);
      if (!Array.isArray(parsed)) return { items: [], error: 'JSON harus berupa array objek artikel.' };
      return { items: parsed as ImportArticleItem[] };
    } catch (e) {
      return { items: [], error: `JSON tidak valid: ${e instanceof Error ? e.message : 'parse error'}` };
    }
  }

  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return { items: [], error: 'CSV minimal berisi 1 header dan 1 baris data.' };
  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().trim());
  const items: ImportArticleItem[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const rec: Record<string, string> = {};
    headers.forEach((h, idx) => (rec[h] = cols[idx] ?? ''));
    const bodyText = rec.body || rec.excerpt || '';
    items.push({
      title: rec.title || '',
      slug: rec.slug || undefined,
      category_slug: rec.category_slug || undefined,
      excerpt: rec.excerpt || undefined,
      image: rec.image || undefined,
      alt: rec.alt || undefined,
      read_time: rec.read_time || '3 menit baca',
      sections: bodyText ? [{ heading: rec.heading || 'Ringkasan Utama', paragraphs: [bodyText] }] : [],
      seo_title: rec.seo_title || undefined,
      seo_description: rec.seo_description || undefined,
      status: rec.status === 'published' ? 'published' : 'draft',
    });
  }
  return { items };
}

export async function validateArticleImport(items: ImportArticleItem[]): Promise<ParsedArticleRow[]> {
  const catRows = await queryAll<{ id: number; slug: string }>('SELECT id, slug FROM categories');
  const catMap = new Map(catRows.map((c) => [c.slug, Number(c.id)]));
  const existingRows = await queryAll<{ slug: string }>('SELECT slug FROM articles');
  const existingSet = new Set(existingRows.map((r) => r.slug));

  return items.slice(0, 200).map((raw, idx) => {
    const title = String(raw?.title || '').trim();
    if (title.length < 3) return { index: idx + 1, ok: false, error: 'Judul minimal 3 karakter.' };
    const slug = slugifyText(raw.slug || title);
    if (!slug) return { index: idx + 1, ok: false, error: 'Slug tidak valid.' };
    const catSlug = String(raw.category_slug || '').trim();
    const catId = catSlug ? (catMap.get(catSlug) ?? null) : null;
    if (catSlug && catId === null) return { index: idx + 1, ok: false, error: `Kategori "${catSlug}" tidak ditemukan.` };
    return {
      index: idx + 1,
      ok: true,
      exists: existingSet.has(slug),
      data: {
        slug,
        title,
        category_slug: catSlug,
        category_id: catId,
        excerpt: String(raw.excerpt || '').trim(),
        image: String(raw.image || '/images/hero-industrial.webp').trim(),
        alt: String(raw.alt || title).trim(),
        read_time: String(raw.read_time || '3 menit baca').trim(),
        sections: Array.isArray(raw.sections) ? raw.sections : [],
        seo_title: String(raw.seo_title || '').trim(),
        seo_description: String(raw.seo_description || '').trim(),
        status: raw.status === 'published' ? 'published' : 'draft',
      },
    };
  });
}

export async function commitArticleImport(
  rows: ParsedArticleRow[],
  duplicateMode: 'skip' | 'update',
): Promise<{ inserted: number; updated: number; skipped: number; failed: number }> {
  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  let failed = 0;

  await withTransaction(async (tx) => {
    for (const r of rows) {
      if (!r.ok || !r.data) {
        failed++;
        continue;
      }
      const d = r.data;
      const existing = await tx.queryOne<{ id: number }>('SELECT id FROM articles WHERE slug = $1', [d.slug]);
      if (existing) {
        if (duplicateMode === 'skip') {
          skipped++;
          continue;
        }
        await tx.execute(
          `UPDATE articles SET
             title = $1, excerpt = $2, category_id = $3, image = $4, alt = $5, read_time = $6,
             sections_json = $7, seo_title = $8, seo_description = $9, status = $10,
             updated_at = to_char(CURRENT_DATE, 'YYYY-MM-DD')
           WHERE id = $11`,
          [d.title, d.excerpt, d.category_id, d.image, d.alt, d.read_time, JSON.stringify(d.sections), d.seo_title, d.seo_description, d.status, existing.id],
        );
        updated++;
      } else {
        await tx.execute(
          `INSERT INTO articles (
             slug, title, excerpt, category_id, image, alt, read_time, sections_json,
             seo_title, seo_description, status, created_at, updated_at
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,to_char(CURRENT_DATE,'YYYY-MM-DD'),to_char(CURRENT_DATE,'YYYY-MM-DD'))`,
          [d.slug, d.title, d.excerpt, d.category_id, d.image, d.alt, d.read_time, JSON.stringify(d.sections), d.seo_title, d.seo_description, d.status],
        );
        inserted++;
      }
    }
  });
  return { inserted, updated, skipped, failed };
}
