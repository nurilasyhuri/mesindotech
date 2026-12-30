import { getDb, slugifyText, syncProductTags, type FaqItem, type SpecItem } from './db';

export interface ImportProductItem {
  title: string;
  slug?: string;
  category_slug?: string;
  location?: string;
  region_key?: string;
  unit?: string;
  min_order?: string;
  availability?: string;
  price_mode?: 'consult' | 'fixed';
  price_amount?: number | null;
  price_label?: string;
  image?: string;
  image_fit?: 'cover' | 'contain';
  alt?: string;
  summary?: string;
  body_intro?: string;
  specs?: SpecItem[];
  checklist?: string[];
  faq?: FaqItem[];
  tags?: string[];
  wa_message?: string;
  seo_title?: string;
  seo_description?: string;
  status?: 'draft' | 'published';
}

export interface ParsedImportRow {
  index: number;
  ok: boolean;
  error?: string;
  exists?: boolean;
  data?: {
    slug: string;
    title: string;
    category_slug: string;
    category_id: number | null;
    location: string;
    region_key: string;
    unit: string;
    min_order: string;
    availability: string;
    price_mode: 'consult' | 'fixed';
    price_amount: number | null;
    price_label: string;
    image: string;
    image_fit: 'cover' | 'contain';
    alt: string;
    summary: string;
    body_intro: string;
    specs: SpecItem[];
    checklist: string[];
    faq: FaqItem[];
    tags: string[];
    wa_message: string;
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
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

export function parseImportPayload(rawText: string, format: 'json' | 'csv'): { items: ImportProductItem[]; error?: string } {
  const trimmed = rawText.trim();
  if (!trimmed) return { items: [], error: 'Data import kosong.' };

  if (format === 'json') {
    try {
      const parsed = JSON.parse(trimmed);
      if (!Array.isArray(parsed)) return { items: [], error: 'JSON harus berupa array objek: [ { "title": "..." }, ... ].' };
      return { items: parsed as ImportProductItem[] };
    } catch (e) {
      return { items: [], error: `JSON tidak valid: ${e instanceof Error ? e.message : 'parse error'}` };
    }
  }

  // CSV format: header row required
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return { items: [], error: 'CSV minimal berisi 1 baris header dan 1 baris data.' };
  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().trim());
  const items: ImportProductItem[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const rec: Record<string, string> = {};
    headers.forEach((h, idx) => {
      rec[h] = cols[idx] ?? '';
    });
    const priceNum = rec.price_amount ? Number(rec.price_amount) : null;
    items.push({
      title: rec.title || '',
      slug: rec.slug || undefined,
      category_slug: rec.category_slug || undefined,
      location: rec.location || undefined,
      region_key: rec.region_key || undefined,
      unit: rec.unit || undefined,
      min_order: rec.min_order || undefined,
      availability: rec.availability || undefined,
      price_mode: rec.price_mode === 'fixed' ? 'fixed' : 'consult',
      price_amount: Number.isFinite(priceNum) && (priceNum as number) > 0 ? Math.round(priceNum as number) : null,
      price_label: rec.price_label || undefined,
      image: rec.image || undefined,
      image_fit: rec.image_fit === 'contain' ? 'contain' : 'cover',
      alt: rec.alt || undefined,
      summary: rec.summary || undefined,
      body_intro: rec.body_intro || undefined,
      tags: rec.tags ? rec.tags.split('|').map((s) => s.trim()).filter(Boolean) : [],
      seo_title: rec.seo_title || undefined,
      seo_description: rec.seo_description || undefined,
      status: rec.status === 'published' ? 'published' : 'draft',
    });
  }
  return { items };
}

export function validateImportItems(items: ImportProductItem[]): ParsedImportRow[] {
  const db = getDb();
  const catMap = new Map<string, number>();
  for (const c of db.prepare('SELECT id, slug FROM categories').all() as { id: number; slug: string }[]) {
    catMap.set(c.slug, c.id);
  }
  const existingStmt = db.prepare('SELECT id FROM products WHERE slug = ?');

  return items.slice(0, 200).map((raw, idx) => {
    const title = String(raw?.title || '').trim();
    if (title.length < 3) {
      return { index: idx + 1, ok: false, error: 'Judul minimal 3 karakter.' };
    }
    const slug = slugifyText(raw.slug || title);
    if (!slug) {
      return { index: idx + 1, ok: false, error: 'Slug tidak valid.' };
    }
    const categorySlug = String(raw.category_slug || '').trim();
    const categoryId = categorySlug ? (catMap.get(categorySlug) ?? null) : null;
    if (categorySlug && categoryId === null) {
      return { index: idx + 1, ok: false, error: `Kategori "${categorySlug}" tidak ditemukan.` };
    }
    const priceAmount =
      typeof raw.price_amount === 'number' && Number.isFinite(raw.price_amount) && raw.price_amount > 0
        ? Math.round(raw.price_amount)
        : null;
    const priceMode: 'consult' | 'fixed' = raw.price_mode === 'fixed' && priceAmount ? 'fixed' : 'consult';
    const location = String(raw.location || 'Malang & Jawa Timur').trim();
    const regionKey = slugifyText(raw.region_key || location.split(',')[0] || 'malang') || 'malang';
    const exists = Boolean(existingStmt.get(slug));

    return {
      index: idx + 1,
      ok: true,
      exists,
      data: {
        slug,
        title,
        category_slug: categorySlug,
        category_id: categoryId,
        location,
        region_key: regionKey,
        unit: String(raw.unit || 'Unit').trim(),
        min_order: String(raw.min_order || 'Sesuai proyek').trim(),
        availability: String(raw.availability || 'Konfirmasi stok').trim(),
        price_mode: priceMode,
        price_amount: priceAmount,
        price_label: String(raw.price_label || 'Hubungi untuk harga').trim(),
        image: String(raw.image || '/images/hero-industrial.webp').trim(),
        image_fit: raw.image_fit === 'contain' ? 'contain' : 'cover',
        alt: String(raw.alt || title).trim(),
        summary: String(raw.summary || '').trim(),
        body_intro: String(raw.body_intro || raw.summary || '').trim(),
        specs: Array.isArray(raw.specs)
          ? raw.specs.filter((s) => s && typeof s.label === 'string' && typeof s.value === 'string')
          : [],
        checklist: Array.isArray(raw.checklist) ? raw.checklist.map((x) => String(x).trim()).filter(Boolean) : [],
        faq: Array.isArray(raw.faq)
          ? raw.faq.filter((f) => f && typeof f.q === 'string' && typeof f.a === 'string')
          : [],
        tags: Array.isArray(raw.tags) ? raw.tags.map((t) => String(t).trim()).filter(Boolean) : [],
        wa_message: String(raw.wa_message || '').trim(),
        seo_title: String(raw.seo_title || '').trim(),
        seo_description: String(raw.seo_description || '').trim(),
        status: raw.status === 'published' ? 'published' : 'draft',
      },
    };
  });
}

export function commitImportRows(
  rows: ParsedImportRow[],
  duplicateMode: 'skip' | 'update',
): { inserted: number; updated: number; skipped: number; failed: number } {
  const db = getDb();
  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  let failed = 0;

  const findStmt = db.prepare('SELECT id FROM products WHERE slug = ?');
  const insertStmt = db.prepare(
    `INSERT INTO products (
       slug, title, category_id, location, region_key, unit, min_order, availability,
       price_mode, price_amount, price_label, image, image_fit, alt, summary, body_intro,
       specs_json, checklist_json, faq_json, wa_message, seo_title, seo_description, status,
       created_at, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, date('now'), date('now'))`,
  );
  const updateStmt = db.prepare(
    `UPDATE products SET
       title = ?, category_id = ?, location = ?, region_key = ?, unit = ?, min_order = ?, availability = ?,
       price_mode = ?, price_amount = ?, price_label = ?, image = ?, image_fit = ?, alt = ?, summary = ?, body_intro = ?,
       specs_json = ?, checklist_json = ?, faq_json = ?, wa_message = ?, seo_title = ?, seo_description = ?, status = ?,
       updated_at = date('now')
     WHERE id = ?`,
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
        updateStmt.run(
          d.title,
          d.category_id,
          d.location,
          d.region_key,
          d.unit,
          d.min_order,
          d.availability,
          d.price_mode,
          d.price_amount,
          d.price_label,
          d.image,
          d.image_fit,
          d.alt,
          d.summary,
          d.body_intro,
          JSON.stringify(d.specs),
          JSON.stringify(d.checklist),
          JSON.stringify(d.faq),
          d.wa_message,
          d.seo_title,
          d.seo_description,
          d.status,
          existing.id,
        );
        if (d.tags.length > 0) syncProductTags(existing.id, d.tags);
        updated++;
      } else {
        const info = insertStmt.run(
          d.slug,
          d.title,
          d.category_id,
          d.location,
          d.region_key,
          d.unit,
          d.min_order,
          d.availability,
          d.price_mode,
          d.price_amount,
          d.price_label,
          d.image,
          d.image_fit,
          d.alt,
          d.summary,
          d.body_intro,
          JSON.stringify(d.specs),
          JSON.stringify(d.checklist),
          JSON.stringify(d.faq),
          d.wa_message,
          d.seo_title,
          d.seo_description,
          d.status,
        );
        const newId = Number(info.lastInsertRowid);
        if (d.tags.length > 0) syncProductTags(newId, d.tags);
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
