import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scryptSync } from 'node:crypto';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { stripTypeScriptTypes } from 'node:module';

// Import real TypeScript data safely even though source package.json has duplicate type:commonjs
const sourceDir = process.env.AGROTERNAK_SOURCE || '/home/ongki/Projects/agroternak-indonesia';
async function loadTsModule(filePath) {
  const raw = readFileSync(filePath, 'utf8');
  const js = stripTypeScriptTypes(raw, { mode: 'strip' });
  const dataUrl = `data:text/javascript;base64,${Buffer.from(js, 'utf8').toString('base64')}`;
  return import(dataUrl);
}
const { CATEGORIES, LISTINGS } = await loadTsModule(resolve(sourceDir, 'src/data/catalog.ts'));
const { ARTICLES } = await loadTsModule(resolve(sourceDir, 'src/data/articles.ts'));

const dbPath = resolve(process.env.DB_PATH || './data/agroternak.db');
mkdirSync(dirname(dbPath), { recursive: true });
const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

// Ensure schema exists (mirrors src/lib/db.ts)
db.exec(`
  CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'admin', created_at TEXT NOT NULL DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, csrf_token TEXT NOT NULL, expires_at INTEGER NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE);
  CREATE TABLE IF NOT EXISTS login_attempts (id INTEGER PRIMARY KEY AUTOINCREMENT, rate_key TEXT NOT NULL, created_at INTEGER NOT NULL);
  CREATE INDEX IF NOT EXISTS idx_login_attempts_key_time ON login_attempts(rate_key, created_at);
  CREATE TABLE IF NOT EXISTS categories (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL, short_desc TEXT NOT NULL DEFAULT '', intro TEXT NOT NULL DEFAULT '', image TEXT NOT NULL DEFAULT '/images/og-agroternak.png', image_fit TEXT NOT NULL DEFAULT 'cover', alt TEXT NOT NULL DEFAULT '', seo_title TEXT NOT NULL DEFAULT '', seo_description TEXT NOT NULL DEFAULT '', sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, category_id INTEGER, location TEXT NOT NULL DEFAULT 'Malang & Jawa Timur', region_key TEXT NOT NULL DEFAULT 'malang', unit TEXT NOT NULL DEFAULT 'Unit', min_order TEXT NOT NULL DEFAULT 'Sesuai proyek', availability TEXT NOT NULL DEFAULT 'Konfirmasi stok', price_mode TEXT NOT NULL DEFAULT 'consult' CHECK(price_mode IN ('consult','fixed')), price_amount INTEGER, price_label TEXT NOT NULL DEFAULT 'Hubungi untuk harga', image TEXT NOT NULL DEFAULT '/images/og-agroternak.png', image_fit TEXT NOT NULL DEFAULT 'cover' CHECK(image_fit IN ('cover','contain')), alt TEXT NOT NULL DEFAULT '', summary TEXT NOT NULL DEFAULT '', body_intro TEXT NOT NULL DEFAULT '', specs_json TEXT NOT NULL DEFAULT '[]', checklist_json TEXT NOT NULL DEFAULT '[]', faq_json TEXT NOT NULL DEFAULT '[]', internal_note TEXT NOT NULL DEFAULT '', wa_message TEXT NOT NULL DEFAULT '', seo_title TEXT NOT NULL DEFAULT '', seo_description TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published')), created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')), FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL);
  CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
  CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
  CREATE INDEX IF NOT EXISTS idx_products_updated ON products(updated_at);
  CREATE TABLE IF NOT EXISTS tags (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL, index_override TEXT NOT NULL DEFAULT 'auto' CHECK(index_override IN ('auto','index','noindex')));
  CREATE TABLE IF NOT EXISTS product_tags (product_id INTEGER NOT NULL, tag_id INTEGER NOT NULL, PRIMARY KEY (product_id, tag_id), FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE, FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE);
  CREATE TABLE IF NOT EXISTS articles (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, excerpt TEXT NOT NULL DEFAULT '', category_id INTEGER, image TEXT NOT NULL DEFAULT '/images/og-agroternak.png', alt TEXT NOT NULL DEFAULT '', read_time TEXT NOT NULL DEFAULT '3 menit baca', sections_json TEXT NOT NULL DEFAULT '[]', seo_title TEXT NOT NULL DEFAULT '', seo_description TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published')), created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')), FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL);
  CREATE TABLE IF NOT EXISTS inquiries (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, phone TEXT NOT NULL, city TEXT NOT NULL DEFAULT '', subject TEXT NOT NULL DEFAULT '', message TEXT NOT NULL, product_slug TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','read','done')), created_at TEXT NOT NULL DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS internal_links (id INTEGER PRIMARY KEY AUTOINCREMENT, keyword TEXT NOT NULL UNIQUE, target_url TEXT NOT NULL, max_per_page INTEGER NOT NULL DEFAULT 1, is_active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS analytics_events (id INTEGER PRIMARY KEY AUTOINCREMENT, event_name TEXT NOT NULL, page_path TEXT NOT NULL DEFAULT '/', source TEXT NOT NULL DEFAULT 'direct', label TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')));
`);

