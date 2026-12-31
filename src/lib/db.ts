import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomBytes, scryptSync } from 'node:crypto';
import pg from 'pg';
import { PKP_ARTICLES, PKP_CATALOG_VERSION, PKP_CATEGORIES, PKP_INTERNAL_LINKS, PKP_PRODUCTS } from './pkp-catalog';

// Keep DATE/TIMESTAMPTZ/INT8 consistent across pg and PGlite
pg.types.setTypeParser(20, (v: string) => Number(v)); // INT8 / BIGINT / COUNT(*)
pg.types.setTypeParser(1082, (v: string) => v); // DATE -> 'YYYY-MM-DD'
pg.types.setTypeParser(1114, (v: string) => new Date(v).toISOString()); // TIMESTAMP
pg.types.setTypeParser(1184, (v: string) => new Date(v).toISOString()); // TIMESTAMPTZ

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
  auto_daily_article: string; // '1' | '0' (default '1' enabled via Vercel Cron 08:00 WIB)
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
  site_url: process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://127.0.0.1:4323'),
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
  auto_daily_article: '1',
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
  publish_at?: string;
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

export interface DbTx {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<{ rows: T[]; rowCount: number }>;
  queryOne<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T | null>;
  execute(sql: string, params?: unknown[]): Promise<{ rowCount: number }>;
}

interface RawDriver {
  query(sql: string, params?: unknown[]): Promise<{ rows: Record<string, unknown>[]; affectedRows?: number; rowCount?: number | null }>;
  exec(sql: string): Promise<void>;
  withTransaction<T>(fn: (tx: DbTx) => Promise<T>): Promise<T>;
}

function normalizeValue(val: unknown): unknown {
  if (val instanceof Date) return val.toISOString();
  if (typeof val === 'bigint') return Number(val);
  return val;
}

function normalizeRows<T>(rows: Record<string, unknown>[]): T[] {
  return rows.map((row) => {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(row)) {
      out[k] = normalizeValue(v);
    }
    return out as T;
  });
}

function getDatabaseUrl(): string {
  return (process.env.DATABASE_URL || process.env.POSTGRES_URL || '').trim();
}

let driverPromise: Promise<RawDriver> | null = null;
let schemaReadyPromise: Promise<void> | null = null;

