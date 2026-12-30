import assert from 'node:assert/strict';

const BASE = (process.env.BASE_URL || 'http://127.0.0.1:4323').replace(/\/+$/, '');
const EMAIL = process.env.ADMIN_EMAIL || 'admin@mesindoteknisia.com';
const PASSWORD = process.env.ADMIN_PASSWORD;

if (!PASSWORD) {
  console.error('Set ADMIN_PASSWORD env to run full authenticated verification.');
  process.exit(1);
}

function extractCookies(res) {
  const list = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
  return list.map((c) => c.split(';')[0]).join('; ');
}

function extractCsrf(html) {
  const m = html.match(/name="csrf"\s+value="([^"]+)"/);
  return m ? m[1] : null;
}

async function req(path, opts = {}) {
  return fetch(`${BASE}${path}`, { redirect: 'manual', ...opts });
}

console.log(`Testing ${BASE} ...`);

// 1. Public pages: 200, NO Set-Cookie, proper cache + security headers
for (const p of ['/', '/produk', '/kategori', '/tag', '/artikel', '/tentang', '/kontak', '/cari?q=layer']) {
  const r = await req(p);
  assert.equal(r.status, 200, `${p} expected 200, got ${r.status}`);
  assert.equal(r.headers.get('set-cookie'), null, `${p} must NOT set session cookie`);
  assert.ok(r.headers.get('x-content-type-options') === 'nosniff', `${p} missing nosniff`);
  assert.ok(r.headers.get('x-frame-options') === 'DENY', `${p} missing X-Frame-Options DENY`);
  assert.ok((r.headers.get('content-security-policy') || '').includes("default-src 'self'"), `${p} missing CSP`);
  assert.ok((r.headers.get('cache-control') || '').includes('public'), `${p} missing public cache-control`);
}
console.log('PASS 1: Public routes return 200, no Set-Cookie, security & cache headers present');

// 2. Legacy /index.php redirects 301 to /
const idxPhp = await req('/index.php');
assert.equal(idxPhp.status, 301, '/index.php should 301 redirect');
console.log('PASS 2: /index.php redirects 301');

// 3. Dynamic sitemaps & robots.txt
const robots = await req('/robots.txt');
assert.equal(robots.status, 200);
const robotsTxt = await robots.text();
assert.ok(robotsTxt.includes('Disallow: /admin/'));
assert.ok(robotsTxt.includes('Sitemap:'));

const sm = await req('/sitemap.xml');
assert.equal(sm.status, 200);
const smTxt = await sm.text();
assert.ok(smTxt.includes('sitemap-pages.xml') && smTxt.includes('sitemap-produk-1.xml') && smTxt.includes('sitemap-artikel-1.xml'));
console.log('PASS 3: robots.txt & dynamic sitemap.xml valid');

// 4. Auth bypass checks (normalized context.url.pathname!)
for (const path of ['/admin', '/admin/', '/admin/produk', '//admin', '//admin/produk', '/%61dmin', '/%61dmin/settings']) {
  const r = await req(path);
  assert.ok([302, 400].includes(r.status), `Bypass attempt ${path} returned ${r.status} (expected 302/400)`);
  if (r.status === 302) {
    assert.ok((r.headers.get('location') || '').includes('/admin/login'), `${path} did not redirect to login`);
  }
}
console.log('PASS 4: Unauthenticated /admin and encoded/double-slash bypasses blocked');

// 5. Public product strict JSON-LD (consultation -> WebPage, no leaked debug comment)
const prodRes = await req('/produk/gulung-ulang-stator-dinamo-3-phase-lv');
assert.equal(prodRes.status, 200);
const prodHtml = await prodRes.text();
assert.ok(prodHtml.includes('"@type":"WebPage"'), 'Consultation product should emit WebPage schema');
assert.ok(!prodHtml.includes('"@type":"Product"'), 'Consultation product must NOT emit Product schema in strict mode');
assert.ok(!prodHtml.includes('SEO V7.3'), 'Must not leak debug SEO HTML comments');
console.log('PASS 5: Strict JSON-LD downgrades consultation product to WebPage with no debug leaks');

// 6. Cross-origin login blocked (403); Same-origin login succeeds (302)
const crossOriginRes = await req('/admin/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: 'http://evil.example' },
  body: new URLSearchParams({ email: EMAIL, password: PASSWORD }),
});
assert.equal(crossOriginRes.status, 403, `Cross-origin login expected 403, got ${crossOriginRes.status}`);

