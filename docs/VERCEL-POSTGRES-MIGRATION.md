# Vercel + PostgreSQL Migration Guide (`mesindo-platform`)

`mesindo-platform` runs locally with built-in `node:sqlite` (`data/mesindo.db`) and local disk uploads (`data/uploads/`).
**Do NOT deploy the SQLite driver directly to Vercel Serverless**, because Vercel's filesystem is ephemeral/read-only.

## Required Production Swap for Vercel (`tholabie` team)

1. **Adapter**: Install `@astrojs/vercel` and switch `astro.config.mjs` from `@astrojs/node` to `@astrojs/vercel`.
2. **Database**: Provision **Neon Postgres** (or Supabase Postgres) and replace `DatabaseSync` calls in `src/lib/db.ts` with `pg` or `@neondatabase/serverless` + Drizzle using the schema below.
3. **File Uploads**: Replace `src/lib/uploads.ts` disk writes with **Vercel Blob** (`@vercel/blob` `put()`/`get()`).
4. **Environment Variables** (Vercel Dashboard → Settings → Environment Variables):
   - `DATABASE_URL` (Postgres connection string)
   - `BLOB_READ_WRITE_TOKEN` (Vercel Blob token)
   - `SITE_URL=https://<your-custom-domain>`
   - `NODE_ENV=production`
5. **Admin & Member Passwords**: Never reuse local dev seed passwords; set strong `ADMIN_EMAIL` / `ADMIN_PASSWORD` during initial prod seed, then rotate via `/admin/settings`.

## PostgreSQL Schema Equivalent

```sql
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE users (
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
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  csrf_token TEXT NOT NULL,
  expires_at BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE login_attempts (
  id SERIAL PRIMARY KEY,
  rate_key TEXT NOT NULL,
  created_at BIGINT NOT NULL
);
CREATE TABLE categories (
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
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category_id INT REFERENCES categories(id) ON DELETE SET NULL,
  owner_id INT REFERENCES users(id) ON DELETE SET NULL,
  location TEXT NOT NULL DEFAULT '10 Workshop Nasional',
  region_key TEXT NOT NULL DEFAULT 'nasional',
  unit TEXT NOT NULL DEFAULT 'Unit',
  min_order TEXT NOT NULL DEFAULT 'Sesuai proyek',
  availability TEXT NOT NULL DEFAULT 'Konfirmasi via RFQ',
  price_mode TEXT NOT NULL DEFAULT 'consult' CHECK (price_mode IN ('consult','fixed')),
  price_amount BIGINT,
  price_label TEXT NOT NULL DEFAULT 'Minta Penawaran',
  image TEXT NOT NULL DEFAULT '/images/hero-industrial.webp',
  image_fit TEXT NOT NULL DEFAULT 'cover',
  alt TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  body_intro TEXT NOT NULL DEFAULT '',
  specs_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  checklist_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  faq_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  internal_note TEXT NOT NULL DEFAULT '',
  review_note TEXT NOT NULL DEFAULT '',
  wa_message TEXT NOT NULL DEFAULT '',
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  publish_at TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE tags (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  index_override TEXT NOT NULL DEFAULT 'auto' CHECK (index_override IN ('auto','index','noindex'))
);
CREATE TABLE product_tags (
  product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  tag_id INT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (product_id, tag_id)
);
CREATE TABLE articles (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  category_id INT REFERENCES categories(id) ON DELETE SET NULL,
  owner_id INT REFERENCES users(id) ON DELETE SET NULL,
  review_note TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '/images/hero-industrial.webp',
  alt TEXT NOT NULL DEFAULT '',
  read_time TEXT NOT NULL DEFAULT '5 menit baca',
  sections_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  publish_at TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE inquiries (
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
CREATE TABLE internal_links (
  id SERIAL PRIMARY KEY,
  keyword TEXT NOT NULL UNIQUE,
  target_url TEXT NOT NULL,
  max_per_page INT NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE analytics_events (
  id SERIAL PRIMARY KEY,
  event_name TEXT NOT NULL,
  page_path TEXT NOT NULL DEFAULT '/',
  source TEXT NOT NULL DEFAULT 'direct',
  label TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```
