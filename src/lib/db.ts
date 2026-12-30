import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export interface SiteSettings {
  brand: string;
  tagline: string;
  hero_badge: string;
  hero_title: string;
  hero_subtitle: string;
  site_url: string;
  phone_display: string;
  whatsapp_number: string;
  email: string;
  address: string;
  pilot_region: string;
  footer_note: string;
  copyright_label: string;
  color_primary: string;
  color_primary_dark: string;
  color_accent: string;
  seo_strict_mode: string; // 'strict' | 'permissive'
  min_tag_index_count: string; // integer string, e.g. '2'
  schema_org_type: string; // 'Organization' | 'LocalBusiness'
  schema_legal_name: string;
  schema_same_as: string; // newline-separated URLs
  schema_price_currency: string;
  schema_area_served: string;
  schema_contact_type: string;
  theme_preset: string; // 'emerald-editorial' | 'industrial-dark'
  enable_rfq_cart: string; // '1' | '0'
  enable_mobile_bar: string; // '1' | '0'
  enable_trust_strip: string; // '1' | '0'
  allow_member_register: string; // '1' | '0' (default '1' open, pending admin approval)
  ga4_id: string; // validated G-XXXX
  meta_pixel_id: string; // validated digits
  about_lead: string;
  about_body: string;
  contact_lead: string;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  brand: 'MESINDOTECH',
  tagline: 'Pusat Servis Dinamo, Pompa & Drive Industri',
  hero_badge: 'SERVIS & MAINTENANCE INDUSTRI',
  hero_title: 'Servis Dinamo, Gulung Ulang & Overhaul Mesin Industri',
  hero_subtitle:
    'Layanan servis dinamo 3 phase, gulung ulang stator & rotor, perbaikan pompa submersible, overhaul blower & gearbox, serta balancing dinamis.',
  site_url: process.env.SITE_URL || 'http://127.0.0.1:4323',
  phone_display: '0851-8300-5070',
  whatsapp_number: '6285183005070',
  email: 'halo@mesindotech.id',
  address: 'Jakarta & Jaringan Layanan Industri Nasional',
  pilot_region: 'Layanan Industri Nasional',
  footer_note:
    'Layanan servis dinamo industri, gulung ulang stator/rotor, pompa, blower & drive. Estimasi biaya dan jadwal pengerjaan dikonfirmasi tertulis sebelum eksekusi.',
  copyright_label: 'MESINDOTECH Platform',
  color_primary: '#096b51',
  color_primary_dark: '#073b32',
  color_accent: '#aa7934',
  seo_strict_mode: 'strict',
  min_tag_index_count: '2',
  schema_org_type: 'Organization',
  schema_legal_name: '',
  schema_same_as: '',
  schema_price_currency: 'IDR',
  schema_area_served: 'ID',
  schema_contact_type: 'sales',
  theme_preset: 'industrial-dark',
  enable_rfq_cart: '1',
  enable_mobile_bar: '1',
  enable_trust_strip: '1',
  allow_member_register: '1',
  ga4_id: '',
  meta_pixel_id: '',
  about_lead:
    'MESINDOTECH menyediakan layanan servis motor listrik industri, gulung ulang stator dan rotor, perbaikan pompa, overhaul gearbox, serta panduan teknis perawatan mesin pabrik.',
  about_body:
    'Setiap halaman layanan menyajikan komponen teknis yang perlu diperiksa sebelum pengajuan penawaran tertulis (RFQ), mencakup spesifikasi utama, daftar inspeksi lapangan, serta tanya jawab teknis.\n\nSeluruh estimasi biaya, ketersediaan suku cadang, jadwal pengerjaan, dan rincian pengiriman dikonfirmasi langsung melalui tim teknis resmi sebelum eksekusi dilakukan.',
  contact_lead:
    'Siapkan foto nameplate (kW/HP, RPM, Volt), gejala kerusakan atau hasil ukur megger, serta lokasi pabrik agar tim teknis kami dapat memberikan estimasi lebih cepat.',
};

