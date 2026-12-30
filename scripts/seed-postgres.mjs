import { randomBytes, scryptSync } from 'node:crypto';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import pg from 'pg';

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

async function openTarget() {
  const url = (process.env.DATABASE_URL || process.env.POSTGRES_URL || '').trim();
  if (url) {
    const isLocal = url.includes('127.0.0.1') || url.includes('localhost');
    const pool = new pg.Pool({
      connectionString: url,
      ...(isLocal || url.includes('sslmode=disable') ? {} : { ssl: { rejectUnauthorized: true } }),
    });
    return {
      mode: 'postgres',
      async query(sql, params = []) {
        return pool.query(sql, params);
      },
      async exec(sql) {
        await pool.query(sql);
      },
      async close() {
        await pool.end();
      },
    };
  }
  const { PGlite } = await import('@electric-sql/pglite');
  const dir = resolve(process.env.PGLITE_DIR || './data/pglite');
  mkdirSync(dir, { recursive: true });
  const db = new PGlite(dir);
  await db.waitReady;
  return {
    mode: `pglite (${dir})`,
    async query(sql, params = []) {
      return db.query(sql, params);
    },
    async exec(sql) {
      await db.exec(sql);
    },
    async close() {
      await db.close();
    },
  };
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin','member')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','suspended')),
  phone TEXT NOT NULL DEFAULT '',
  company TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  csrf_token TEXT NOT NULL,
  expires_at BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS login_attempts (
  id SERIAL PRIMARY KEY,
  rate_key TEXT NOT NULL,
  created_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_login_attempts_key_time ON login_attempts(rate_key, created_at);
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  short_desc TEXT NOT NULL DEFAULT '',
  intro TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '/images/hero-industrial.webp',
  image_fit TEXT NOT NULL DEFAULT 'cover',
  alt TEXT NOT NULL DEFAULT '',
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category_id INT REFERENCES categories(id) ON DELETE SET NULL,
  owner_id INT REFERENCES users(id) ON DELETE SET NULL,
  location TEXT NOT NULL DEFAULT 'Layanan Industri Nasional',
  region_key TEXT NOT NULL DEFAULT 'nasional',
  unit TEXT NOT NULL DEFAULT 'Unit',
  min_order TEXT NOT NULL DEFAULT 'Sesuai proyek',
  availability TEXT NOT NULL DEFAULT 'Konfirmasi via RFQ',
  price_mode TEXT NOT NULL DEFAULT 'consult' CHECK (price_mode IN ('consult','fixed')),
  price_amount BIGINT,
  price_label TEXT NOT NULL DEFAULT 'Minta Penawaran',
  image TEXT NOT NULL DEFAULT '/images/hero-industrial.webp',
  image_fit TEXT NOT NULL DEFAULT 'cover' CHECK (image_fit IN ('cover','contain')),
  alt TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  body_intro TEXT NOT NULL DEFAULT '',
  specs_json TEXT NOT NULL DEFAULT '[]',
  checklist_json TEXT NOT NULL DEFAULT '[]',
  faq_json TEXT NOT NULL DEFAULT '[]',
  internal_note TEXT NOT NULL DEFAULT '',
  review_note TEXT NOT NULL DEFAULT '',
  wa_message TEXT NOT NULL DEFAULT '',
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  publish_at TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT to_char(CURRENT_DATE, 'YYYY-MM-DD'),
  updated_at TEXT NOT NULL DEFAULT to_char(CURRENT_DATE, 'YYYY-MM-DD')
);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_updated ON products(updated_at);
CREATE TABLE IF NOT EXISTS tags (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  index_override TEXT NOT NULL DEFAULT 'auto' CHECK (index_override IN ('auto','index','noindex'))
);
CREATE TABLE IF NOT EXISTS product_tags (
  product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  tag_id INT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (product_id, tag_id)
);
CREATE TABLE IF NOT EXISTS articles (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  category_id INT REFERENCES categories(id) ON DELETE SET NULL,
  owner_id INT REFERENCES users(id) ON DELETE SET NULL,
  review_note TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '/images/hero-industrial.webp',
  alt TEXT NOT NULL DEFAULT '',
  read_time TEXT NOT NULL DEFAULT '3 menit baca',
  sections_json TEXT NOT NULL DEFAULT '[]',
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  publish_at TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT to_char(CURRENT_DATE, 'YYYY-MM-DD'),
  updated_at TEXT NOT NULL DEFAULT to_char(CURRENT_DATE, 'YYYY-MM-DD')
);
CREATE TABLE IF NOT EXISTS inquiries (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  product_slug TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','read','done')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS internal_links (
  id SERIAL PRIMARY KEY,
  keyword TEXT NOT NULL UNIQUE,
  target_url TEXT NOT NULL,
  max_per_page INT NOT NULL DEFAULT 1,
  is_active INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS analytics_events (
  id SERIAL PRIMARY KEY,
  event_name TEXT NOT NULL,
  page_path TEXT NOT NULL DEFAULT '/',
  source TEXT NOT NULL DEFAULT 'direct',
  label TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
`;

const target = await openTarget();
console.log(`Seeding target: ${target.mode}`);
await target.exec(SCHEMA_SQL);

const adminEmail = (process.env.ADMIN_EMAIL || 'admin@mesindoteknisia.com').trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD || '';
if (!adminPassword || adminPassword.length < 10) {
  console.error('Set ADMIN_PASSWORD (min 10 chars) before running seed:pg.');
  await target.close();
  process.exit(1);
}

const existingAdmin = await target.query('SELECT id FROM users WHERE lower(email) = lower($1)', [adminEmail]);
if (existingAdmin.rows.length === 0) {
  await target.query(
    `INSERT INTO users (email, name, password_hash, role, status, company)
     VALUES ($1, 'Owner Admin', $2, 'admin', 'approved', 'MESINDOTECH')`,
    [adminEmail, hashPassword(adminPassword)],
  );
  console.log(`Created admin user: ${adminEmail}`);
}

const sqlitePath = resolve(process.env.SOURCE_SQLITE || './data/mesindo.db');
if (existsSync(sqlitePath)) {
  const { DatabaseSync } = await import('node:sqlite');
  const src = new DatabaseSync(sqlitePath, { readOnly: true });

  for (const r of src.prepare('SELECT key, value FROM settings').all()) {
    await target.query(
      'INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value',
      [r.key, r.value],
    );
  }

  const catMap = new Map();
  for (const c of src.prepare('SELECT * FROM categories ORDER BY id').all()) {
    const res = await target.query(
      `INSERT INTO categories (slug, name, short_desc, intro, image, image_fit, alt, seo_title, seo_description, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [c.slug, c.name, c.short_desc, c.intro, c.image, c.image_fit, c.alt, c.seo_title, c.seo_description, c.sort_order],
    );
    catMap.set(c.id, Number(res.rows[0].id));
  }

  const prodMap = new Map();
  for (const p of src.prepare('SELECT * FROM products ORDER BY id').all()) {
    const res = await target.query(
      `INSERT INTO products (
         slug, title, category_id, location, region_key, unit, min_order, availability,
         price_mode, price_amount, price_label, image, image_fit, alt, summary, body_intro,
         specs_json, checklist_json, faq_json, internal_note, review_note, wa_message,
         seo_title, seo_description, status, publish_at, created_at, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28)
       ON CONFLICT (slug) DO NOTHING
       RETURNING id`,
      [
        p.slug, p.title, catMap.get(p.category_id) ?? null, p.location, p.region_key, p.unit, p.min_order, p.availability,
        p.price_mode, p.price_amount, p.price_label, p.image, p.image_fit, p.alt, p.summary, p.body_intro,
        p.specs_json, p.checklist_json, p.faq_json, p.internal_note || '', p.review_note || '', p.wa_message || '',
        p.seo_title || '', p.seo_description || '', p.status, p.publish_at || '', p.created_at, p.updated_at,
      ],
    );
    if (res.rows[0]) prodMap.set(p.id, Number(res.rows[0].id));
  }

  const tagMap = new Map();
  for (const t of src.prepare('SELECT * FROM tags ORDER BY id').all()) {
    const res = await target.query(
      `INSERT INTO tags (slug, name, index_override) VALUES ($1,$2,$3)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [t.slug, t.name, t.index_override],
    );
    tagMap.set(t.id, Number(res.rows[0].id));
  }

  for (const pt of src.prepare('SELECT product_id, tag_id FROM product_tags').all()) {
    const pid = prodMap.get(pt.product_id);
    const tid = tagMap.get(pt.tag_id);
    if (pid && tid) {
      await target.query('INSERT INTO product_tags (product_id, tag_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [pid, tid]);
    }
  }

  for (const a of src.prepare('SELECT * FROM articles ORDER BY id').all()) {
    await target.query(
      `INSERT INTO articles (
         slug, title, excerpt, category_id, image, alt, read_time, sections_json,
         seo_title, seo_description, status, publish_at, review_note, created_at, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
       ON CONFLICT (slug) DO NOTHING`,
      [
        a.slug, a.title, a.excerpt, catMap.get(a.category_id) ?? null, a.image, a.alt, a.read_time, a.sections_json,
        a.seo_title || '', a.seo_description || '', a.status, a.publish_at || '', a.review_note || '', a.created_at, a.updated_at,
      ],
    );
  }

  for (const il of src.prepare('SELECT * FROM internal_links ORDER BY id').all()) {
    await target.query(
      `INSERT INTO internal_links (keyword, target_url, max_per_page, is_active)
       VALUES ($1,$2,$3,$4) ON CONFLICT (keyword) DO NOTHING`,
      [il.keyword, il.target_url, il.max_per_page, il.is_active],
    );
  }

  console.log(`Copied from SQLite: ${catMap.size} categories, ${prodMap.size} products, ${tagMap.size} tags`);
  src.close();
}

await target.close();
console.log('Seed complete.');
