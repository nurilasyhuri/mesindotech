# Vercel + PostgreSQL + Vercel Blob Setup (`MESINDOTECH`)

Migrasi kode ke **PostgreSQL (`pg`) + Vercel Blob (`@vercel/blob`) + `@astrojs/vercel`** sudah **selesai**.
Tidak ada lagi ketergantungan `node:sqlite` atau disk lokal di production Vercel.

## Langkah Deploy di Vercel (Team `tholabie`)

1. Buka [Vercel Dashboard](https://vercel.com/dashboard) → pilih team **`tholabie`** → **Add New → Project**.
2. Import repository **`nurilasyhuri/mesindotech`** (branch `main`).
   - Framework Preset: **Astro** (otomatis terdeteksi).
   - Build Command: `npm run build` (default `@astrojs/vercel`).
3. Sebelum/sesudah deploy pertama, masuk tab **Storage** project tersebut:
   - Tambah **Neon Postgres** (otomatis mengisi `DATABASE_URL`).
   - Tambah **Vercel Blob** (otomatis mengisi `BLOB_READ_WRITE_TOKEN`).
4. Masuk **Settings → Environment Variables**, isi:
   - `SITE_URL=https://<domain-resmi-kamu>`
   - `ADMIN_EMAIL=<email-owner-kamu>`
   - `ADMIN_PASSWORD=<password-kuat-min-10-karakter>`
   *(Catatan: saat database Postgres masih kosong pada request pertama, semua tabel otomatis dibuat dan akun owner admin otomatis dibuat dari `ADMIN_EMAIL` / `ADMIN_PASSWORD` jika belum ada admin.)*
5. **Redeploy** setelah env vars & Storage terpasang.

## Migrasi Data Awal ke Postgres Production (Opsional)

Untuk mengisi katalog awal dari SQLite lokal ke Neon Postgres production:

```bash
DATABASE_URL="postgresql://..." ADMIN_EMAIL="owner@mesindotech.id" ADMIN_PASSWORD="<password-kuat>" npm run seed:pg
```

## Development Lokal (Tanpa Docker / Postgres Server)

Saat `DATABASE_URL` kosong di lokal, aplikasi otomatis memakai **PGlite** (PostgreSQL WASM lokal di `data/pglite/`):

```bash
npm run seed:pg      # isi data awal ke data/pglite/
npm run build:node   # build standalone Node server untuk pengujian lokal
npm run start        # jalankan di http://127.0.0.1:4323
npm run verify       # jalankan 13 tes keamanan & RBAC terhadap PostgreSQL
```