export interface CategoryRow {
  id: number;
  slug: string;
  name: string;
  short_desc: string;
  intro: string;
  image: string;
  image_fit: string;
  alt: string;
  seo_title: string;
  seo_description: string;
  sort_order: number;
  product_count?: number;
}

export interface SpecItem {
  label: string;
  value: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface ProductRow {
  id: number;
  slug: string;
  title: string;
  category_id: number | null;
  category_name?: string | null;
  category_slug?: string | null;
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
  specs_json: string;
  checklist_json: string;
  faq_json: string;
  internal_note: string;
  review_note?: string;
  owner_id?: number | null;
  wa_message: string;
  seo_title: string;
  seo_description: string;
  status: 'draft' | 'published';
  created_at: string;
  updated_at: string;
}

export interface TagRow {
  id: number;
  slug: string;
  name: string;
  index_override: 'auto' | 'index' | 'noindex';
  product_count?: number;
}

export interface ArticleRow {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  category_id: number | null;
  category_name?: string | null;
  category_slug?: string | null;
  image: string;
  alt: string;
  read_time: string;
  sections_json: string;
  seo_title: string;
  seo_description: string;
  status: 'draft' | 'published';
  publish_at?: string;
  owner_id?: number | null;
  review_note?: string;
  created_at: string;
  updated_at: string;
}

export interface InternalLinkRule {
  id: number;
  keyword: string;
  target_url: string;
  max_per_page: number;
  is_active: number;
  created_at: string;
}

export interface InquiryRow {
  id: number;
  name: string;
  phone: string;
  city: string;
  subject: string;
  message: string;
  product_slug: string;
  status: 'new' | 'read' | 'done';
  created_at: string;
}

export interface UserRow {
  id: number;
  email: string;
  name: string;
  password_hash: string;
  role: string;
  status: 'pending' | 'approved' | 'suspended';
  phone: string;
  company: string;
  created_at: string;
}

let cachedDb: DatabaseSync | null = null;
let cachedPath = '';

export function getDbPath(): string {
  return resolve(process.env.DB_PATH || './data/mesindo.db');
}

export function getDb(): DatabaseSync {
  const dbPath = getDbPath();
  if (cachedDb && cachedPath === dbPath) {
    return cachedDb;
  }
  mkdirSync(dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');
  initSchema(db);
  cachedDb = db;
  cachedPath = dbPath;
  return db;
}

export function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      csrf_token TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS login_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      rate_key TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_login_attempts_key_time ON login_attempts(rate_key, created_at);

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      short_desc TEXT NOT NULL DEFAULT '',
      intro TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '/images/hero-industrial.webp',
      image_fit TEXT NOT NULL DEFAULT 'cover',
      alt TEXT NOT NULL DEFAULT '',
      seo_title TEXT NOT NULL DEFAULT '',
      seo_description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category_id INTEGER,
      location TEXT NOT NULL DEFAULT 'Malang & Jawa Timur',
      region_key TEXT NOT NULL DEFAULT 'malang',
      unit TEXT NOT NULL DEFAULT 'Unit',
      min_order TEXT NOT NULL DEFAULT 'Sesuai proyek',
      availability TEXT NOT NULL DEFAULT 'Konfirmasi stok',
      price_mode TEXT NOT NULL DEFAULT 'consult' CHECK(price_mode IN ('consult','fixed')),
      price_amount INTEGER,
      price_label TEXT NOT NULL DEFAULT 'Hubungi untuk harga',
      image TEXT NOT NULL DEFAULT '/images/hero-industrial.webp',
      image_fit TEXT NOT NULL DEFAULT 'cover' CHECK(image_fit IN ('cover','contain')),
      alt TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL DEFAULT '',
      body_intro TEXT NOT NULL DEFAULT '',
      specs_json TEXT NOT NULL DEFAULT '[]',
      checklist_json TEXT NOT NULL DEFAULT '[]',
      faq_json TEXT NOT NULL DEFAULT '[]',
      internal_note TEXT NOT NULL DEFAULT '',
      wa_message TEXT NOT NULL DEFAULT '',
      seo_title TEXT NOT NULL DEFAULT '',
      seo_description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    );
    CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
    CREATE INDEX IF NOT EXISTS idx_products_updated ON products(updated_at);

