import { getDb, slugifyText } from './db';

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

export function validateArticleImport(items: ImportArticleItem[]): ParsedArticleRow[] {
  const db = getDb();
  const catMap = new Map<string, number>();
  for (const c of db.prepare('SELECT id, slug FROM categories').all() as { id: number; slug: string }[]) {
    catMap.set(c.slug, c.id);
  }
  const existingStmt = db.prepare('SELECT id FROM articles WHERE slug = ?');

  return items.slice(0, 200).map((raw, idx) => {
    const title = String(raw?.title || '').trim();
    if (title.length < 3) return { index: idx + 1, ok: false, error: 'Judul minimal 3 karakter.' };
    const slug = slugifyText(raw.slug || title);
    if (!slug) return { index: idx + 1, ok: false, error: 'Slug tidak valid.' };
    const catSlug = String(raw.category_slug || '').trim();
    const catId = catSlug ? (catMap.get(catSlug) ?? null) : null;
    if (catSlug && catId === null) return { index: idx + 1, ok: false, error: `Kategori "${catSlug}" tidak ditemukan.` };
    const exists = Boolean(existingStmt.get(slug));
    return {
      index: idx + 1,
      ok: true,
      exists,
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

export function commitArticleImport(
  rows: ParsedArticleRow[],
  duplicateMode: 'skip' | 'update',
): { inserted: number; updated: number; skipped: number; failed: number } {
  const db = getDb();
  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  let failed = 0;
  const findStmt = db.prepare('SELECT id FROM articles WHERE slug = ?');
  const insStmt = db.prepare(
    `INSERT INTO articles (slug, title, excerpt, category_id, image, alt, read_time, sections_json, seo_title, seo_description, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, date('now'), date('now'))`,
  );
  const updStmt = db.prepare(
    `UPDATE articles SET title = ?, excerpt = ?, category_id = ?, image = ?, alt = ?, read_time = ?, sections_json = ?, seo_title = ?, seo_description = ?, status = ?, updated_at = date('now') WHERE id = ?`,
  );

  db.exec('BEGIN TRANSACTION');
  try {
    for (const r of rows) {
      if (!r.ok || !r.data) {
        failed++;
        continue;
      }
      const d = r.data;
      const existing = findStmt.get(d.slug) as { id: number } | undefined;
      if (existing) {
        if (duplicateMode === 'skip') {
          skipped++;
          continue;
        }
        updStmt.run(d.title, d.excerpt, d.category_id, d.image, d.alt, d.read_time, JSON.stringify(d.sections), d.seo_title, d.seo_description, d.status, existing.id);
        updated++;
      } else {
        insStmt.run(d.slug, d.title, d.excerpt, d.category_id, d.image, d.alt, d.read_time, JSON.stringify(d.sections), d.seo_title, d.seo_description, d.status);
        inserted++;
      }
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return { inserted, updated, skipped, failed };
}
