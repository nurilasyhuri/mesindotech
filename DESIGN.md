# DESIGN.md — MESINDOTECH Platform

## Direction
Surface/job: Public pSEO catalog & RFQ platform for Indonesian industrial motor repair, rewinding & maintenance (`MESINDOTECH`), plus a quiet owner-focused `/admin` CMS and restricted `/member` contributor portal.
Reference transfer: `paketumrahku.biz.id` architectural & pSEO rhythm — emerald `#096b51` / `#073b32`, warm ivory `#fbf8f0`, muted gold `#e7c985` / `#aa7934`, arch-framed hero SVG, 4-column catalog grid, category tiles, breadcrumb detail page with specs table + checklist + FAQ + related items + prefilled WhatsApp CTA, dynamic sitemaps, strict JSON-LD schema engine.
Improvements over reference:
- Single-line desktop navbar (5 links + search + CTA, zero wrapping).
- Local WebP product assets (10–89 KB each) instead of hotlinked 2+ MB Wikimedia images.
- Single source of truth for brand, WhatsApp, email, address, and theme colors from SQLite `settings`.
- Zero `Set-Cookie` on public HTML routes (`Cache-Control: public, s-maxage=60, stale-while-revalidate=300`).
- Automatic `noindex,follow` on thin tags below `min_tag_index_count`.
- Full `/admin` CMS with `scrypt` auth, DB sessions, CSRF, rate limit, normalized middleware, validated uploads, and dry-run JSON/CSV bulk importer.
- Internal admin notes stored separately and never rendered in public HTML.
- Original closed-house poultry arch SVG (no religious iconography).

### Composition contract
C1: Top strip + single-line sticky navbar (`Beranda`, `Produk`, `Panduan`, `Kategori`, `Kontak`, search, `Konsultasi`) collapsing to drawer on `< 960px`.
C2: Arch-framed emerald hero card with closed-house farm SVG illustration and two actions (`Lihat Katalog Produk`, `Jelajahi Kategori`).
C3: 4-column product grid (desktop) → 2-column (mobile/tablet) with consistent `4:3` image frame honoring `cover` / `contain`.
C4: 3-column × 2-row category showcase (6 real categories) + 3-column Panduan Teknis section.
C5: Product detail page with breadcrumb, hero split (photo + meta + WA/RFQ CTAs + tags), specs table, checklist, collapsible FAQ, related 6-grid.
C6: Quiet dark-sidebar light-surface `/admin` panel with KPI row, searchable tables, live JSON-LD preview, and JSON/CSV bulk import dry-run.

## Tokens
- `--brand`: `#096b51`
- `--brand-dark`: `#073b32`
- `--accent`: `#aa7934`
- `--gold`: `#e7c985`
- `--ivory`: `#fbf8f0`
- `--surface`: `#fffefa`
- `--ink`: `#17342d`
- Type: `Plus Jakarta Sans` (display) + `Inter` (body); base `16px`.
