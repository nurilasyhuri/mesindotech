import { parseJsonArray, type ArticleRow, type FaqItem, type ProductRow, type SiteSettings, type SpecItem } from './db';
import { stripHtmlToText } from './rich-text';

export interface ScoreCheck {
  pillar: 'SEO' | 'AEO' | 'GEO' | 'Readability' | 'Teknis';
  label: string;
  passed: boolean;
  points: number;
  maxPoints: number;
  hint: string;
}

export interface ConflictItem {
  kind: 'produk' | 'artikel';
  id: number;
  title: string;
  slug: string;
  reason: string;
  overlap: number;
}

export interface ContentAuditResult {
  kind: 'produk' | 'artikel';
  id: number;
  title: string;
  slug: string;
  wordCount: number;
  metaLen: number;
  focusKeyword: string;
  seo: number;
  aeo: number;
  geo: number;
  readability: number;
  teknis: number;
  gabungan: number;
  passed90: boolean;
  checks: ScoreCheck[];
  promptText: string;
  conflicts: ConflictItem[];
}

export interface CatalogIndexItem {
  kind: 'produk' | 'artikel';
  id: number;
  title: string;
  slug: string;
  effectiveTitle: string;
  effectiveDesc: string;
  tokens: Set<string>;
}

const STOPWORDS = new Set([
  'dan', 'yang', 'di', 'ke', 'dari', 'untuk', 'dengan', 'atau', 'pada', 'dalam', 'sebagai',
  'adalah', 'ini', 'itu', 'tidak', 'bisa', 'akan', 'juga', 'serta', 'lebih', 'agar', 'saat',
  'tanpa', 'cara', 'tips', 'panduan', 'daftar', 'mesin', 'motor', 'listrik', 'industri',
  'jasa', 'layanan', 'mesindotech',
]);

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function avgSentenceWords(text: string): number {
  const sentences = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => countWords(s) >= 2);
  if (sentences.length === 0) return countWords(text);
  const total = sentences.reduce((acc, s) => acc + countWords(s), 0);
  return total / sentences.length;
}

export function extractTokens(text: string): Set<string> {
  const cleaned = text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]+/g, ' ');
  return new Set(cleaned.split(/\s+/).filter((t) => t.length >= 3 && !STOPWORDS.has(t)));
}