    CREATE TABLE IF NOT EXISTS tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      index_override TEXT NOT NULL DEFAULT 'auto' CHECK(index_override IN ('auto','index','noindex'))
    );

    CREATE TABLE IF NOT EXISTS product_tags (
      product_id INTEGER NOT NULL,
      tag_id INTEGER NOT NULL,
      PRIMARY KEY (product_id, tag_id),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL DEFAULT '',
      category_id INTEGER,
      image TEXT NOT NULL DEFAULT '/images/hero-industrial.webp',
      alt TEXT NOT NULL DEFAULT '',
      read_time TEXT NOT NULL DEFAULT '3 menit baca',
      sections_json TEXT NOT NULL DEFAULT '[]',
      seo_title TEXT NOT NULL DEFAULT '',
      seo_description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      city TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      product_slug TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','read','done')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS internal_links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      keyword TEXT NOT NULL UNIQUE,
      target_url TEXT NOT NULL,
      max_per_page INTEGER NOT NULL DEFAULT 1,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS analytics_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_name TEXT NOT NULL,
      page_path TEXT NOT NULL DEFAULT '/',
      source TEXT NOT NULL DEFAULT 'direct',
      label TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_analytics_event_time ON analytics_events(event_name, created_at);
  `);

  // Safe additive migrations for existing DBs (publish_at for Scheduler)
  const ensureColumn = (table: string, col: string, def: string) => {
    const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
    if (!cols.some((c) => c.name === col)) {
      db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def};`);
    }
  };
  ensureColumn('products', 'publish_at', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('articles', 'publish_at', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('users', 'status', "TEXT NOT NULL DEFAULT 'approved'");
  ensureColumn('users', 'phone', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('users', 'company', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('products', 'owner_id', 'INTEGER');
  ensureColumn('products', 'review_note', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('articles', 'owner_id', 'INTEGER');
  ensureColumn('articles', 'review_note', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('inquiries', 'user_id', 'INTEGER');
}

export function getSettings(): SiteSettings {
  const db = getDb();
  const rows = db.prepare('SELECT key, value FROM settings').all() as { key: string; value: string }[];
  const out: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const r of rows) {
    if (r.key in out) {
      out[r.key] = r.value;
    }
  }
  return out as unknown as SiteSettings;
}

export function saveSettings(updates: Partial<SiteSettings>): void {
  const db = getDb();
  const stmt = db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
  );
  for (const [k, v] of Object.entries(updates)) {
    if (k in DEFAULT_SETTINGS && typeof v === 'string') {
      stmt.run(k, v);
    }
  }
}

export function formatIdr(amount: number | null | undefined): string {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return 'Hubungi untuk harga';
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function displayPrice(product: Pick<ProductRow, 'price_mode' | 'price_amount' | 'price_label'>): string {
  if (product.price_mode === 'fixed' && product.price_amount && product.price_amount > 0) {
    return formatIdr(product.price_amount);
  }
  return product.price_label?.trim() || 'Hubungi untuk harga';
}

export function parseJsonArray<T>(raw: string | null | undefined): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function getSafeMinTagIndexCount(settings: SiteSettings): number {
  const n = Number.parseInt(settings.min_tag_index_count, 10);
  if (Number.isNaN(n) || n < 1) return 2;
  return n;
}

export function isTagIndexable(tag: TagRow, settings: SiteSettings): boolean {
  if (tag.index_override === 'index') return (tag.product_count ?? 0) > 0;
  if (tag.index_override === 'noindex') return false;
  return (tag.product_count ?? 0) >= getSafeMinTagIndexCount(settings);
}

export function buildWaUrl(settings: SiteSettings, message: string): string {
  const num = settings.whatsapp_number.replace(/\D/g, '');
  if (!num) return '/kontak';
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

export function getCategoriesWithCount(onlyPublished = true): CategoryRow[] {
  const db = getDb();
  const where = onlyPublished ? "AND p.status = 'published'" : '';
  return db
    .prepare(
      `SELECT c.*, COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id ${where}
       GROUP BY c.id
       ORDER BY c.sort_order ASC, c.name ASC`,
    )
    .all() as unknown as CategoryRow[];
}

export function getCategoryBySlug(slug: string): CategoryRow | null {
  const db = getDb();
  return (db.prepare('SELECT * FROM categories WHERE slug = ?').get(slug) as unknown as CategoryRow) || null;
}

export function getTagsWithCount(onlyPublished = true): TagRow[] {
  const db = getDb();
  const sql = onlyPublished
    ? `SELECT t.*, COUNT(p.id) AS product_count
       FROM tags t
       LEFT JOIN product_tags pt ON pt.tag_id = t.id
       LEFT JOIN products p ON p.id = pt.product_id AND p.status = 'published'
       GROUP BY t.id
       HAVING product_count > 0
       ORDER BY product_count DESC, t.name ASC`
    : `SELECT t.*, COUNT(DISTINCT pt.product_id) AS product_count
       FROM tags t
       LEFT JOIN product_tags pt ON pt.tag_id = t.id
       GROUP BY t.id
       ORDER BY product_count DESC, t.name ASC`;
  return db.prepare(sql).all() as unknown as TagRow[];
}

export function getProductTags(productId: number): TagRow[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT t.* FROM tags t
       JOIN product_tags pt ON pt.tag_id = t.id
       WHERE pt.product_id = ?
       ORDER BY t.name ASC`,
    )
    .all(productId) as unknown as TagRow[];
}

export function syncProductTags(productId: number, rawTagNames: string[]): void {
  const db = getDb();
  const cleaned = [...new Set(rawTagNames.map((s) => s.trim()).filter(Boolean))].slice(0, 20);
  db.prepare('DELETE FROM product_tags WHERE product_id = ?').run(productId);
  const findTag = db.prepare('SELECT id FROM tags WHERE slug = ?');
  const insertTag = db.prepare('INSERT INTO tags (slug, name) VALUES (?, ?)');
  const linkTag = db.prepare('INSERT OR IGNORE INTO product_tags (product_id, tag_id) VALUES (?, ?)');
  for (const name of cleaned) {
    const slug = slugifyText(name);
    if (!slug) continue;
    let row = findTag.get(slug) as { id: number } | undefined;
    if (!row) {
      const info = insertTag.run(slug, name);
      row = { id: Number(info.lastInsertRowid) };
    }
    linkTag.run(productId, row.id);
  }
}

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 110);
}

export function listPublishedProducts(opts: {
  page?: number;
  perPage?: number;
  categorySlug?: string;
  tagSlug?: string;
  query?: string;
  sort?: string;
}): { items: ProductRow[]; total: number; page: number; totalPages: number } {
  const db = getDb();
  const page = Math.max(1, opts.page || 1);
  const perPage = Math.min(48, Math.max(1, opts.perPage || 12));
  const conds: string[] = ["p.status = 'published'"];
  const params: (string | number)[] = [];
  let joinTag = '';

  if (opts.categorySlug) {
    conds.push('c.slug = ?');
    params.push(opts.categorySlug);
  }
  if (opts.tagSlug) {
    joinTag = 'JOIN product_tags pt ON pt.product_id = p.id JOIN tags t ON t.id = pt.tag_id';
    conds.push('t.slug = ?');
    params.push(opts.tagSlug);
  }
  if (opts.query?.trim()) {
    const q = `%${opts.query.trim()}%`;
    conds.push('(p.title LIKE ? OR p.summary LIKE ? OR p.location LIKE ?)');
    params.push(q, q, q);
  }

  const where = `WHERE ${conds.join(' AND ')}`;
  const order =
    opts.sort === 'az'
      ? 'ORDER BY p.title ASC'
      : opts.sort === 'price_asc'
        ? 'ORDER BY CASE WHEN p.price_amount IS NULL THEN 1 ELSE 0 END, p.price_amount ASC'
        : 'ORDER BY p.updated_at DESC, p.id DESC';

  const countRow = db
    .prepare(
      `SELECT COUNT(DISTINCT p.id) AS total
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ${joinTag}
       ${where}`,
    )
    .get(...params) as { total: number };
  const total = Number(countRow?.total || 0);
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * perPage;

  const items = db
    .prepare(
      `SELECT DISTINCT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ${joinTag}
       ${where}
       ${order}
       LIMIT ? OFFSET ?`,
    )
    .all(...params, perPage, offset) as unknown as ProductRow[];

  return { items, total, page: safePage, totalPages };
}

export function getPublishedProductBySlug(slug: string): ProductRow | null {
  const db = getDb();
  return (
    (db
      .prepare(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug
         FROM products p
         LEFT JOIN categories c ON c.id = p.category_id
         WHERE p.slug = ? AND p.status = 'published'`,
      )
      .get(slug) as unknown as ProductRow) || null
  );
}

export function getRelatedProducts(product: ProductRow, limit = 6): ProductRow[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.status = 'published' AND p.id != ?
       ORDER BY
         CASE WHEN p.category_id = ? THEN 0 ELSE 1 END,
         CASE WHEN p.region_key = ? THEN 0 ELSE 1 END,
         p.updated_at DESC,
         p.id DESC
       LIMIT ?`,
    )
    .all(product.id, product.category_id ?? -1, product.region_key, limit) as unknown as ProductRow[];
}

export function listPublishedArticles(opts: { page?: number; perPage?: number; query?: string } = {}): {
  items: ArticleRow[];
  total: number;
  page: number;
  totalPages: number;
} {
  const db = getDb();
  const page = Math.max(1, opts.page || 1);
  const perPage = Math.min(24, Math.max(1, opts.perPage || 12));
  const conds = ["a.status = 'published'"];
  const params: (string | number)[] = [];
  if (opts.query?.trim()) {
    const q = `%${opts.query.trim()}%`;
    conds.push('(a.title LIKE ? OR a.excerpt LIKE ?)');
    params.push(q, q);
  }
  const where = `WHERE ${conds.join(' AND ')}`;
  const countRow = db.prepare(`SELECT COUNT(*) AS total FROM articles a ${where}`).get(...params) as { total: number };
  const total = Number(countRow?.total || 0);
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * perPage;

  const items = db
    .prepare(
      `SELECT a.*, c.name AS category_name, c.slug AS category_slug
       FROM articles a
       LEFT JOIN categories c ON c.id = a.category_id
       ${where}
       ORDER BY a.updated_at DESC, a.id DESC
       LIMIT ? OFFSET ?`,
    )
    .all(...params, perPage, offset) as unknown as ArticleRow[];
  return { items, total, page: safePage, totalPages };
}

export function getPublishedArticleBySlug(slug: string): ArticleRow | null {
  const db = getDb();
  return (
    (db
      .prepare(
        `SELECT a.*, c.name AS category_name, c.slug AS category_slug
         FROM articles a
         LEFT JOIN categories c ON c.id = a.category_id
         WHERE a.slug = ? AND a.status = 'published'`,
      )
      .get(slug) as unknown as ArticleRow) || null
  );
}

export function safeImageUrl(url: string | null | undefined): string {
  const v = (url || '').trim();
  if (!v) return '/images/hero-industrial.webp';
  if (v.startsWith('/')) return v;
  try {
    const u = new URL(v);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
  } catch {
    // fallback below
  }
  return '/images/hero-industrial.webp';
}

export function safeHexColor(hex: string | null | undefined, fallback: string): string {
  const v = (hex || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(v) ? v : fallback;
}