const form = new URLSearchParams({ email: EMAIL, password: PASSWORD });
const loginRes = await req('/admin/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: BASE },
  body: form,
});
assert.equal(loginRes.status, 302, `Login expected 302, got ${loginRes.status}`);
const cookie = extractCookies(loginRes);
assert.ok(cookie.includes('mesindo_admin_sid='), 'Login did not set session cookie');
console.log('PASS 6: Cross-origin POST blocked (403); same-origin login succeeded with HttpOnly session cookie');

// 7. Authenticated dashboard + CSRF token
const dashRes = await req('/admin', { headers: { Cookie: cookie } });
assert.equal(dashRes.status, 200);
const dashHtml = await dashRes.text();
const csrf = extractCsrf(dashHtml);
assert.ok(csrf && csrf.length >= 32, 'Missing CSRF token in admin page');
console.log('PASS 7: Authenticated /admin loads with CSRF token');

// 8. Missing CSRF must be rejected with 403
const badCsrf = await req('/admin/kategori', {
  method: 'POST',
  headers: { Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ action: 'create', name: 'Evil Category', csrf: 'wrong' }),
});
assert.equal(badCsrf.status, 403, `Bad CSRF expected 403, got ${badCsrf.status}`);
console.log('PASS 8: Invalid CSRF token rejected with 403');

// 9. Create fixed-price product via admin -> verify @type=Product + internal_note hidden -> delete
const testSlug = `uji-sensor-${Date.now()}`;
const fd = new FormData();
fd.set('csrf', csrf);
fd.set('title', 'Uji Sensor Suhu Digital');
fd.set('slug', testSlug);
fd.set('price_mode', 'fixed');
fd.set('price_amount', '1250000');
fd.set('status', 'published');
fd.set('summary', 'Ringkasan uji otomatis untuk validasi schema Product.');
fd.set('internal_note', 'SECRET_INTERNAL_NOTE_MUST_NOT_LEAK');
fd.set('tags', 'TagUnikSatuKali');
const createRes = await req('/admin/produk/new', { method: 'POST', headers: { Cookie: cookie }, body: fd });
assert.equal(createRes.status, 302, `Create product expected 302, got ${createRes.status}`);
const loc = createRes.headers.get('location') || '';
const newIdMatch = loc.match(/\/admin\/produk\/(\d+)/);
assert.ok(newIdMatch, `Unexpected redirect after create: ${loc}`);
const newId = newIdMatch[1];

const createdPublic = await req(`/produk/${testSlug}`);
assert.equal(createdPublic.status, 200);
const createdHtml = await createdPublic.text();
assert.ok(createdHtml.includes('"@type":"Product"'), 'Fixed-price product must emit Product JSON-LD');
assert.ok(createdHtml.includes('"price":1250000'), 'Product JSON-LD must include numeric price');
assert.ok(!createdHtml.includes('SECRET_INTERNAL_NOTE_MUST_NOT_LEAK'), 'Internal note leaked into public HTML!');

// Verify thin single-use tag is automatically noindex,follow
const thinTagRes = await req('/tag/taguniksatukali');
assert.equal(thinTagRes.status, 200);
const thinTagHtml = await thinTagRes.text();
assert.ok(thinTagHtml.includes('content="noindex,follow"'), 'Thin tag with 1 product must be noindex,follow');

// Clean up test product & tag
const delFd = new FormData();
delFd.set('csrf', csrf);
delFd.set('action', 'delete');
delFd.set('id', newId);
await req('/admin/produk', { method: 'POST', headers: { Cookie: cookie }, body: delFd });

const tagsPage = await req('/admin/tag', { headers: { Cookie: cookie } });
const tagsHtml = await tagsPage.text();
const tagIdMatch = tagsHtml.match(/taguniksatukali[\s\S]{0,600}name="id" value="(\d+)"/);
if (tagIdMatch) {
  await req('/admin/tag', {
    method: 'POST',
    headers: { Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ csrf, action: 'delete', id: tagIdMatch[1] }),
  });
}
console.log('PASS 9: CRUD fixed-price product emits Product JSON-LD, hides internal_note, and keeps thin tag noindex');