async function createDriver(): Promise<RawDriver> {
  const url = getDatabaseUrl();
  if (url) {
    const isLocal = url.includes('127.0.0.1') || url.includes('localhost');
    const pool = new pg.Pool({
      connectionString: url,
      max: Number(process.env.PG_POOL_MAX || 5),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
      ...(isLocal || url.includes('sslmode=disable') ? {} : { ssl: { rejectUnauthorized: true } }),
    });
    return {
      async query(sql, params) {
        const res = await pool.query(sql, params as unknown[]);
        return { rows: res.rows as Record<string, unknown>[], rowCount: res.rowCount ?? 0 };
      },
      async exec(sql) {
        await pool.query(sql);
      },
      async withTransaction(fn) {
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          const tx: DbTx = {
            async query<T>(sql: string, params?: unknown[]) {
              const r = await client.query(sql, params as unknown[]);
              return { rows: normalizeRows<T>(r.rows as Record<string, unknown>[]), rowCount: r.rowCount ?? 0 };
            },
            async queryOne<T>(sql: string, params?: unknown[]) {
              const r = await client.query(sql, params as unknown[]);
              return r.rows.length > 0 ? normalizeRows<T>([r.rows[0] as Record<string, unknown>])[0] : null;
            },
            async execute(sql: string, params?: unknown[]) {
              const r = await client.query(sql, params as unknown[]);
              return { rowCount: r.rowCount ?? 0 };
            },
          };
          const out = await fn(tx);
          await client.query('COMMIT');
          return out;
        } catch (err) {
          await client.query('ROLLBACK');
          throw err;
        } finally {
          client.release();
        }
      },
    };
  }

  // Never attempt local PGlite WASM on Vercel serverless
  if (process.env.VERCEL === '1') {
    throw new Error('DATABASE_URL belum diset. Tambahkan Neon/Supabase PostgreSQL di Vercel Storage → Environment Variables.');
  }

  // Dev/test fallback only: load PGlite dynamically so Vercel serverless bundles exclude WASM
  const pglitePkg = ['@electric-sql', 'pglite'].join('/');
  const mod = (await import(/* @vite-ignore */ pglitePkg)) as {
    PGlite: new (dataDir?: string) => {
      waitReady: Promise<void>;
      query(sql: string, params?: unknown[]): Promise<{ rows: Record<string, unknown>[]; affectedRows?: number }>;
      exec(sql: string): Promise<void>;
    };
  };
  const dataDir = process.env.PGLITE_DIR === 'memory://' ? undefined : resolve(process.env.PGLITE_DIR || './data/pglite');
  if (dataDir) mkdirSync(dataDir, { recursive: true });
  const pgLite = new mod.PGlite(dataDir);
  await pgLite.waitReady;

  return {
    async query(sql, params) {
      const res = await pgLite.query(sql, params);
      return { rows: res.rows, rowCount: res.affectedRows ?? res.rows.length };
    },
    async exec(sql) {
      await pgLite.exec(sql);
    },
    async withTransaction(fn) {
      await pgLite.exec('BEGIN');
      try {
        const tx: DbTx = {
          async query<T>(sql: string, params?: unknown[]) {
            const r = await pgLite.query(sql, params);
            return { rows: normalizeRows<T>(r.rows), rowCount: r.affectedRows ?? r.rows.length };
          },
          async queryOne<T>(sql: string, params?: unknown[]) {
            const r = await pgLite.query(sql, params);
            return r.rows.length > 0 ? normalizeRows<T>([r.rows[0]])[0] : null;
          },
          async execute(sql: string, params?: unknown[]) {
            const r = await pgLite.query(sql, params);
            return { rowCount: r.affectedRows ?? 0 };
          },
        };
        const out = await fn(tx);
        await pgLite.exec('COMMIT');
        return out;
      } catch (err) {
        await pgLite.exec('ROLLBACK');
        throw err;
      }
    },
  };
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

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
CREATE INDEX IF NOT EXISTS idx_analytics_event_time ON analytics_events(event_name, created_at);
`;

async function getDriver(): Promise<RawDriver> {
  if (!driverPromise) {
    driverPromise = createDriver().catch((err) => {
      driverPromise = null;
      throw err;
    });
  }
  const drv = await driverPromise;
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await drv.exec(SCHEMA_SQL);
      for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
        await drv.query(
          'INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING',
          [k, v],
        );
      }
      // Safe zero-shell owner bootstrap on fresh Postgres deploy when env vars are set
      const bootEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
      const bootPassword = process.env.ADMIN_PASSWORD || '';
      if (bootEmail && bootPassword.length >= 10) {
        const cntRes = await drv.query("SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin'");
        const adminCnt = Number((cntRes.rows[0] as { cnt?: unknown })?.cnt || 0);
        if (adminCnt === 0) {
          const salt = randomBytes(16).toString('hex');
          const hash = `scrypt:${salt}:${scryptSync(bootPassword, salt, 64).toString('hex')}`;
          await drv.query(
            `INSERT INTO users (email, name, password_hash, role, status, company)
             VALUES ($1, $2, $3, 'admin', 'approved', 'MESINDOTECH')
             ON CONFLICT (email) DO NOTHING`,
            [bootEmail, 'Owner Admin', hash],
          );
        }
      }

      // Versioned idempotent PKP catalog upsert (preserves users, sessions, inquiries, analytics, site_url, and intern-owned drafts)
      const pkpRes = await drv.query("SELECT value FROM settings WHERE key = 'pkp_catalog_version'");
      const curPkp = String((pkpRes.rows[0] as { value?: unknown })?.value || '');
      if (curPkp !== PKP_CATALOG_VERSION) {
        await drv.withTransaction(async (tx) => {
          const catIdBySlug = new Map<string, number>();
          for (const c of PKP_CATEGORIES) {
            const row = await tx.queryOne<{ id: number }>(
              `INSERT INTO categories (slug, name, short_desc, intro, image, image_fit, alt, seo_title, seo_description, sort_order)
               VALUES ($1,$2,$3,$4,$5,'cover',$6,$7,$8,$9)
               ON CONFLICT (slug) DO UPDATE SET
                 name = EXCLUDED.name, short_desc = EXCLUDED.short_desc, intro = EXCLUDED.intro,
                 image = EXCLUDED.image, alt = EXCLUDED.alt, seo_title = EXCLUDED.seo_title,
                 seo_description = EXCLUDED.seo_description, sort_order = EXCLUDED.sort_order
               RETURNING id`,
              [c.slug, c.name, c.short_desc, c.intro, c.image, c.alt, c.seo_title, c.seo_description, c.sort_order],
            );
            if (row) catIdBySlug.set(c.slug, Number(row.id));
          }

          for (const p of PKP_PRODUCTS) {
            const prod = await tx.queryOne<{ id: number }>(
              `INSERT INTO products (
                 slug, title, category_id, location, region_key, unit, min_order, availability,
                 price_mode, price_amount, price_label, image, image_fit, alt, summary, body_intro,
                 specs_json, checklist_json, faq_json, internal_note, review_note, wa_message,
                 seo_title, seo_description, status, publish_at, created_at, updated_at
               ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'consult',NULL,'Minta Penawaran',$9,$10,$11,$12,$13,$14,$15,$16,'','','',$17,$18,'published','',to_char(CURRENT_DATE,'YYYY-MM-DD'),to_char(CURRENT_DATE,'YYYY-MM-DD'))
               ON CONFLICT (slug) DO UPDATE SET
                 title = EXCLUDED.title, category_id = EXCLUDED.category_id, location = EXCLUDED.location,
                 summary = EXCLUDED.summary, body_intro = EXCLUDED.body_intro, specs_json = EXCLUDED.specs_json,
                 checklist_json = EXCLUDED.checklist_json, faq_json = EXCLUDED.faq_json,
                 seo_title = EXCLUDED.seo_title, seo_description = EXCLUDED.seo_description,
                 alt = EXCLUDED.alt, updated_at = to_char(CURRENT_DATE,'YYYY-MM-DD')
               WHERE products.owner_id IS NULL
               RETURNING id`,
              [
                p.slug, p.title, catIdBySlug.get(p.category_slug) ?? null, p.location, p.region_key, p.unit, p.min_order, p.availability,
                p.image, p.image_fit, p.alt, p.summary, p.body_intro,
                JSON.stringify(p.specs), JSON.stringify(p.checklist), JSON.stringify(p.faq),
                p.seo_title, p.seo_description,
              ],
            );
            if (prod) {
              for (const tagName of p.tags) {
                const tagSlug = slugifyText(tagName);
                if (!tagSlug) continue;
                const tagRow = await tx.queryOne<{ id: number }>(
                  `INSERT INTO tags (slug, name) VALUES ($1, $2)
                   ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
                   RETURNING id`,
                  [tagSlug, tagName],
                );
                if (tagRow) {
                  await tx.execute(
                    'INSERT INTO product_tags (product_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
                    [prod.id, tagRow.id],
                  );
                }
              }
            }
          }

          for (const a of PKP_ARTICLES) {
            await tx.execute(
              `INSERT INTO articles (
                 slug, title, excerpt, category_id, image, alt, read_time, sections_json,
                 seo_title, seo_description, status, publish_at, review_note, created_at, updated_at
               ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'published','','',to_char(CURRENT_DATE,'YYYY-MM-DD'),to_char(CURRENT_DATE,'YYYY-MM-DD'))
               ON CONFLICT (slug) DO UPDATE SET
                 title = EXCLUDED.title, excerpt = EXCLUDED.excerpt, category_id = EXCLUDED.category_id,
                 sections_json = EXCLUDED.sections_json, seo_title = EXCLUDED.seo_title,
                 seo_description = EXCLUDED.seo_description, alt = EXCLUDED.alt,
                 updated_at = to_char(CURRENT_DATE,'YYYY-MM-DD')
               WHERE articles.owner_id IS NULL`,
              [
                a.slug, a.title, a.excerpt, catIdBySlug.get(a.category_slug) ?? null, a.image, a.alt, a.read_time,
                JSON.stringify(a.sections), a.seo_title, a.seo_description,
              ],
            );
          }

          for (const il of PKP_INTERNAL_LINKS) {
            await tx.execute(
              `INSERT INTO internal_links (keyword, target_url, max_per_page, is_active)
               VALUES ($1, $2, $3, 1)
               ON CONFLICT (keyword) DO NOTHING`,
              [il.keyword, il.target_url, il.max_per_page],
            );
          }

          await tx.execute(
            "INSERT INTO settings (key, value) VALUES ('pkp_catalog_version', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
            [PKP_CATALOG_VERSION],
          );
        });
      }

      // One-time owner credential sync from Vercel env vars (never hardcoded, runs once only)
      const ADMIN_SYNC_VERSION = 'owner-sync-20261230-1';
      if (bootEmail && bootPassword.length >= 10) {
        const syncRes = await drv.query("SELECT value FROM settings WHERE key = 'admin_sync_version'");
        const curSync = String((syncRes.rows[0] as { value?: unknown })?.value || '');
        if (curSync !== ADMIN_SYNC_VERSION) {
          const salt = randomBytes(16).toString('hex');
          const hash = `scrypt:${salt}:${scryptSync(bootPassword, salt, 64).toString('hex')}`;
          await drv.withTransaction(async (tx) => {
            const adminRow = await tx.queryOne<{ id: number }>("SELECT id FROM users WHERE role = 'admin' ORDER BY id ASC LIMIT 1");
            if (adminRow) {
              await tx.execute(
                "UPDATE users SET email = $1, password_hash = $2, status = 'approved' WHERE id = $3",
                [bootEmail, hash, adminRow.id],
              );
              await tx.execute('DELETE FROM sessions WHERE user_id = $1', [adminRow.id]);
            }
            await tx.execute(
              "INSERT INTO settings (key, value) VALUES ('admin_sync_version', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
              [ADMIN_SYNC_VERSION],
            );
          });
        }
      }

      // One-time buying-keyword title & seo_title update (preserves body_intro, summary, specs, faq, alt, slug, and member-owned items)
      const PRODUCT_TITLE_KW_VERSION = 'buying-kw-titles-20270101-1';
      const kwRes = await drv.query("SELECT value FROM settings WHERE key = 'product_title_kw_version'");
      const curKw = String((kwRes.rows[0] as { value?: unknown })?.value || '');
      if (curKw !== PRODUCT_TITLE_KW_VERSION) {
        await drv.withTransaction(async (tx) => {
          for (const p of PKP_PRODUCTS) {
            await tx.execute(
              `UPDATE products
               SET title = $1, seo_title = $2, updated_at = to_char(CURRENT_DATE, 'YYYY-MM-DD')
               WHERE slug = $3 AND owner_id IS NULL`,
              [p.title, p.seo_title, p.slug],
            );
          }
          await tx.execute(
            "INSERT INTO settings (key, value) VALUES ('product_title_kw_version', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
            [PRODUCT_TITLE_KW_VERSION],
          );
        });
      }
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  await schemaReadyPromise;
  return drv;
}

export async function query<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = [],
): Promise<{ rows: T[]; rowCount: number }> {
  const drv = await getDriver();
  const res = await drv.query(sql, params);
  return { rows: normalizeRows<T>(res.rows), rowCount: res.rowCount ?? 0 };
}

export async function queryOne<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = [],
): Promise<T | null> {
  const { rows } = await query<T>(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export async function queryAll<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  const { rows } = await query<T>(sql, params);
  return rows;
}

export async function execute(sql: string, params: unknown[] = []): Promise<{ rowCount: number }> {
  const drv = await getDriver();
  const res = await drv.query(sql, params);
  return { rowCount: res.rowCount ?? 0 };
}

export async function withTransaction<T>(fn: (tx: DbTx) => Promise<T>): Promise<T> {
  const drv = await getDriver();
  return drv.withTransaction(fn);
}

export async function getSettings(): Promise<SiteSettings> {
  const rows = await queryAll<{ key: string; value: string }>('SELECT key, value FROM settings');
  const out: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const r of rows) {
    if (r.key in out) out[r.key] = r.value;
  }
  return out as unknown as SiteSettings;
}

export async function saveSettings(updates: Partial<SiteSettings>): Promise<void> {
  await withTransaction(async (tx) => {
    for (const [k, v] of Object.entries(updates)) {
      if (k in DEFAULT_SETTINGS && typeof v === 'string') {
        await tx.execute(
          'INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value',
          [k, v],
        );
      }
    }
  });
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
  if (product.price_mode === 'fixed' && product.price_amount && Number(product.price_amount) > 0) {
    return formatIdr(Number(product.price_amount));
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
  if (tag.index_override === 'index') return Number(tag.product_count ?? 0) > 0;
  if (tag.index_override === 'noindex') return false;
  return Number(tag.product_count ?? 0) >= getSafeMinTagIndexCount(settings);
}

export function buildWaUrl(settings: SiteSettings, message: string): string {
  const num = settings.whatsapp_number.replace(/\D/g, '');
  if (!num) return '/kontak';
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

export async function getCategoriesWithCount(onlyPublished = true): Promise<CategoryRow[]> {
  const joinCond = onlyPublished ? "AND p.status = 'published'" : '';
  return queryAll<CategoryRow>(
    `SELECT c.*, COUNT(p.id)::int AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id ${joinCond}
     GROUP BY c.id
     ORDER BY c.sort_order ASC, c.name ASC`,
  );
}

export async function getCategoryBySlug(slug: string): Promise<CategoryRow | null> {
  return queryOne<CategoryRow>('SELECT * FROM categories WHERE slug = $1', [slug]);
}

export async function getTagsWithCount(onlyPublished = true): Promise<TagRow[]> {
  const sql = onlyPublished
    ? `SELECT t.*, COUNT(p.id)::int AS product_count
       FROM tags t
       LEFT JOIN product_tags pt ON pt.tag_id = t.id
       LEFT JOIN products p ON p.id = pt.product_id AND p.status = 'published'
       GROUP BY t.id
       HAVING COUNT(p.id) > 0
       ORDER BY COUNT(p.id) DESC, t.name ASC`
    : `SELECT t.*, COUNT(DISTINCT pt.product_id)::int AS product_count
       FROM tags t
       LEFT JOIN product_tags pt ON pt.tag_id = t.id
       GROUP BY t.id
       ORDER BY COUNT(DISTINCT pt.product_id) DESC, t.name ASC`;
  return queryAll<TagRow>(sql);
}

export async function getProductTags(productId: number): Promise<TagRow[]> {
  return queryAll<TagRow>(
    `SELECT t.* FROM tags t
     JOIN product_tags pt ON pt.tag_id = t.id
     WHERE pt.product_id = $1
     ORDER BY t.name ASC`,
    [productId],
  );
}

export async function syncProductTags(productId: number, rawTagNames: string[]): Promise<void> {
  const cleaned = [...new Set(rawTagNames.map((s) => s.trim()).filter(Boolean))].slice(0, 20);
  await withTransaction(async (tx) => {
    await tx.execute('DELETE FROM product_tags WHERE product_id = $1', [productId]);
    for (const name of cleaned) {
      const slug = slugifyText(name);
      if (!slug) continue;
      let row = await tx.queryOne<{ id: number }>('SELECT id FROM tags WHERE slug = $1', [slug]);
      if (!row) {
        row = await tx.queryOne<{ id: number }>(
          'INSERT INTO tags (slug, name) VALUES ($1, $2) ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name RETURNING id',
          [slug, name],
        );
      }
      if (row) {
        await tx.execute(
          'INSERT INTO product_tags (product_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [productId, row.id],
        );
      }
    }
  });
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

export async function listPublishedProducts(opts: {
  page?: number;
  perPage?: number;
  categorySlug?: string;
  tagSlug?: string;
  query?: string;
  sort?: string;
}): Promise<{ items: ProductRow[]; total: number; page: number; totalPages: number }> {
  const page = Math.max(1, opts.page || 1);
  const perPage = Math.min(48, Math.max(1, opts.perPage || 12));
  const conds: string[] = ["p.status = 'published'"];
  const params: unknown[] = [];
  let joinTag = '';

  if (opts.categorySlug) {
    params.push(opts.categorySlug);
    conds.push(`c.slug = $${params.length}`);
  }
  if (opts.tagSlug) {
    joinTag = 'JOIN product_tags pt ON pt.product_id = p.id JOIN tags t ON t.id = pt.tag_id';
    params.push(opts.tagSlug);
    conds.push(`t.slug = $${params.length}`);
  }
  if (opts.query?.trim()) {
    params.push(`%${opts.query.trim()}%`);
    const idx = params.length;
    conds.push(`(p.title ILIKE $${idx} OR p.summary ILIKE $${idx} OR p.location ILIKE $${idx})`);
  }

  const where = `WHERE ${conds.join(' AND ')}`;
  const order =
    opts.sort === 'az'
      ? 'ORDER BY p.title ASC'
      : opts.sort === 'price_asc'
        ? 'ORDER BY CASE WHEN p.price_amount IS NULL THEN 1 ELSE 0 END, p.price_amount ASC'
        : 'ORDER BY p.updated_at DESC, p.id DESC';

  const countRow = await queryOne<{ total: number }>(
    `SELECT COUNT(DISTINCT p.id)::int AS total
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     ${joinTag}
     ${where}`,
    params,
  );
  const total = Number(countRow?.total || 0);
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * perPage;

  const limitParams = [...params, perPage, offset];
  const items = await queryAll<ProductRow>(
    `SELECT DISTINCT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     ${joinTag}
     ${where}
     ${order}
     LIMIT $${limitParams.length - 1} OFFSET $${limitParams.length}`,
    limitParams,
  );

  return { items, total, page: safePage, totalPages };
}

export async function getPublishedProductBySlug(slug: string): Promise<ProductRow | null> {
  return queryOne<ProductRow>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.slug = $1 AND p.status = 'published'`,
    [slug],
  );
}