export function deriveFocusKeyword(title: string, seoTitle?: string): string {
  const base = (seoTitle || title || '').split(/[|—–:]/)[0].trim();
  const words = base
    .toLowerCase()
    .replace(/[^a-z0-9\s-]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  return words.slice(0, 5).join(' ');
}

function buildScoreMap(checks: ScoreCheck[], pillar: ScoreCheck['pillar']): number {
  const group = checks.filter((c) => c.pillar === pillar);
  const max = group.reduce((s, c) => s + c.maxPoints, 0);
  const got = group.reduce((s, c) => s + c.points, 0);
  return max > 0 ? Math.round((got / max) * 100) : 0;
}

function hasTechnicalMetrics(text: string): boolean {
  return /\b\d+(?:[.,]\d+)?\s*(kw|hp|rpm|v|volt|a|ampere|mm|cm|m|kg|bar|°c|c|hz|jam|hari|menit|%|megaohm|mohm|phase|pole|db)\b/i.test(
    text,
  );
}

export function buildCatalogIndex(
  products: ProductRow[],
  articles: ArticleRow[],
  brand: string,
): CatalogIndexItem[] {
  const out: CatalogIndexItem[] = [];
  for (const p of products) {
    const et = (p.seo_title || `${p.title} — ${brand}`).trim();
    const ed = (p.seo_description || p.summary || '').trim();
    out.push({
      kind: 'produk',
      id: Number(p.id),
      title: p.title,
      slug: p.slug,
      effectiveTitle: et.toLowerCase(),
      effectiveDesc: ed.toLowerCase(),
      tokens: extractTokens(`${p.title} ${deriveFocusKeyword(p.title, p.seo_title)}`),
    });
  }
  for (const a of articles) {
    const et = (a.seo_title || `${a.title} — ${brand}`).trim();
    const ed = (a.seo_description || a.excerpt || '').trim();
    out.push({
      kind: 'artikel',
      id: Number(a.id),
      title: a.title,
      slug: a.slug,
      effectiveTitle: et.toLowerCase(),
      effectiveDesc: ed.toLowerCase(),
      tokens: extractTokens(`${a.title} ${deriveFocusKeyword(a.title, a.seo_title)}`),
    });
  }
  return out;
}

function findConflicts(
  current: CatalogIndexItem,
  catalogIndex: CatalogIndexItem[],
): ConflictItem[] {
  const conflicts: ConflictItem[] = [];
  for (const other of catalogIndex) {
    if (other.kind === current.kind && other.id === current.id) continue;
    if (current.effectiveTitle && other.effectiveTitle === current.effectiveTitle) {
      conflicts.push({ kind: other.kind, id: other.id, title: other.title, slug: other.slug, reason: 'Title SEO sama persis', overlap: 100 });
      continue;
    }
    if (current.effectiveDesc && current.effectiveDesc.length > 30 && other.effectiveDesc === current.effectiveDesc) {
      conflicts.push({ kind: other.kind, id: other.id, title: other.title, slug: other.slug, reason: 'Meta description sama persis', overlap: 100 });
      continue;
    }
    if (current.tokens.size >= 2 && other.tokens.size >= 2) {
      let inter = 0;
      for (const tok of current.tokens) {
        if (other.tokens.has(tok)) inter++;
      }
      const union = current.tokens.size + other.tokens.size - inter;
      const jaccard = union > 0 ? Math.round((inter / union) * 100) : 0;
      if (jaccard >= 55) {
        conflicts.push({ kind: other.kind, id: other.id, title: other.title, slug: other.slug, reason: 'Topik / keyword mirip', overlap: jaccard });
      }
    }
  }
  return conflicts.sort((a, b) => b.overlap - a.overlap).slice(0, 8);
}

function buildImprovementPrompt(res: Omit<ContentAuditResult, 'promptText'>): string {
  const fails = res.checks.filter((c) => !c.passed).map((c) => `- [${c.pillar}] ${c.label}: ${c.hint}`);
  if (fails.length === 0) {
    return `Tinjau ulang halaman ${res.kind} "${res.title}" (fokus: ${res.focusKeyword}) agar tetap natural, faktual, dan siap konversi. Semua skor saat ini sudah lulus >=90 (SEO ${res.seo}%, AEO ${res.aeo}%, GEO ${res.geo}%, Readability ${res.readability}%, Teknis ${res.teknis}%).`;
  }
  return [
    `Optimalkan konten ${res.kind} berikut agar skor SEO, AEO, GEO, Readability, dan Teknis >= 90%.`,
    `Judul saat ini: ${res.title}`,
    `Slug: ${res.slug}`,
    `Keyword fokus: ${res.focusKeyword}`,
    `Skor saat ini: SEO ${res.seo}% | AEO ${res.aeo}% | GEO ${res.geo}% | Readability ${res.readability}% | Teknis ${res.teknis}% | Gabungan ${res.gabungan}%`,
    `Panjang deskripsi: ${res.wordCount} kata | Meta description: ${res.metaLen} karakter`,
    '',
    'Poin yang belum lulus:',
    ...fails,
    '',
    'Aturan wajib: tulis dalam Bahasa Indonesia natural untuk B2B industri, jangan mengarang angka harga/sertifikasi palsu, jangan menyalin kalimat dari website lain.',
  ].join('\n');
}

export function scoreProduct(
  p: ProductRow,
  settings: SiteSettings,
  catalogIndex: CatalogIndexItem[] = [],
): ContentAuditResult {
  const specs = parseJsonArray<SpecItem>(p.specs_json);
  const checklist = parseJsonArray<string>(p.checklist_json);
  const faq = parseJsonArray<FaqItem>(p.faq_json);

  const effectiveTitle = (p.seo_title || `${p.title} — ${settings.brand}`).trim();
  const effectiveDesc = (p.seo_description || p.summary || '').trim();
  const focusKeyword = deriveFocusKeyword(p.title, p.seo_title);
  const focusTokens = [...extractTokens(focusKeyword)];

  const bodyPlain = stripHtmlToText(p.body_intro || '');
  const fullText = [
    p.summary || '',
    bodyPlain,
    ...specs.map((s) => `${s.label} ${s.value}`),
    ...checklist,
    ...faq.map((f) => `${f.q} ${f.a}`),
  ]
    .join(' ')
    .trim();

  const wordCount = countWords(fullText);
  const metaLen = effectiveDesc.length;
  const avgSent = avgSentenceWords(`${p.summary || ''} ${bodyPlain}`);

  const selfItem: CatalogIndexItem = {
    kind: 'produk',
    id: Number(p.id),
    title: p.title,
    slug: p.slug,
    effectiveTitle: effectiveTitle.toLowerCase(),
    effectiveDesc: effectiveDesc.toLowerCase(),
    tokens: extractTokens(`${p.title} ${focusKeyword}`),
  };
  const conflicts = catalogIndex.length ? findConflicts(selfItem, catalogIndex) : [];
  const hasExactDup = conflicts.some((c) => c.overlap === 100);

  const titleMatch = focusTokens.length > 0 && focusTokens.every((t) => effectiveTitle.toLowerCase().includes(t));
  const slugMatches = focusTokens.filter((t) => p.slug.toLowerCase().includes(t)).length;
  const bodyMatches = focusTokens.filter((t) => fullText.toLowerCase().includes(t)).length;

  const checks: ScoreCheck[] = [
    // SEO (100)
    { pillar: 'SEO', label: 'Panjang SEO Title (35–70 karakter)', passed: effectiveTitle.length >= 35 && effectiveTitle.length <= 70, points: effectiveTitle.length >= 35 && effectiveTitle.length <= 70 ? 20 : 8, maxPoints: 20, hint: `Saat ini ${effectiveTitle.length} karakter; sesuaikan ke 45–65 karakter.` },
    { pillar: 'SEO', label: 'Panjang Meta Description (110–160 karakter)', passed: metaLen >= 110 && metaLen <= 160, points: metaLen >= 110 && metaLen <= 160 ? 20 : metaLen >= 80 ? 12 : 4, maxPoints: 20, hint: `Saat ini ${metaLen} karakter; target 120–155 karakter.` },
    { pillar: 'SEO', label: 'Keyword fokus ada di Title', passed: titleMatch, points: titleMatch ? 15 : 6, maxPoints: 15, hint: `Pastikan "${focusKeyword}" tampil jelas di judul.` },
    { pillar: 'SEO', label: 'Keyword fokus ada di Slug', passed: slugMatches >= Math.min(2, focusTokens.length), points: slugMatches >= Math.min(2, focusTokens.length) ? 10 : 4, maxPoints: 10, hint: 'Sertakan kata kunci inti pada URL slug.' },
    { pillar: 'SEO', label: 'Keyword fokus ada di Ringkasan/Isi', passed: bodyMatches >= Math.min(2, focusTokens.length), points: bodyMatches >= Math.min(2, focusTokens.length) ? 15 : 6, maxPoints: 15, hint: 'Sebut kata kunci fokus secara natural di paragraf pembuka.' },
    { pillar: 'SEO', label: 'ALT text gambar deskriptif (>=10 kar)', passed: (p.alt || '').trim().length >= 10, points: (p.alt || '').trim().length >= 10 ? 10 : 0, maxPoints: 10, hint: 'Isi ALT gambar menjelaskan isi foto dan konteks mesin.' },
    { pillar: 'SEO', label: 'Title & Meta unik (non-duplikat)', passed: !hasExactDup, points: hasExactDup ? 0 : 10, maxPoints: 10, hint: 'Hindari title atau meta description yang sama persis dengan halaman lain.' },

    // AEO (100)
    { pillar: 'AEO', label: 'Ringkasan jawaban langsung (80–260 kar)', passed: (p.summary || '').trim().length >= 80 && (p.summary || '').trim().length <= 260, points: (p.summary || '').trim().length >= 80 && (p.summary || '').trim().length <= 260 ? 25 : 10, maxPoints: 25, hint: 'Tulis ringkasan singkat yang langsung menjawab fungsi layanan.' },
    { pillar: 'AEO', label: 'FAQ terstruktur (>= 2 tanya-jawab)', passed: faq.length >= 2, points: faq.length >= 2 ? 30 : faq.length === 1 ? 15 : 0, maxPoints: 30, hint: `Saat ini ${faq.length} FAQ; tambahkan minimal 2 pertanyaan nyata pelanggan.` },
    { pillar: 'AEO', label: 'Tabel spesifikasi (>= 3 baris)', passed: specs.length >= 3, points: specs.length >= 3 ? 25 : specs.length > 0 ? 12 : 0, maxPoints: 25, hint: `Saat ini ${specs.length} baris; isi minimal 3 baris spesifikasi.` },
    { pillar: 'AEO', label: 'Checklist persiapan (>= 2 poin)', passed: checklist.length >= 2, points: checklist.length >= 2 ? 20 : checklist.length === 1 ? 10 : 0, maxPoints: 20, hint: `Saat ini ${checklist.length} poin; tambahkan langkah persiapan sebelum RFQ.` },

    // GEO (100)
    { pillar: 'GEO', label: 'Entitas brand & kategori jelas', passed: Boolean(p.category_id && (effectiveTitle.includes(settings.brand.toLowerCase()) || effectiveTitle.length >= 30)), points: p.category_id ? 20 : 8, maxPoints: 20, hint: 'Pilih kategori dan cantumkan nama brand di judul SEO.' },
    { pillar: 'GEO', label: 'Konteks wilayah layanan spesifik', passed: (p.location || '').trim().length >= 5, points: (p.location || '').trim().length >= 5 ? 20 : 6, maxPoints: 20, hint: 'Isi area layanan jelas (mis. Jabodetabek, Karawang & Surabaya).' },
    { pillar: 'GEO', label: 'Fakta teknis / angka & satuan terukur', passed: hasTechnicalMetrics(fullText) || specs.length >= 3, points: hasTechnicalMetrics(fullText) ? 25 : specs.length >= 3 ? 18 : 8, maxPoints: 25, hint: 'Tambahkan parameter seperti Volt, RPM, kW, mm, atau tahapan kerja nyata.' },
    { pillar: 'GEO', label: 'Kedalaman informasi (>= 120 kata)', passed: wordCount >= 120, points: wordCount >= 120 ? 20 : wordCount >= 75 ? 12 : 5, maxPoints: 20, hint: `Saat ini ${wordCount} kata; perluas detail teknis minimal 120 kata.` },
    { pillar: 'GEO', label: 'Siap JSON-LD & gambar valid', passed: Boolean(p.image && p.alt), points: p.image && p.alt ? 15 : 6, maxPoints: 15, hint: 'Pastikan gambar utama dan ALT terisi.' },

    // Readability (100)
    { pillar: 'Readability', label: 'Volume kata memadai (>= 120 kata)', passed: wordCount >= 120, points: wordCount >= 120 ? 35 : wordCount >= 80 ? 22 : 10, maxPoints: 35, hint: `Saat ini ${wordCount} kata; target >= 120 kata.` },
    { pillar: 'Readability', label: 'Kalimat ringkas (rata-rata <= 24 kata)', passed: avgSent <= 24, points: avgSent <= 24 ? 25 : 14, maxPoints: 25, hint: `Rata-rata ${avgSent.toFixed(1)} kata/kalimat; pecah kalimat yang terlalu panjang.` },
    { pillar: 'Readability', label: 'Paragraf pembuka fokus & rapi', passed: bodyPlain.length >= 100, points: bodyPlain.length >= 100 ? 20 : 10, maxPoints: 20, hint: 'Tulis paragraf teknis utama minimal 2–3 kalimat jelas.' },
    { pillar: 'Readability', label: 'Mudah dipindai (specs/checklist/FAQ)', passed: specs.length + checklist.length + faq.length >= 5, points: specs.length + checklist.length + faq.length >= 5 ? 20 : 10, maxPoints: 20, hint: 'Lengkapi kombinasi specs, checklist, dan FAQ.' },

    // Teknis (100)
    { pillar: 'Teknis', label: 'Slug URL rapi (kebab-case)', passed: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) && p.slug.length >= 3 && p.slug.length <= 80, points: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) && p.slug.length >= 3 && p.slug.length <= 80 ? 25 : 10, maxPoints: 25, hint: 'Gunakan huruf kecil dan tanda hubung (maks 80 karakter).' },
    { pillar: 'Teknis', label: 'Path gambar valid', passed: /^(\/|https:\/\/)/.test((p.image || '').trim()), points: /^(\/|https:\/\/)/.test((p.image || '').trim()) ? 20 : 0, maxPoints: 20, hint: 'Gunakan path lokal /images/... atau HTTPS Vercel Blob.' },
    { pillar: 'Teknis', label: 'ALT gambar terisi', passed: Boolean((p.alt || '').trim()), points: (p.alt || '').trim() ? 15 : 0, maxPoints: 15, hint: 'Wajib mengisi teks ALT gambar.' },
    { pillar: 'Teknis', label: 'Kategori & harga/mode schema valid', passed: Boolean(p.category_id && (p.price_mode === 'consult' || (p.price_amount ?? 0) > 0)), points: p.category_id ? 20 : 10, maxPoints: 20, hint: 'Tetapkan kategori dan pastikan mode harga konsisten.' },
    { pillar: 'Teknis', label: 'Bebas konflik kanibalisasi berat', passed: !hasExactDup, points: hasExactDup ? 0 : 20, maxPoints: 20, hint: 'Periksa tombol Scan konflik untuk membedakan title/meta.' },
  ];

  const seo = buildScoreMap(checks, 'SEO');
  const aeo = buildScoreMap(checks, 'AEO');
  const geo = buildScoreMap(checks, 'GEO');
  const readability = buildScoreMap(checks, 'Readability');
  const teknis = buildScoreMap(checks, 'Teknis');
  const gabungan = Math.round(seo * 0.25 + aeo * 0.2 + geo * 0.2 + readability * 0.15 + teknis * 0.2);

  const partial: Omit<ContentAuditResult, 'promptText'> = {
    kind: 'produk',
    id: Number(p.id),
    title: p.title,
    slug: p.slug,
    wordCount,
    metaLen,
    focusKeyword,
    seo,
    aeo,
    geo,
    readability,
    teknis,
    gabungan,
    passed90: seo >= 90 && aeo >= 90 && geo >= 90 && readability >= 90,
    checks,
    conflicts,
  };
  return { ...partial, promptText: buildImprovementPrompt(partial) };
}