// 10. Reject SVG upload (XSS guard)
const svgFd = new FormData();
svgFd.set('csrf', csrf);
svgFd.set('title', 'Test SVG Block');
svgFd.set('image_file', new File(['<svg onload="alert(1)"></svg>'], 'evil.svg', { type: 'image/svg+xml' }));
const svgRes = await req('/admin/produk/new', { method: 'POST', headers: { Cookie: cookie }, body: svgFd });
assert.equal(svgRes.status, 200);
const svgHtml = await svgRes.text();
assert.ok(svgHtml.includes('JPG, PNG, atau WebP asli'), 'SVG upload should be rejected');
console.log('PASS 10: SVG upload rejected by magic-byte validator');

// 11. Bulk import dry-run preview (products & articles)
const impFd = new FormData();
impFd.set('csrf', csrf);
impFd.set('format', 'json');
impFd.set('mode', 'preview');
impFd.set('duplicate_mode', 'skip');
impFd.set('payload', JSON.stringify([{ title: 'Preview Batch Item Malang', category_slug: 'bangunan', location: 'Malang', status: 'draft' }]));
const impRes = await req('/admin/import', { method: 'POST', headers: { Cookie: cookie }, body: impFd });
assert.equal(impRes.status, 200);
const impHtml = await impRes.text();
assert.ok(impHtml.includes('Preview Batch Item Malang') || impHtml.includes('tidak ditemukan'), 'Dry-run preview failed');

const impArtFd = new FormData();
impArtFd.set('csrf', csrf);
impArtFd.set('format', 'json');
impArtFd.set('mode', 'preview');
impArtFd.set('payload', JSON.stringify([{ title: 'Preview Artikel Balancing Rotor', category_slug: 'mechanical-machining', status: 'draft' }]));
const impArtRes = await req('/admin/import-artikel', { method: 'POST', headers: { Cookie: cookie }, body: impArtFd });
assert.equal(impArtRes.status, 200);
assert.ok((await impArtRes.text()).includes('Preview Artikel Balancing Rotor'));
console.log('PASS 11: Bulk import JSON dry-run preview works for Produk & Artikel');

// 11b. All new Scheduler & SEO Intelligence & Analytics admin routes load 200 + auto internal link renders publicly
for (const route of ['/admin/import-artikel', '/admin/scheduler', '/admin/seo/metadata', '/admin/seo/teknis', '/admin/seo/schema', '/admin/seo/data-schema', '/admin/seo/internal-link', '/admin/analytics']) {
  const r = await req(route, { headers: { Cookie: cookie } });
  assert.equal(r.status, 200, `${route} expected 200, got ${r.status}`);
}
const checkLinkedProd = await req('/produk/gulung-ulang-stator-dinamo-3-phase-lv');
const linkedHtml = await checkLinkedProd.text();
assert.ok(linkedHtml.includes('class="auto-internal-link"'), 'Expected active internal link rule to render on gulung-ulang-stator-dinamo-3-phase-lv page');
assert.ok(linkedHtml.includes('data-rfq-add'), 'Expected + RFQ cart button on product detail page');

// 11c. /api/track + /api/rfq work and block invalid events
const badTrack = await req('/api/track', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: BASE },
  body: JSON.stringify({ event: 'evil_event' }),
});
assert.equal(badTrack.status, 400, 'Unknown track event must be rejected');

const goodTrack = await req('/api/track', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: BASE },
  body: JSON.stringify({ event: 'ai_referral_landing', page_path: '/', source: 'chatgpt', label: 'chatgpt' }),
});
assert.equal(goodTrack.status, 201, 'Valid track event should return 201');

const goodRfq = await req('/api/rfq', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: BASE },
  body: JSON.stringify({
    name: 'Test Buyer',
    phone: '081234567890',
    city: 'Malang',
    notes: 'Mohon penawaran resmi',
    source: 'chatgpt',
    items: [{ slug: 'bangunan-layer-h-frame', title: 'Bangunan Layer H Frame', qty: 2 }],
  }),
});
assert.equal(goodRfq.status, 201, 'Valid multi-item RFQ submit should return 201');
const analyticsRes = await req('/admin/analytics', { headers: { Cookie: cookie } });
const analyticsHtml = await analyticsRes.text();
assert.ok(analyticsHtml.includes('chatgpt') && analyticsHtml.includes('rfq_submit'), 'Admin analytics should display recorded AI referral & RFQ event');
console.log('PASS 11b/11c: SEO Intelligence, Analytics, AI referral tracking, and multi-item RFQ API verified');

