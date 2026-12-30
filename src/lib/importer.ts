import { queryAll, slugifyText, syncProductTags, withTransaction, type FaqItem, type SpecItem } from './db';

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

  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return { items: [], error: 'CSV minimal berisi 1 baris header dan 1 baris data.' };
  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().trim());
  const items: ImportProductItem[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const rec: Record<string, string> = {};
    headers.forEach((h, idx) => (rec[h] = cols[idx] ?? ''));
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

export async function validateImportItems(items: ImportProductItem[]): Promise<ParsedImportRow[]> {
  const catRows = await queryAll<{ id: number; slug: string }>('SELECT id, slug FROM categories');
  const catMap = new Map(catRows.map((c) => [c.slug, Number(c.id)]));
  const existingRows = await queryAll<{ slug: string }>('SELECT slug FROM products');
  const existingSet = new Set(existingRows.map((r) => r.slug));

  return items.slice(0, 200).map((raw, idx) => {
    const title = String(raw?.title || '').trim();
    if (title.length < 3) return { index: idx + 1, ok: false, error: 'Judul minimal 3 karakter.' };
    const slug = slugifyText(raw.slug || title);
    if (!slug) return { index: idx + 1, ok: false, error: 'Slug tidak valid.' };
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
    const location = String(raw.location || 'Layanan Industri Nasional').trim();
    const regionKey = slugifyText(raw.region_key || location.split(',')[0] || 'nasional') || 'nasional';

    return {
      index: idx + 1,
      ok: true,
      exists: existingSet.has(slug),
      data: {
        slug,
        title,
        category_slug: categorySlug,
        category_id: categoryId,
        location,
        region_key: regionKey,
        unit: String(raw.unit || 'Unit').trim(),
        min_order: String(raw.min_order || 'Sesuai proyek').trim(),
        availability: String(raw.availability || 'Konfirmasi via RFQ').trim(),
        price_mode: priceMode,
        price_amount: priceAmount,
        price_label: String(raw.price_label || 'Minta Penawaran').trim(),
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

export async function commitImportRows(
  rows: ParsedImportRow[],
  duplicateMode: 'skip' | 'update',
): Promise<{ inserted: number; updated: number; skipped: number; failed: number }> {
  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  let failed = 0;
  const tagSyncQueue: { id: number; tags: string[] }[] = [];

  await withTransaction(async (tx) => {
    for (const r of rows) {
      if (!r.ok || !r.data) {
        failed++;
        continue;
      }
      const d = r.data;
      const existing = await tx.queryOne<{ id: number }>('SELECT id FROM products WHERE slug = $1', [d.slug]);
      if (existing) {
        if (duplicateMode === 'skip') {
          skipped++;
          continue;
        }
        await tx.execute(
          `UPDATE products SET
             title = $1, category_id = $2, location = $3, region_key = $4, unit = $5, min_order = $6, availability = $7,
             price_mode = $8, price_amount = $9, price_label = $10, image = $11, image_fit = $12, alt = $13, summary = $14, body_intro = $15,
             specs_json = $16, checklist_json = $17, faq_json = $18, wa_message = $19, seo_title = $20, seo_description = $21, status = $22,
             updated_at = to_char(CURRENT_DATE, 'YYYY-MM-DD')
           WHERE id = $23`,
          [
            d.title, d.category_id, d.location, d.region_key, d.unit, d.min_order, d.availability,
            d.price_mode, d.price_amount, d.price_label, d.image, d.image_fit, d.alt, d.summary, d.body_intro,
            JSON.stringify(d.specs), JSON.stringify(d.checklist), JSON.stringify(d.faq),
            d.wa_message, d.seo_title, d.seo_description, d.status, existing.id,
          ],
        );
        if (d.tags.length > 0) tagSyncQueue.push({ id: Number(existing.id), tags: d.tags });
        updated++;
      } else {
        const created = await tx.queryOne<{ id: number }>(
          `INSERT INTO products (
             slug, title, category_id, location, region_key, unit, min_order, availability,
             price_mode, price_amount, price_label, image, image_fit, alt, summary, body_intro,
             specs_json, checklist_json, faq_json, wa_message, seo_title, seo_description, status,
             created_at, updated_at
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,to_char(CURRENT_DATE,'YYYY-MM-DD'),to_char(CURRENT_DATE,'YYYY-MM-DD'))
           RETURNING id`,
          [
            d.slug, d.title, d.category_id, d.location, d.region_key, d.unit, d.min_order, d.availability,
            d.price_mode, d.price_amount, d.price_label, d.image, d.image_fit, d.alt, d.summary, d.body_intro,
            JSON.stringify(d.specs), JSON.stringify(d.checklist), JSON.stringify(d.faq),
            d.wa_message, d.seo_title, d.seo_description, d.status,
          ],
        );
        if (created && d.tags.length > 0) tagSyncQueue.push({ id: Number(created.id), tags: d.tags });
        inserted++;
      }
    }
  });

  for (const item of tagSyncQueue) {
    await syncProductTags(item.id, item.tags);
  }
  return { inserted, updated, skipped, failed };
}