function slugify(s) {
  return String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 110);
}

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

// 1. Seed Settings (only fill missing keys so edits in /admin/settings persist)
const settingsDefaults = {
  brand: 'AgroTernak Indonesia',
  tagline: 'Solusi Lengkap Peralatan Kandang Ayam Modern',
  hero_badge: 'KATALOG PETERNAKAN',
  hero_title: 'Rencanakan Kandang Ayam Modern Lebih Terukur',
  hero_subtitle: 'Jelajahi konstruksi closed house, kandang baterai otomatis, climate controller, heater, dosing pump, dan panduan teknis peternakan.',
  site_url: process.env.SITE_URL || 'http://127.0.0.1:4322',
  phone_display: '0851-8300-5070',
  whatsapp_number: '6285183005070',
  email: '',
  address: 'Malang & Jawa Timur',
  pilot_region: 'Malang & Jawa Timur',
  footer_note: 'Katalog peralatan kandang modern & konstruksi closed house. Harga, stok, dan spesifikasi teknis dikonfirmasi langsung sebelum penawaran tertulis.',
  copyright_label: 'AgroTernak Hybrid Platform',
  color_primary: '#096b51',
  color_primary_dark: '#073b32',
  color_accent: '#aa7934',
  seo_strict_mode: 'strict',
  min_tag_index_count: '2',
  theme_preset: 'industrial-dark',
  enable_rfq_cart: '1',
  enable_mobile_bar: '1',
  enable_trust_strip: '1',
};
const setStmt = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
for (const [k, v] of Object.entries(settingsDefaults)) setStmt.run(k, v);

// Starter internal link rules (idempotent)
const ilStmt = db.prepare('INSERT OR IGNORE INTO internal_links (keyword, target_url, max_per_page, is_active) VALUES (?, ?, 1, 1)');
ilStmt.run('closed house', '/kategori/kandang-flooring');
ilStmt.run('controller', '/kategori/elektrikal-sparepart');

// 2. Seed Categories
const catStmt = db.prepare(`
  INSERT INTO categories (slug, name, short_desc, intro, image, image_fit, alt, seo_title, seo_description, sort_order)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(slug) DO UPDATE SET
    name = excluded.name,
    short_desc = excluded.short_desc,
    intro = excluded.intro,
    image = excluded.image,
    image_fit = excluded.image_fit,
    alt = excluded.alt
`);
const catIdBySlug = new Map();
CATEGORIES.forEach((cat, idx) => {
  catStmt.run(
    cat.slug,
    cat.name,
    cat.shortDesc,
    cat.intro,
    cat.image,
    cat.imageFit || 'cover',
    cat.alt,
    cat.seoTitle,
    cat.seoDescription,
    idx + 1,
  );
  const row = db.prepare('SELECT id FROM categories WHERE slug = ?').get(cat.slug);
  catIdBySlug.set(cat.slug, row.id);
});