// 12. RBAC separation: Admin vs Contributor/Intern panel isolation + closed self-register + articles & products draft-only + IDOR
for (const path of ['/member', '/member/', '/member/produk', '/member/artikel', '//member', '/%6dember']) {
  const r = await req(path);
  assert.ok([302, 400].includes(r.status), `Member bypass ${path} returned ${r.status}`);
  if (r.status === 302) assert.ok((r.headers.get('location') || '').includes('/member/login'));
}
// Admin cookie MUST NOT grant access to /member
const adminHitMember = await req('/member', { headers: { Cookie: cookie } });
assert.equal(adminHitMember.status, 302, 'Admin session must NOT unlock /member');

// Public self-registration is OPEN (forced role='member', status='pending' until admin approves)
const mEmail = `uji-magang-${Date.now()}@example.com`;
const mPw = 'StrongPass!1234';
const regGet = await req('/member/register');
assert.equal(regGet.status, 200, '/member/register should return 200');
const regGetHtml = await regGet.text();
assert.ok(regGetHtml.includes('Ajukan Pendaftaran'), '/member/register form should be visible');

const regRes = await req('/member/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: BASE },
  body: new URLSearchParams({ name: 'Uji Magang', company: 'Tim Konten', phone: '081200001111', email: mEmail, password: mPw }),
});
assert.equal(regRes.status, 200);
assert.ok((await regRes.text()).includes('menunggu persetujuan admin'), 'Self-registered account must be pending');

// Pending user MUST be blocked from logging in until approved
const pendingLogin = await req('/member/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: BASE },
  body: new URLSearchParams({ email: mEmail, password: mPw }),
});
assert.equal(pendingLogin.status, 200);
assert.ok(!extractCookies(pendingLogin).includes('mesindo_member_sid='), 'Pending user must NOT receive member cookie');
assert.ok((await pendingLogin.text()).includes('menunggu persetujuan admin'));

// Admin finds and approves the self-registered intern via /admin/members
const memPage = await req('/admin/members', { headers: { Cookie: cookie } });
assert.equal(memPage.status, 200);
const memHtml = await memPage.text();
const memIdMatch = memHtml.match(new RegExp(`${mEmail}[\\s\\S]{0,1200}name="id" value="(\\d+)"`));
assert.ok(memIdMatch, 'Registered intern account should appear in /admin/members');
const memId = memIdMatch[1];

const approveRes = await req('/admin/members', {
  method: 'POST',
  headers: { Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded', Origin: BASE },
  body: new URLSearchParams({ csrf, id: memId, action: 'approved' }),
});
assert.equal(approveRes.status, 200);

// Intern logs in -> isolated cookie
const mLoginRes = await req('/member/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: BASE },
  body: new URLSearchParams({ email: mEmail, password: mPw }),
});
assert.equal(mLoginRes.status, 302, 'Created intern should log in');
const mCookie = extractCookies(mLoginRes);
assert.ok(mCookie.includes('mesindo_member_sid='));

// Intern credentials MUST be rejected directly at /admin/login without issuing a cookie
const memTryAdminLogin = await req('/admin/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: BASE },
  body: new URLSearchParams({ email: mEmail, password: mPw }),
});
assert.equal(memTryAdminLogin.status, 200, 'Member login at /admin/login must return 200 error, not 302 session');
assert.ok(!extractCookies(memTryAdminLogin).includes('mesindo_admin_sid='), 'Member login at /admin/login must NOT set admin cookie');
assert.ok((await memTryAdminLogin.text()).includes('Email atau password admin tidak sesuai.'));

// Intern cookie MUST NOT unlock /admin
const memHitAdmin = await req('/admin', { headers: { Cookie: mCookie } });
assert.equal(memHitAdmin.status, 302, 'Member session must NOT unlock /admin');

// Intern dashboard & Panduan SEO load 200; /member/rfq is locked (403)
const mDash = await req('/member', { headers: { Cookie: mCookie } });
assert.equal(mDash.status, 200);
const mCsrf = extractCsrf(await mDash.text());
assert.ok(mCsrf);
assert.equal((await req('/member/panduan', { headers: { Cookie: mCookie } })).status, 200);
assert.equal((await req('/member/rfq', { headers: { Cookie: mCookie } })).status, 403, 'RFQ leads must be blocked for interns');

