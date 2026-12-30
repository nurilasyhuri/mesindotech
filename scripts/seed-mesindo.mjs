import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scryptSync } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { stripTypeScriptTypes } from 'node:module';

const sourceDir = process.env.MESINDO_SOURCE || '/home/ongki/Projects/mesindo-tekninesia';
const dbPath = resolve(process.env.DB_PATH || './data/mesindo.db');
mkdirSync(dirname(dbPath), { recursive: true });
const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'admin', created_at TEXT NOT NULL DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, csrf_token TEXT NOT NULL, expires_at INTEGER NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE);
  CREATE TABLE IF NOT EXISTS login_attempts (id INTEGER PRIMARY KEY AUTOINCREMENT, rate_key TEXT NOT NULL, created_at INTEGER NOT NULL);
  CREATE INDEX IF NOT EXISTS idx_login_attempts_key_time ON login_attempts(rate_key, created_at);
  CREATE TABLE IF NOT EXISTS categories (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL, short_desc TEXT NOT NULL DEFAULT '', intro TEXT NOT NULL DEFAULT '', image TEXT NOT NULL DEFAULT '/images/hero-industrial.webp', image_fit TEXT NOT NULL DEFAULT 'cover', alt TEXT NOT NULL DEFAULT '', seo_title TEXT NOT NULL DEFAULT '', seo_description TEXT NOT NULL DEFAULT '', sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, category_id INTEGER, location TEXT NOT NULL DEFAULT '10 Workshop Nasional', region_key TEXT NOT NULL DEFAULT 'nasional', unit TEXT NOT NULL DEFAULT 'Unit', min_order TEXT NOT NULL DEFAULT 'Sesuai proyek', availability TEXT NOT NULL DEFAULT 'Konfirmasi via RFQ', price_mode TEXT NOT NULL DEFAULT 'consult' CHECK(price_mode IN ('consult','fixed')), price_amount INTEGER, price_label TEXT NOT NULL DEFAULT 'Minta Penawaran', image TEXT NOT NULL DEFAULT '/images/hero-industrial.webp', image_fit TEXT NOT NULL DEFAULT 'cover' CHECK(image_fit IN ('cover','contain')), alt TEXT NOT NULL DEFAULT '', summary TEXT NOT NULL DEFAULT '', body_intro TEXT NOT NULL DEFAULT '', specs_json TEXT NOT NULL DEFAULT '[]', checklist_json TEXT NOT NULL DEFAULT '[]', faq_json TEXT NOT NULL DEFAULT '[]', internal_note TEXT NOT NULL DEFAULT '', wa_message TEXT NOT NULL DEFAULT '', seo_title TEXT NOT NULL DEFAULT '', seo_description TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published')), publish_at TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')), FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL);
  CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
  CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
  CREATE INDEX IF NOT EXISTS idx_products_updated ON products(updated_at);
  CREATE TABLE IF NOT EXISTS tags (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL, index_override TEXT NOT NULL DEFAULT 'auto' CHECK(index_override IN ('auto','index','noindex')));
  CREATE TABLE IF NOT EXISTS product_tags (product_id INTEGER NOT NULL, tag_id INTEGER NOT NULL, PRIMARY KEY (product_id, tag_id), FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE, FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE);
  CREATE TABLE IF NOT EXISTS articles (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, excerpt TEXT NOT NULL DEFAULT '', category_id INTEGER, image TEXT NOT NULL DEFAULT '/images/hero-industrial.webp', alt TEXT NOT NULL DEFAULT '', read_time TEXT NOT NULL DEFAULT '4 menit baca', sections_json TEXT NOT NULL DEFAULT '[]', seo_title TEXT NOT NULL DEFAULT '', seo_description TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published')), publish_at TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')), FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL);
  CREATE TABLE IF NOT EXISTS inquiries (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, phone TEXT NOT NULL, city TEXT NOT NULL DEFAULT '', subject TEXT NOT NULL DEFAULT '', message TEXT NOT NULL, product_slug TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','read','done')), created_at TEXT NOT NULL DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS internal_links (id INTEGER PRIMARY KEY AUTOINCREMENT, keyword TEXT NOT NULL UNIQUE, target_url TEXT NOT NULL, max_per_page INTEGER NOT NULL DEFAULT 1, is_active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS analytics_events (id INTEGER PRIMARY KEY AUTOINCREMENT, event_name TEXT NOT NULL, page_path TEXT NOT NULL DEFAULT '/', source TEXT NOT NULL DEFAULT 'direct', label TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')));