// 3. Seed Products + smart checklist, FAQ, and tags
const prodStmt = db.prepare(`
  INSERT INTO products (
    slug, title, category_id, location, region_key, unit, min_order, availability,
    price_mode, price_amount, price_label, image, image_fit, alt, summary, body_intro,
    specs_json, checklist_json, faq_json, wa_message, seo_title, seo_description, status,
    created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'consult', NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?)
  ON CONFLICT(slug) DO NOTHING
`);
const findTag = db.prepare('SELECT id FROM tags WHERE slug = ?');
const insTag = db.prepare('INSERT INTO tags (slug, name) VALUES (?, ?)');
const linkTag = db.prepare('INSERT OR IGNORE INTO product_tags (product_id, tag_id) VALUES (?, ?)');

const categoryChecklist = {
  bangunan: [
    'Siapkan ukuran lahan bersih, bentang gedung, dan lokasi proyek.',
    'Tentukan sistem pemeliharaan (Layer A/H atau Broiler Flooring).',
    'Catat target kapasitas populasi ekor serta akses jalan pengiriman.',
    'Konfirmasi cakupan pekerjaan: struktur saja atau Turnkey EPC.',
  ],
  'kandang-flooring': [
    'Tentukan tipe kandang (Layer H/A, Broiler, atau Pullet).',
    'Siapkan dimensi gedung (panjang × lebar × tinggi).',
    'Konfirmasi konsep ventilasi: open house atau closed house.',
    'Tanyakan estimasi kebutuhan instalasi & pengiriman ke lokasi.',
  ],
  'egg-processing': [
    'Tentukan kapasitas butir telur per jam yang dibutuhkan.',
    'Siapkan ukuran ruang kerja untuk integrasi konveyor.',
    'Konfirmasi daya listrik lokasi serta kebutuhan training operator.',
  ],
  'elektrikal-sparepart': [
    'Catat model controller, sensor, atau sparepart eksisting.',
    'Tentukan jumlah unit/pcs serta daya blower atau panel.',
    'Sertakan alamat pengiriman untuk estimasi ongkir dan jadwal.',
  ],
  heater: [
    'Siapkan luas dan volume ruang kandang fase brooding.',
    'Tentukan sumber bahan bakar yang tersedia di lokasi.',
    'Konfirmasi jumlah unit dan jadwal kebutuhan pemakaian.',
  ],
  'dosing-pump': [
    'Catat tekanan dan debit aliran air pada jalur minum.',
    'Sebutkan jenis cairan aditif (vitamin, obat, atau desinfektan).',
    'Konfirmasi kebutuhan fitting sambungan dan jumlah unit.',
  ],
};