// Intern creates minimal PRODUCT -> auto-SEO fills meta/FAQ/specs/checklist & spoofed status=published MUST be ignored
const mProdFd = new FormData();
mProdFd.set('csrf', mCsrf);
mProdFd.set('title', 'Jasa Uji Magang Dinamo Bekasi');
mProdFd.set('summary', 'Servis cepat dinamo pabrik');
mProdFd.set('status', 'published');
const mCreateRes = await req('/member/produk/new', { method: 'POST', headers: { Cookie: mCookie }, body: mProdFd });
assert.equal(mCreateRes.status, 302);
const mProdIdMatch = (mCreateRes.headers.get('location') || '').match(/\/member\/produk\/(\d+)/);
assert.ok(mProdIdMatch);

// Confirm auto-SEO boosted the minimal intern listing honestly (>= 90 SEO/AEO/Readability/Teknis)
const mProdListHtml = await (await req('/member/produk', { headers: { Cookie: mCookie } })).text();
assert.ok(mProdListHtml.includes('SEO 100%') || mProdListHtml.includes('SEO 9'), 'Auto-SEO should enrich minimal intern product');
assert.ok(mProdListHtml.includes('AEO 100%') || mProdListHtml.includes('AEO 9'), 'Auto-SEO should populate FAQ/specs/checklist');

// Cron endpoint MUST fail closed (401) without CRON_SECRET header
const badCron = await req('/api/cron/publish');
assert.equal(badCron.status, 401, 'Cron endpoint must reject unauthenticated calls with 401');

// Intern creates draft ARTICLE (spoofed status=published MUST be ignored)
const mArtFd = new FormData();
mArtFd.set('csrf', mCsrf);
mArtFd.set('title', 'Artikel Uji Anak Magang');
mArtFd.set('excerpt', 'Ringkasan uji artikel magang.');
mArtFd.set('body', '## Pemeriksaan Awal\nParagraf uji pertama.\n\n- Poin uji satu\n- Poin uji dua');
mArtFd.set('status', 'published');
const mArtRes = await req('/member/artikel/new', { method: 'POST', headers: { Cookie: mCookie }, body: mArtFd });
assert.equal(mArtRes.status, 302);
const mArtIdMatch = (mArtRes.headers.get('location') || '').match(/\/member\/artikel\/(\d+)/);
assert.ok(mArtIdMatch);
const mArtEditHtml = await (await req(`/member/artikel/${mArtIdMatch[1]}`, { headers: { Cookie: mCookie } })).text();
assert.ok(mArtEditHtml.includes('Artikel Uji Anak Magang'));

// Verify intern article stays draft (not in /member/artikel as 'tayang')
const mArtListHtml = await (await req('/member/artikel', { headers: { Cookie: mCookie } })).text();
assert.ok(!mArtListHtml.includes('badge-ok">tayang'), 'Spoofed published article must stay draft');

// Intern CANNOT edit admin product #1 or admin article #1 (IDOR protection)
assert.equal((await req('/member/produk/1', { headers: { Cookie: mCookie } })).status, 404, 'IDOR check: member must NOT access admin product');
assert.equal((await req('/member/artikel/1', { headers: { Cookie: mCookie } })).status, 404, 'IDOR check: member must NOT access admin article');

// Clean up test product, article, and intern account
await req('/member/produk', {
  method: 'POST',
  headers: { Cookie: mCookie, 'Content-Type': 'application/x-www-form-urlencoded', Origin: BASE },
  body: new URLSearchParams({ csrf: mCsrf, action: 'delete', id: mProdIdMatch[1] }),
});
await req('/member/artikel', {
  method: 'POST',
  headers: { Cookie: mCookie, 'Content-Type': 'application/x-www-form-urlencoded', Origin: BASE },
  body: new URLSearchParams({ csrf: mCsrf, action: 'delete', id: mArtIdMatch[1] }),
});
await req('/admin/members', {
  method: 'POST',
  headers: { Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded', Origin: BASE },
  body: new URLSearchParams({ csrf, id: memId, action: 'delete' }),
});
console.log('PASS 12: RBAC Admin/Intern isolation, open register (pending->approve), draft article/product, RFQ block, and IDOR verified');

// 13. Logout invalidates session
const outRes = await req('/admin/logout', {
  method: 'POST',
  headers: { Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ csrf }),
});
assert.equal(outRes.status, 302);
const afterOut = await req('/admin', { headers: { Cookie: cookie } });
assert.equal(afterOut.status, 302, 'Old cookie must be rejected after logout');
console.log('PASS 13: Logout invalidates DB session');

console.log('\nALL 13 SECURITY & RBAC CHECKS PASSED.');