`);

// Safe additive RBAC migrations for existing DBs
const ensureCol = (table, col, def) => {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === col)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def};`);
};
ensureCol('users', 'status', "TEXT NOT NULL DEFAULT 'approved'");
ensureCol('users', 'phone', "TEXT NOT NULL DEFAULT ''");
ensureCol('users', 'company', "TEXT NOT NULL DEFAULT ''");
ensureCol('products', 'owner_id', 'INTEGER');
ensureCol('inquiries', 'user_id', 'INTEGER');

function slugify(s) {
  return String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 110);
}
function hashPassword(pw) {
  const salt = randomBytes(16).toString('hex');
  return `scrypt:${salt}:${scryptSync(pw, salt, 64).toString('hex')}`;
}
function unquote(s) {
  const t = String(s || '').trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1).replace(/\\"/g, '"').replace(/\\'/g, "'");
  }
  return t;
}
function parseFrontmatter(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return { data: {}, body: md };
  const lines = m[1].split(/\r?\n/);
  const data = {};
  let currentKey = null;
  for (const line of lines) {
    if (!line.trim()) continue;
    const arrMatch = line.match(/^\s+-\s+(.*)$/);
    if (arrMatch && currentKey) {
      if (!Array.isArray(data[currentKey])) data[currentKey] = [];
      data[currentKey].push(unquote(arrMatch[1]));
      continue;
    }
    const kv = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
    if (kv) {
      currentKey = kv[1];
      const val = kv[2].trim();
      if (val === '') {
        data[currentKey] = [];
      } else if (val.startsWith('[') && val.endsWith(']')) {
        data[currentKey] = val
          .slice(1, -1)
          .split(',')
          .map((x) => unquote(x))
          .filter(Boolean);
      } else {
        data[currentKey] = unquote(val);
      }
    }
  }
  return { data, body: m[2].trim() };
}
function stripMdLinks(s) {
  return s
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/`/g, '')
    .trim();
}
function resolveLocalImg(candidate, fallback = '/images/hero-industrial.webp') {
  if (!candidate || typeof candidate !== 'string') return fallback;
  if (!candidate.startsWith('/images/')) return fallback;
  const full = resolve('./public', candidate.replace(/^\/+/, ''));
  return existsSync(full) ? candidate : fallback;
}
function parseMdSections(body) {
  const sections = [];
  let cur = { heading: 'Ringkasan Teknis', paragraphs: [], bullets: [] };
  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line === '---' || line.startsWith('|') || line.startsWith('>')) continue;
    if (line.startsWith('## ')) {
      if (cur.paragraphs.length || cur.bullets.length) sections.push(cur);
      cur = { heading: stripMdLinks(line.slice(3)), paragraphs: [], bullets: [] };
    } else if (line.startsWith('### ')) {
      cur.paragraphs.push(stripMdLinks(line.slice(4)));
    } else if (/^[-*]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
      cur.bullets.push(stripMdLinks(line.replace(/^([-*]|\d+\.)\s+/, '')));
    } else {
      cur.paragraphs.push(stripMdLinks(line));
    }
  }
  if (cur.paragraphs.length || cur.bullets.length) sections.push(cur);
  return sections.slice(0, 6);
}

// 1. Settings (exact real data from companyInfo.ts)
const settingsDefaults = {
  brand: 'MESINDO TEKNISIA',
  tagline: 'Jasa Repair, Rewinding & Overhaul Motor Listrik Industri di Indonesia',
  hero_badge: 'PT MESINDO TEKNISIA · EST. 1994',
  hero_title: 'Repair, Rewinding & Overhaul Mesin Industri Presisi',
  hero_subtitle:
    'Fasilitas 25.000 m² dengan High Speed Balancing 150 Ton, VPI Chamber, CNC Machining, serta dukungan 10 workshop nasional berstandar ISO & IEEE.',
  site_url: process.env.SITE_URL || 'http://127.0.0.1:4323',
  phone_display: '0851-8300-2070',
  whatsapp_number: '6285183002070',
  email: 'sales@mesindoteknisia.com',
  address: 'Jakarta Utara, DKI Jakarta (10 Workshop Nasional)',
  pilot_region: '10 Workshop Nasional',
  footer_note:
    'PT Mesindo Teknisia — Spesialis repair, rewinding, overhaul, balancing & machining industri sejak 1994. ISO 9001:2015 · ISO 14001:2015 · ISO 45001:2018.',
  copyright_label: 'PT Mesindo Teknisia · Hybrid Platform',
  color_primary: '#c2410c',
  color_primary_dark: '#020617',
  color_accent: '#ea580c',
  seo_strict_mode: 'strict',
  min_tag_index_count: '2',
  schema_org_type: 'Organization',
  schema_legal_name: 'PT Mesindo Teknisia',
  schema_price_currency: 'IDR',
  schema_area_served: 'ID',
  schema_contact_type: 'sales',
  schema_same_as: '',
  theme_preset: 'industrial-dark',
  enable_rfq_cart: '1',
  enable_mobile_bar: '1',
  enable_trust_strip: '1',
  about_lead:
    'PT Mesindo Teknisia berdiri sejak 1994 melayani repair, rewinding, overhaul, testing, balancing, machining, dan engineering mesin industri di seluruh Indonesia.',
  about_body:
    'Dengan jaringan 10 workshop nasional dan area fasilitas total 25.000 m² (10.000 m² indoor + 15.000 m² outdoor), tim kami menangani motor listrik LV/HV, generator, power transformer, turbin rotor, gearbox, serta peralatan marine & alat berat.\n\nSeluruh pekerjaan mengacu pada standar IEEE, IEC, EASA, ANSI/NEMA, API, serta sertifikasi ISO 9001:2015, ISO 14001:2015, dan ISO 45001:2018.',
  contact_lead:
    'Siapkan data nameplate unit (kW/MW, Volt, RPM, tipe kerusakan) atau daftar kebutuhan sparepart untuk estimasi teknis dan penawaran tertulis dari tim engineering.',
};
const setStmt = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
for (const [k, v] of Object.entries(settingsDefaults)) setStmt.run(k, v);

// 2. Categories
const categories = [
  {
    slug: 'electrical-rotating',
    name: 'Electrical Rotating',
    short_desc: 'Rewinding & overhaul Electro Motor LV/HV, Generator, Coil Manufacturing & Testing.',
    intro: 'Layanan repair, rewinding, overhaul, pengujian diagnostik, dan pembuatan coil untuk mesin listrik berputar standar IEEE & EASA.',
    image: '/images/gallery-rewind-rotor.webp',
    alt: 'Rewinding dan overhaul rotor motor listrik industri Mesindo Teknisia',
  },
  {
    slug: 'mechanical-machining',
    name: 'Mechanical & Machining',
    short_desc: 'High Speed Balancing 150 Ton, CNC Lathe 15m, Vertical Lathe 6.7m & Overhaul.',
    intro: 'Solusi rekondisi mekanikal presisi, balancing rotor kecepatan tinggi, bubut berat, metal spraying, dan overhaul alat berat.',
    image: '/images/gallery-balancing-rotor.webp',
    alt: 'Dynamic balancing rotor industri di workshop Mesindo Teknisia',
  },
  {
    slug: 'power-transformer',
    name: 'Transformer & Power',
    short_desc: 'Service & pengadaan Trafo, purifikasi oli, Panel Cubicle 20 kV, dan Genset.',
    intro: 'Perawatan, rekondisi, pengujian, dan pengadaan power transformer, cubicle tegangan menengah, serta genset industri bergaransi.',
    image: '/images/gallery-transformer-overhaul.webp',
    alt: 'Overhaul dan pengujian transformer industri Mesindo Teknisia',
  },
  {
    slug: 'marine-engineering',
    name: 'Marine Engineering',
    short_desc: 'Overhaul mesin kapal, generator kapal, motor bow thruster & turbocharger.',
    intro: 'Dukungan perbaikan dan overhaul sistem kelistrikan maupun mekanikal armada kapal, tugboat, dan offshore vessel.',
    image: '/images/service-mesin-kapal.webp',
    alt: 'Layanan overhaul mesin dan peralatan kapal marine engineering',
  },
  {
    slug: 'sparepart-motor',
    name: 'Sparepart Motor Listrik',
    short_desc: 'Bearing, oil seal, V-ring, cooling fan, kawat tembaga enamel & material isolasi.',
    intro: 'Pengadaan suku cadang mekanikal, material rewinding Class H, dan komponen terminal untuk kebutuhan overhaul motor industri.',
    image: '/images/spareparts/bearing-motor.webp',
    image_fit: 'contain',
    alt: 'Katalog sparepart dan material overhaul motor listrik industri',
  },
];

const catStmt = db.prepare(`
  INSERT INTO categories (slug, name, short_desc, intro, image, image_fit, alt, seo_title, seo_description, sort_order)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(slug) DO UPDATE SET name = excluded.name, short_desc = excluded.short_desc, intro = excluded.intro, image = excluded.image, alt = excluded.alt
`);
const catId = new Map();
categories.forEach((c, idx) => {
  catStmt.run(c.slug, c.name, c.short_desc, c.intro, c.image, c.image_fit || 'cover', c.alt, `${c.name} — PT Mesindo Teknisia`, c.short_desc, idx + 1);
  catId.set(c.slug, db.prepare('SELECT id FROM categories WHERE slug = ?').get(c.slug).id);
});

const findTag = db.prepare('SELECT id FROM tags WHERE slug = ?');
const insTag = db.prepare('INSERT INTO tags (slug, name) VALUES (?, ?)');
const linkTag = db.prepare('INSERT OR IGNORE INTO product_tags (product_id, tag_id) VALUES (?, ?)');
const prodStmt = db.prepare(`
  INSERT INTO products (
    slug, title, category_id, location, region_key, unit, min_order, availability,
    price_mode, price_amount, price_label, image, image_fit, alt, summary, body_intro,
    specs_json, checklist_json, faq_json, wa_message, seo_title, seo_description, status,
    created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'consult', NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', date('now'), date('now'))
  ON CONFLICT(slug) DO NOTHING
`);

function mapLayananCategory(slug, rawCat) {
  if (slug.includes('kapal')) return 'marine-engineering';
  if (slug.includes('trafo') || slug.includes('transformer') || slug.includes('genset')) return 'power-transformer';
  if (slug.includes('sparepart')) return 'sparepart-motor';
  if (rawCat === 'balancing' || rawCat === 'machining' || rawCat === 'mechanical') return 'mechanical-machining';
  return 'electrical-rotating';
}

// 3. Seed 16 Layanan from real Markdown files
const layananDir = join(sourceDir, 'src/content/layanan');
let newProducts = 0;
for (const file of readdirSync(layananDir).filter((f) => f.endsWith('.md')).sort()) {
  const slug = file.replace(/\.md$/, '');
  const raw = readFileSync(join(layananDir, file), 'utf8');
  const { data, body } = parseFrontmatter(raw);
  const title = data.title || slug;
  const catSlug = mapLayananCategory(slug, data.category);
  const img = resolveLocalImg(data.thumbnail || data.heroImage, '/images/hero-industrial.webp');
  const specs = (Array.isArray(data.keySpecs) ? data.keySpecs : []).map((s, i) => {
    const idx = s.indexOf(':');
    return idx > -1 ? { label: s.slice(0, idx).trim(), value: s.slice(idx + 1).trim() } : { label: `Parameter ${i + 1}`, value: s };
  });
  if (Array.isArray(data.standards) && data.standards.length > 0) {
    specs.push({ label: 'Standar Acuan', value: data.standards.slice(0, 3).join('; ') });
  }
  const checklist = [
    ...(Array.isArray(data.subServices) ? data.subServices.slice(0, 4).map((s) => `Lingkup tersedia: ${s}`) : []),
    'Siapkan data nameplate unit, kapasitas (kW/MW/kVA), dan foto kondisi lapangan.',
  ];
  const faq = [
    {
      q: `Apakah ${data.shortTitle || title} dapat dikerjakan on-site?`,
      a: 'Pekerjaan inspeksi awal, pengujian, dan assessment tertentu dapat dijadwalkan on-site sesuai lokasi pabrik serta kondisi teknis unit.',
    },
    {
      q: 'Bagaimana alur permintaan penawaran resmi (RFQ)?',
      a: 'Tambahkan layanan ini ke Daftar RFQ atau kirim data nameplate via WhatsApp 0851-8300-2070 agar tim engineering menyusun estimasi teknis dan jadwal.',
    },
    {
      q: 'Apakah tersedia laporan hasil uji & garansi pekerjaan?',
      a: 'Setiap pekerjaan melalui tahap final test bench dengan laporan pengujian teknis dan ketentuan garansi sesuai kontrak kerja tertulis.',
    },
  ];
  const firstPara = stripMdLinks(
    body
      .split(/\r?\n\r?\n/)
      .find((p) => p.trim() && !p.trim().startsWith('#') && !p.trim().startsWith('-') && !/^\d+\./.test(p.trim())) ||
      data.description ||
      '',
  );

  const res = prodStmt.run(
    slug,
    data.shortTitle ? `${data.shortTitle} — ${title.split('—')[0].trim()}`.slice(0, 95) : title,
    catId.get(catSlug) ?? null,
    '10 Workshop Nasional',
    'nasional',
    'Unit / Proyek',
    'Sesuai scope kerja',
    'Siap Konsultasi RFQ',
    'Minta Penawaran',
    img,
    slug.includes('sparepart') ? 'contain' : 'cover',
    title,
    data.description || firstPara,
    firstPara || data.description || '',
    JSON.stringify(specs),
    JSON.stringify(checklist),
    JSON.stringify(faq),
    `Halo Mesindo Teknisia, saya ingin konsultasi & RFQ untuk layanan ${title}. Mohon info jadwal dan estimasi biaya.`,
    `${title} — Mesindo Teknisia`.slice(0, 68),
    (data.description || firstPara).slice(0, 155),
  );
  if (res.changes > 0) {
    newProducts++;
    const pid = Number(res.lastInsertRowid);
    const catName = categories.find((c) => c.slug === catSlug)?.name || 'Industri';
    const tags = [catName, 'Jasa Industri', ...(Array.isArray(data.applicableIndustries) ? data.applicableIndustries.slice(0, 2) : [])];
    for (const tName of [...new Set(tags.filter(Boolean))]) {
      const tSlug = slugify(tName);
      if (!tSlug) continue;
      let tr = findTag.get(tSlug);
      if (!tr) tr = { id: Number(insTag.run(tSlug, tName).lastInsertRowid) };
      linkTag.run(pid, tr.id);
    }
  }
}

// 4. Seed 9 Spareparts from src/data/spareparts.ts
const spRaw = readFileSync(join(sourceDir, 'src/data/spareparts.ts'), 'utf8');
const spJs = stripTypeScriptTypes(spRaw, { mode: 'strip' });
const { SPAREPARTS_CATALOG } = await import(`data:text/javascript;base64,${Buffer.from(spJs, 'utf8').toString('base64')}`);
for (const sp of SPAREPARTS_CATALOG) {
  const img = resolveLocalImg(sp.image, '/images/spareparts/bearing-motor.webp');
  const specs = (sp.specs || []).map((s, i) => {
    const idx = s.indexOf(':');
    return idx > -1 ? { label: s.slice(0, idx).trim(), value: s.slice(idx + 1).trim() } : { label: `Spesifikasi ${i + 1}`, value: s };
  });
  const res = prodStmt.run(
    sp.id,
    sp.name,
    catId.get('sparepart-motor') ?? null,
    'Pengiriman Seluruh Indonesia',
    'nasional',
    'Pcs / Set',
    'Sesuai kebutuhan',
    sp.inStock ? 'Konfirmasi stok via RFQ' : 'Indent',
    'Minta Penawaran',
    img,
    'contain',
    sp.name,
    sp.shortDesc,
    sp.description,
    JSON.stringify(specs),
    JSON.stringify([
      'Sebutkan tipe/frame motor listrik dan spesifikasi eksisting.',
      'Tentukan jumlah kebutuhan (pcs/set) dan alamat pabrik pengiriman.',
    ]),
    JSON.stringify([
      {
        q: `Apakah ${sp.name} tersedia untuk pengiriman luar kota?`,
        a: 'Pengiriman tersedia ke seluruh Indonesia melalui jaringan workshop nasional dan ekspedisi industri.',
      },
      {
        q: 'Bagaimana mengecek kecocokan sparepart?',
        a: 'Kirimkan foto nameplate motor dan ukuran dimensi komponen lama saat mengajukan RFQ.',
      },
    ]),
    `Halo Mesindo Teknisia, saya butuh penawaran sparepart ${sp.name}. Mohon info stok dan harga.`,
    `${sp.name} — Mesindo Teknisia`,
    sp.shortDesc,
  );
  if (res.changes > 0) {
    newProducts++;
    const pid = Number(res.lastInsertRowid);
    for (const tName of ['Sparepart Motor Listrik', sp.category]) {
      const tSlug = slugify(tName);
      if (!tSlug) continue;
      let tr = findTag.get(tSlug);
      if (!tr) tr = { id: Number(insTag.run(tSlug, tName).lastInsertRowid) };
      linkTag.run(pid, tr.id);
    }
  }
}

// 5. Seed 12 Articles with guaranteed valid local WebP images
const artFallbackBySlug = (slug) => {
  if (slug.includes('balancing')) return '/images/gallery-balancing-rotor.webp';
  if (slug.includes('trafo') || slug.includes('genset')) return '/images/gallery-transformer-overhaul.webp';
  if (slug.includes('kapal') || slug.includes('marine')) return '/images/service-generator-kapal.webp';
  if (slug.includes('alat-berat')) return '/images/jasa-overhaul-mesin-alat-berat.webp';
  if (slug.includes('rewinding') || slug.includes('motor')) return '/images/gallery-rewind-rotor.webp';
  if (slug.includes('gearbox')) return '/images/service-mechanical.webp';
  if (slug.includes('bubut') || slug.includes('machining') || slug.includes('thermal') || slug.includes('conveyor') || slug.includes('tangki')) {
    return '/images/facility-lathe-real.webp';
  }
  return '/images/hero-industrial.webp';
};

const artStmt = db.prepare(`
  INSERT INTO articles (slug, title, excerpt, category_id, image, alt, read_time, sections_json, seo_title, seo_description, status, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', date('now'), date('now'))
  ON CONFLICT(slug) DO NOTHING
`);
const artikelDir = join(sourceDir, 'src/content/artikel');
let newArticles = 0;
for (const file of readdirSync(artikelDir).filter((f) => f.endsWith('.md')).sort()) {
  const slug = file.replace(/\.md$/, '');
  const raw = readFileSync(join(artikelDir, file), 'utf8');
  const { data, body } = parseFrontmatter(raw);
  const img = resolveLocalImg(data.heroImage, artFallbackBySlug(slug));
  const sections = parseMdSections(body);
  const cSlug = slug.includes('trafo')
    ? 'power-transformer'
    : slug.includes('kapal')
      ? 'marine-engineering'
      : slug.includes('rewinding')
        ? 'electrical-rotating'
        : 'mechanical-machining';
  const res = artStmt.run(
    slug,
    data.title || slug,
    data.description || '',
    catId.get(cSlug) ?? null,
    img,
    data.title || slug,
    '5 menit baca',
    JSON.stringify(sections),
    `${data.title || slug} — Mesindo Teknisia`.slice(0, 68),
    (data.description || '').slice(0, 155),
  );
  if (res.changes > 0) newArticles++;
}

// 6. Starter internal link rules
const ilStmt = db.prepare('INSERT OR IGNORE INTO internal_links (keyword, target_url, max_per_page, is_active) VALUES (?, ?, 1, 1)');
ilStmt.run('rewinding', '/produk/electro-motor');
ilStmt.run('dynamic balancing', '/produk/high-speed-balancing');
ilStmt.run('transformer', '/kategori/power-transformer');
ilStmt.run('sparepart', '/kategori/sparepart-motor');

// 7. Admin user
const adminEmail = (process.env.ADMIN_EMAIL || 'admin@mesindoteknisia.com').trim().toLowerCase();
const existingUser = db.prepare('SELECT id FROM users WHERE lower(email) = lower(?)').get(adminEmail);
let genPw = null;
if (!existingUser) {
  const pw = process.env.ADMIN_PASSWORD || (genPw = randomBytes(12).toString('base64url'));
  db.prepare('INSERT INTO users (email, name, password_hash, role) VALUES (?, ?, ?, ?)').run(
    adminEmail,
    'Administrator Mesindo',
    hashPassword(pw),
    'admin',
  );
}

console.log(`Seed complete: db=${dbPath}`);
console.log(`  categories=${categories.length}, new_products=${newProducts}, new_articles=${newArticles}`);
if (genPw) console.log(`  ADMIN CREATED: email=${adminEmail} password=${genPw}`);
else console.log(`  ADMIN READY: email=${adminEmail}`);

// 8. Demo approved Member account (idempotent)
const memberEmail = (process.env.MEMBER_EMAIL || 'member@mesindoteknisia.com').trim().toLowerCase();
const existingMember = db.prepare('SELECT id FROM users WHERE lower(email) = lower(?)').get(memberEmail);
let memberPw = null;
let memberId = existingMember?.id;
if (!existingMember) {
  const pw = process.env.MEMBER_PASSWORD || (memberPw = randomBytes(12).toString('base64url'));
  const info = db
    .prepare(
      `INSERT INTO users (email, name, password_hash, role, status, company, phone)
       VALUES (?, ?, ?, 'member', 'approved', ?, ?)`,
    )
    .run(memberEmail, 'Mitra Demo Engineering', hashPassword(pw), 'CV Mitra Teknik Mandiri', '0812-3456-7890');
  memberId = Number(info.lastInsertRowid);
}
if (memberId) {
  const sampleCount = db.prepare('SELECT COUNT(*) AS c FROM products WHERE owner_id = ?').get(memberId).c;
  if (sampleCount === 0) {
    db.prepare(
      `INSERT INTO products (
        slug, title, category_id, location, region_key, unit, min_order, availability,
        price_mode, price_amount, price_label, image, image_fit, alt, summary, body_intro,
        status, owner_id, created_at, updated_at
      ) VALUES (?, ?, ?, ?, 'sidoarjo', 'Unit', '1 Unit', 'Konfirmasi via RFQ', 'consult', NULL, 'Minta Penawaran', '/images/facility-lathe-real.webp', 'cover', ?, ?, ?, 'draft', ?, date('now'), date('now'))`,
    ).run(
      'pengajuan-bubut-poros-sidoarjo-demo',
      'Jasa Bubut Poros Pompa Industri (Contoh Pengajuan Member)',
      catId.get('mechanical-machining') ?? null,
      'Sidoarjo, Jawa Timur',
      'Jasa Bubut Poros Pompa Industri',
      'Contoh listing milik akun member yang berstatus draft menunggu review admin.',
      'Listing ini dibuat oleh akun mitra demo untuk memperlihatkan alur pengajuan produk & moderasi admin.',
      memberId,
    );
  }
  const rfqCount = db.prepare('SELECT COUNT(*) AS c FROM inquiries WHERE user_id = ?').get(memberId).c;
  if (rfqCount === 0) {
    db.prepare(
      `INSERT INTO inquiries (name, phone, city, subject, message, status, user_id)
       VALUES ('Mitra Demo Engineering', '0812-3456-7890', 'Sidoarjo', 'Rewinding Motor 160 kW (Demo Member)', 'Mohon estimasi biaya rewinding motor induksi 160 kW, 380V, 1480 RPM.', 'read', ?)`,
    ).run(memberId);
  }
}
if (memberPw) console.log(`  MEMBER CREATED: email=${memberEmail} password=${memberPw}`);
else console.log(`  MEMBER READY: email=${memberEmail}`);