export async function getRelatedProducts(product: ProductRow, limit = 6): Promise<ProductRow[]> {
  return queryAll<ProductRow>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.status = 'published' AND p.id != $1
     ORDER BY
       CASE WHEN p.category_id = $2 THEN 0 ELSE 1 END,
       CASE WHEN p.region_key = $3 THEN 0 ELSE 1 END,
       p.updated_at DESC,
       p.id DESC
     LIMIT $4`,
    [product.id, product.category_id ?? -1, product.region_key, limit],
  );
}

export async function listPublishedArticles(opts: { page?: number; perPage?: number; query?: string } = {}): Promise<{
  items: ArticleRow[];
  total: number;
  page: number;
  totalPages: number;
}> {
  const page = Math.max(1, opts.page || 1);
  const perPage = Math.min(24, Math.max(1, opts.perPage || 12));
  const conds = ["a.status = 'published'"];
  const params: unknown[] = [];
  if (opts.query?.trim()) {
    params.push(`%${opts.query.trim()}%`);
    const idx = params.length;
    conds.push(`(a.title ILIKE $${idx} OR a.excerpt ILIKE $${idx})`);
  }
  const where = `WHERE ${conds.join(' AND ')}`;
  const countRow = await queryOne<{ total: number }>(`SELECT COUNT(*)::int AS total FROM articles a ${where}`, params);
  const total = Number(countRow?.total || 0);
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * perPage;

  const limitParams = [...params, perPage, offset];
  const items = await queryAll<ArticleRow>(
    `SELECT a.*, c.name AS category_name, c.slug AS category_slug
     FROM articles a
     LEFT JOIN categories c ON c.id = a.category_id
     ${where}
     ORDER BY a.updated_at DESC, a.id DESC
     LIMIT $${limitParams.length - 1} OFFSET $${limitParams.length}`,
    limitParams,
  );
  return { items, total, page: safePage, totalPages };
}

export async function getPublishedArticleBySlug(slug: string): Promise<ArticleRow | null> {
  return queryOne<ArticleRow>(
    `SELECT a.*, c.name AS category_name, c.slug AS category_slug
     FROM articles a
     LEFT JOIN categories c ON c.id = a.category_id
     WHERE a.slug = $1 AND a.status = 'published'`,
    [slug],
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