let seededProducts = 0;
for (const p of LISTINGS) {
  const cat = CATEGORIES.find((c) => c.slug === p.categorySlug);
  const catId = catIdBySlug.get(p.categorySlug) ?? null;
  const checklist = categoryChecklist[p.categorySlug] || cat?.requiredFields || [];
  const faq = [
    {
      q: `Bagaimana cara menanyakan harga ${p.title}?`,
      a: `Harga belum dicantumkan secara tetap karena menyesuaikan spesifikasi, volume pemesanan, dan lokasi pengiriman. Hubungi WhatsApp tim untuk penawaran tertulis.`,
    },
    {
      q: `Apakah tersedia pengiriman dan instalasi untuk ${p.location}?`,
      a: `Cakupan pengiriman serta opsi instalasi dikonfirmasi langsung sesuai lokasi proyek dan ketersediaan jadwal teknisi.`,
    },
    {
      q: `Data apa yang perlu disiapkan sebelum konsultasi?`,
      a: `Siapkan rencana kapasitas populasi atau dimensi kandang, jumlah unit, dan lokasi tujuan agar estimasi lebih cepat.`,
    },
  ];
  const waMsg = `Halo AgroTernak Indonesia, saya ingin konsultasi ${p.title} (area ${p.location}). Mohon info ketersediaan, spesifikasi teknis, dan penawaran harga.`;
  const res = prodStmt.run(
    p.slug,
    p.title,
    catId,
    p.location,
    p.regionKey,
    p.unit,
    p.minOrder,
    p.availability,
    p.priceDisplay || 'Hubungi untuk harga',
    p.image,
    p.imageFit || 'cover',
    p.alt,
    p.summary,
    p.summary,
    JSON.stringify(p.specs || []),
    JSON.stringify(checklist),
    JSON.stringify(faq),
    waMsg,
    p.seoTitle,
    p.seoDescription,
    p.updatedAt || '2026-12-23',
    p.updatedAt || '2026-12-23',
  );
  if (res.changes > 0) {
    seededProducts++;
    const productId = Number(res.lastInsertRowid);
    const tagCandidates = [p.categoryName, 'Closed House', 'Peralatan Kandang', p.location];
    for (const name of [...new Set(tagCandidates.filter(Boolean))]) {
      const tSlug = slugify(name);
      if (!tSlug) continue;
      let tRow = findTag.get(tSlug);
      if (!tRow) {
        const tInfo = insTag.run(tSlug, name);
        tRow = { id: Number(tInfo.lastInsertRowid) };
      }
      linkTag.run(productId, tRow.id);
    }
  }
}

// 4. Seed Articles
const artStmt = db.prepare(`
  INSERT INTO articles (slug, title, excerpt, category_id, image, alt, read_time, sections_json, seo_title, seo_description, status, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?)
  ON CONFLICT(slug) DO NOTHING
`);
let seededArticles = 0;
for (const a of ARTICLES) {
  const cat = CATEGORIES.find((c) => c.slug === a.relatedCategory);
  const res = artStmt.run(
    a.slug,
    a.title,
    a.excerpt,
    catIdBySlug.get(a.relatedCategory) ?? null,
    cat?.image || '/images/og-agroternak.png',
    cat?.alt || a.title,
    a.readTime,
    JSON.stringify(a.sections || []),
    a.seoTitle,
    a.seoDescription,
    a.updatedAt || '2026-12-23',
    a.updatedAt || '2026-12-23',
  );
  if (res.changes > 0) seededArticles++;
}

// 5. Seed Admin User (only if no users exist yet or email missing)
const adminEmail = (process.env.ADMIN_EMAIL || 'admin@agroternakindonesia.id').trim().toLowerCase();
const existingUser = db.prepare('SELECT id FROM users WHERE lower(email) = lower(?)').get(adminEmail);
let generatedPassword = null;
if (!existingUser) {
  const pw = process.env.ADMIN_PASSWORD || (generatedPassword = randomBytes(12).toString('base64url'));
  db.prepare('INSERT INTO users (email, name, password_hash, role) VALUES (?, ?, ?, ?)').run(
    adminEmail,
    'Administrator',
    hashPassword(pw),
    'admin',
  );
}

console.log(`Seed complete: db=${dbPath}`);
console.log(`  categories=${CATEGORIES.length}, new_products=${seededProducts}, new_articles=${seededArticles}`);
if (generatedPassword) {
  console.log(`  ADMIN CREATED: email=${adminEmail} password=${generatedPassword}`);
  console.log('  (Simpan password ini sekarang — hanya ditampilkan sekali; ganti lewat /admin/settings.)');
} else if (!existingUser) {
  console.log(`  ADMIN CREATED: email=${adminEmail} (password from ADMIN_PASSWORD env)`);
} else {
  console.log(`  ADMIN EXISTS: email=${adminEmail} (unchanged)`);
}