export function scoreArticle(
  a: ArticleRow,
  settings: SiteSettings,
  catalogIndex: CatalogIndexItem[] = [],
): ContentAuditResult {
  const sections = parseJsonArray<{ heading?: string; paragraphs?: string[]; bullets?: string[] }>(a.sections_json);
  const effectiveTitle = (a.seo_title || `${a.title} — ${settings.brand}`).trim();
  const effectiveDesc = (a.seo_description || a.excerpt || '').trim();
  const focusKeyword = deriveFocusKeyword(a.title, a.seo_title);
  const focusTokens = [...extractTokens(focusKeyword)];

  const paragraphs = sections.flatMap((s) => (Array.isArray(s.paragraphs) ? s.paragraphs : []));
  const bullets = sections.flatMap((s) => (Array.isArray(s.bullets) ? s.bullets : []));
  const headingsCount = sections.filter((s) => (s.heading || '').trim().length > 0).length;

  const fullText = [a.excerpt || '', ...sections.map((s) => s.heading || ''), ...paragraphs, ...bullets].join(' ').trim();
  const wordCount = countWords(fullText);
  const metaLen = effectiveDesc.length;
  const avgSent = avgSentenceWords([a.excerpt || '', ...paragraphs].join(' '));

  const selfItem: CatalogIndexItem = {
    kind: 'artikel',
    id: Number(a.id),
    title: a.title,
    slug: a.slug,
    effectiveTitle: effectiveTitle.toLowerCase(),
    effectiveDesc: effectiveDesc.toLowerCase(),
    tokens: extractTokens(`${a.title} ${focusKeyword}`),
  };
  const conflicts = catalogIndex.length ? findConflicts(selfItem, catalogIndex) : [];
  const hasExactDup = conflicts.some((c) => c.overlap === 100);

  const titleMatch = focusTokens.length > 0 && focusTokens.every((t) => effectiveTitle.toLowerCase().includes(t));
  const slugMatches = focusTokens.filter((t) => a.slug.toLowerCase().includes(t)).length;
  const bodyMatches = focusTokens.filter((t) => fullText.toLowerCase().includes(t)).length;

  const checks: ScoreCheck[] = [
    // SEO (100)
    { pillar: 'SEO', label: 'Panjang SEO Title (35–70 karakter)', passed: effectiveTitle.length >= 35 && effectiveTitle.length <= 70, points: effectiveTitle.length >= 35 && effectiveTitle.length <= 70 ? 20 : 8, maxPoints: 20, hint: `Saat ini ${effectiveTitle.length} karakter; sesuaikan ke 45–65 karakter.` },
    { pillar: 'SEO', label: 'Panjang Meta Description (110–160 karakter)', passed: metaLen >= 110 && metaLen <= 160, points: metaLen >= 110 && metaLen <= 160 ? 20 : metaLen >= 80 ? 12 : 4, maxPoints: 20, hint: `Saat ini ${metaLen} karakter; target 120–155 karakter.` },
    { pillar: 'SEO', label: 'Keyword fokus ada di Title', passed: titleMatch, points: titleMatch ? 15 : 6, maxPoints: 15, hint: `Pastikan "${focusKeyword}" tampil jelas di judul.` },
    { pillar: 'SEO', label: 'Keyword fokus ada di Slug', passed: slugMatches >= Math.min(2, focusTokens.length), points: slugMatches >= Math.min(2, focusTokens.length) ? 10 : 4, maxPoints: 10, hint: 'Sertakan kata kunci inti pada URL slug.' },
    { pillar: 'SEO', label: 'Keyword fokus ada di Isi Artikel', passed: bodyMatches >= Math.min(2, focusTokens.length), points: bodyMatches >= Math.min(2, focusTokens.length) ? 15 : 6, maxPoints: 15, hint: 'Sebut kata kunci fokus di pembuka dan subjudul.' },
    { pillar: 'SEO', label: 'ALT text gambar cover (>=10 kar)', passed: (a.alt || '').trim().length >= 10, points: (a.alt || '').trim().length >= 10 ? 10 : 0, maxPoints: 10, hint: 'Isi ALT gambar deskriptif.' },
    { pillar: 'SEO', label: 'Title & Meta unik (non-duplikat)', passed: !hasExactDup, points: hasExactDup ? 0 : 10, maxPoints: 10, hint: 'Hindari title atau meta description yang sama dengan halaman lain.' },

    // AEO (100)
    { pillar: 'AEO', label: 'Ringkasan jawaban langsung (80–260 kar)', passed: (a.excerpt || '').trim().length >= 80 && (a.excerpt || '').trim().length <= 260, points: (a.excerpt || '').trim().length >= 80 && (a.excerpt || '').trim().length <= 260 ? 25 : 10, maxPoints: 25, hint: 'Tulis ringkasan singkat yang langsung menjawab pertanyaan pembaca.' },
    { pillar: 'AEO', label: 'Subjudul terstruktur (>= 2 heading)', passed: headingsCount >= 2, points: headingsCount >= 2 ? 30 : headingsCount === 1 ? 15 : 0, maxPoints: 30, hint: `Saat ini ${headingsCount} subjudul; gunakan minimal 2 bagian (## ).` },
    { pillar: 'AEO', label: 'Poin/checklist mudah dikutip AI (>= 3 bullet)', passed: bullets.length >= 3, points: bullets.length >= 3 ? 25 : bullets.length > 0 ? 12 : 0, maxPoints: 25, hint: `Saat ini ${bullets.length} poin; tambahkan daftar cek/langkah dengan "- ".` },
    { pillar: 'AEO', label: 'Heading bersifat jelas / pertanyaan', passed: sections.some((s) => /\?|cara|kapan|mengapa|kenapa|tanda|checklist|faktor/i.test(s.heading || '')), points: sections.some((s) => /\?|cara|kapan|mengapa|kenapa|tanda|checklist|faktor/i.test(s.heading || '')) ? 20 : 8, maxPoints: 20, hint: 'Gunakan subjudul yang menjawab pertanyaan (Kapan/Mengapa/Cara/Checklist).' },

    // GEO (100)
    { pillar: 'GEO', label: 'Entitas brand & kategori jelas', passed: Boolean(a.category_id), points: a.category_id ? 20 : 8, maxPoints: 20, hint: 'Tautkan artikel ke kategori layanan yang relevan.' },
    { pillar: 'GEO', label: 'Kedalaman pembahasan (>= 150 kata)', passed: wordCount >= 150, points: wordCount >= 150 ? 25 : wordCount >= 90 ? 15 : 6, maxPoints: 25, hint: `Saat ini ${wordCount} kata; target artikel minimal 150 kata.` },
    { pillar: 'GEO', label: 'Detail teknis nyata / satuan terukur', passed: hasTechnicalMetrics(fullText) || bullets.length >= 3, points: hasTechnicalMetrics(fullText) ? 25 : bullets.length >= 3 ? 16 : 8, maxPoints: 25, hint: 'Cantumkan detail teknis nyata (RPM, Volt, kW, suhu, tahapan ukur).' },
    { pillar: 'GEO', label: 'Ringkasan padat siap ringkas AI', passed: (a.excerpt || '').trim().length >= 60, points: (a.excerpt || '').trim().length >= 60 ? 15 : 6, maxPoints: 15, hint: 'Isi ringkasan pembuka minimal 60 karakter.' },
    { pillar: 'GEO', label: 'Cover gambar & ALT valid', passed: Boolean(a.image && a.alt), points: a.image && a.alt ? 15 : 6, maxPoints: 15, hint: 'Pastikan foto cover dan ALT text terisi.' },

    // Readability (100)
    { pillar: 'Readability', label: 'Volume kata memadai (>= 140 kata)', passed: wordCount >= 140, points: wordCount >= 140 ? 35 : wordCount >= 80 ? 20 : 10, maxPoints: 35, hint: `Saat ini ${wordCount} kata; tambahkan penjelasan praktis hingga >= 140 kata.` },
    { pillar: 'Readability', label: 'Kalimat ringkas (rata-rata <= 24 kata)', passed: avgSent <= 24, points: avgSent <= 24 ? 25 : 14, maxPoints: 25, hint: `Rata-rata ${avgSent.toFixed(1)} kata/kalimat; bagi kalimat terlalu panjang.` },
    { pillar: 'Readability', label: 'Pembagian bagian/paragraf rapi', passed: sections.length >= 2, points: sections.length >= 2 ? 20 : 10, maxPoints: 20, hint: 'Pecah artikel menjadi minimal 2 subjudul bagian.' },
    { pillar: 'Readability', label: 'Ada poin list agar mudah dipindai', passed: bullets.length >= 2, points: bullets.length >= 2 ? 20 : 8, maxPoints: 20, hint: 'Tambahkan daftar poin agar nyaman dibaca di HP.' },

    // Teknis (100)
    { pillar: 'Teknis', label: 'Slug URL rapi (kebab-case)', passed: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.slug) && a.slug.length >= 3 && a.slug.length <= 80, points: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.slug) && a.slug.length >= 3 && a.slug.length <= 80 ? 25 : 10, maxPoints: 25, hint: 'Gunakan huruf kecil dan tanda hubung (maks 80 karakter).' },
    { pillar: 'Teknis', label: 'Path gambar valid', passed: /^(\/|https:\/\/)/.test((a.image || '').trim()), points: /^(\/|https:\/\/)/.test((a.image || '').trim()) ? 20 : 0, maxPoints: 20, hint: 'Gunakan path lokal /images/... atau HTTPS Vercel Blob.' },
    { pillar: 'Teknis', label: 'ALT gambar terisi', passed: Boolean((a.alt || '').trim()), points: (a.alt || '').trim() ? 15 : 0, maxPoints: 15, hint: 'Wajib mengisi teks ALT gambar.' },
    { pillar: 'Teknis', label: 'Kategori artikel terhubung', passed: Boolean(a.category_id), points: a.category_id ? 20 : 10, maxPoints: 20, hint: 'Pilih kategori terkait untuk internal linking.' },
    { pillar: 'Teknis', label: 'Bebas konflik kanibalisasi berat', passed: !hasExactDup, points: hasExactDup ? 0 : 20, maxPoints: 20, hint: 'Periksa tombol Scan konflik untuk memastikan judul/meta unik.' },
  ];

  const seo = buildScoreMap(checks, 'SEO');
  const aeo = buildScoreMap(checks, 'AEO');
  const geo = buildScoreMap(checks, 'GEO');
  const readability = buildScoreMap(checks, 'Readability');
  const teknis = buildScoreMap(checks, 'Teknis');
  const gabungan = Math.round(seo * 0.25 + aeo * 0.2 + geo * 0.2 + readability * 0.15 + teknis * 0.2);

  const partial: Omit<ContentAuditResult, 'promptText'> = {
    kind: 'artikel',
    id: Number(a.id),
    title: a.title,
    slug: a.slug,
    wordCount,
    metaLen,
    focusKeyword,
    seo,
    aeo,
    geo,
    readability,
    teknis,
    gabungan,
    passed90: seo >= 90 && aeo >= 90 && geo >= 90 && readability >= 90,
    checks,
    conflicts,
  };
  return { ...partial, promptText: buildImprovementPrompt(partial) };
}

export function pillTone(score: number): 'pass' | 'warn' | 'fail' {
  if (score >= 90) return 'pass';
  if (score >= 70) return 'warn';
  return 'fail';
}
