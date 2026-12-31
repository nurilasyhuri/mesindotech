import type { FaqItem, SiteSettings, SpecItem } from './db';
import { stripHtmlToText } from './rich-text';

function fitSentence(text: string, minLen: number, maxLen: number, fallbackSuffix: string): string {
  let out = text.replace(/\s+/g, ' ').trim();
  if (out.length < minLen) {
    out = `${out.replace(/\.$/, '')}${out ? '. ' : ''}${fallbackSuffix}`.trim();
  }
  if (out.length > maxLen) {
    out = out.slice(0, maxLen - 1).replace(/\s+\S*$/, '').replace(/[,;:\s]+$/, '') + '.';
  }
  return out;
}

export function buildAutoSeoTitle(title: string, brand: string): string {
  const cleanTitle = title.replace(/\s+/g, ' ').trim();
  const withBrand = `${cleanTitle} | ${brand}`;
  if (withBrand.length >= 35 && withBrand.length <= 70) return withBrand;
  if (withBrand.length > 70) {
    const budget = Math.max(20, 70 - brand.length - 3);
    const shortTitle = cleanTitle.slice(0, budget).replace(/\s+\S*$/, '').replace(/[,;:\s-]+$/, '');
    return `${shortTitle} | ${brand}`;
  }
  return fitSentence(`${cleanTitle} — Layanan ${brand}`, 35, 70, 'Industri Indonesia');
}

export function autoCompleteProductSeo(input: {
  title: string;
  location: string;
  unit: string;
  minOrder?: string;
  availability?: string;
  summary: string;
  bodyIntro: string;
  alt?: string;
  seoTitle?: string;
  seoDescription?: string;
  specs?: SpecItem[];
  checklist?: string[];
  faq?: FaqItem[];
  settings: SiteSettings;
}): {
  seoTitle: string;
  seoDescription: string;
  alt: string;
  bodyIntro: string;
  specs: SpecItem[];
  checklist: string[];
  faq: FaqItem[];
  summary: string;
} {
  const title = input.title.trim();
  const location = input.location.trim() || input.settings.pilot_region || 'Indonesia';
  const unit = input.unit.trim() || 'Unit';
  const minOrder = (input.minOrder || 'Sesuai proyek').trim();
  const availability = (input.availability || 'Konfirmasi via RFQ').trim();

  const summary = fitSentence(
    input.summary || `${title} untuk kebutuhan pabrik dan industri di area ${location}`,
    85,
    240,
    `Penanganan profesional oleh ${input.settings.brand} dengan estimasi tertulis via RFQ.`,
  );

  let bodyIntro = (input.bodyIntro || '').trim();
  if (stripHtmlToText(bodyIntro).length < 100) {
    bodyIntro = `${summary} Layanan ini melayani area ${location} dengan satuan ${unit}, minimal order ${minOrder}, serta status ${availability.toLowerCase()}. Sebelum pengerjaan, tim teknis memastikan spesifikasi aktual, kondisi kerja mesin, dan kebutuhan jadwal pabrik agar estimasi tertulis akurat.`;
  }

  const seoTitleRaw = (input.seoTitle || '').trim();
  const seoTitle =
    seoTitleRaw.length >= 35 && seoTitleRaw.length <= 70 ? seoTitleRaw : buildAutoSeoTitle(title, input.settings.brand);

  const seoDescRaw = (input.seoDescription || '').trim();
  const seoDescription =
    seoDescRaw.length >= 120 && seoDescRaw.length <= 160
      ? seoDescRaw
      : fitSentence(
          seoDescRaw || summary,
          130,
          159,
          `Layanan ${location} oleh ${input.settings.brand}. Kirim foto nameplate & spesifikasi via RFQ untuk estimasi tertulis.`,
        );

  const alt = (input.alt || '').trim().length >= 10 ? (input.alt || '').trim() : `${title} — ${location} (${input.settings.brand})`;

  const specs = [...(input.specs || []).filter((s) => s.label && s.value)];
  const defaultsSpecs: SpecItem[] = [
    { label: 'Layanan', value: title },
    { label: 'Area layanan', value: location },
    { label: 'Satuan / Minimal', value: `${unit} · ${minOrder}` },
    { label: 'Ketersediaan', value: availability },
  ];
  for (const ds of defaultsSpecs) {
    if (specs.length >= 3) break;
    if (!specs.some((s) => s.label.toLowerCase() === ds.label.toLowerCase())) specs.push(ds);
  }

  const checklist = [...(input.checklist || []).map((x) => x.trim()).filter(Boolean)];
  const defaultChecks = [
    'Siapkan foto nameplate atau spesifikasi ukuran/daya mesin yang jelas.',
    'Sampaikan gejala kerusakan, lokasi unit, serta target jadwal pengerjaan.',
    'Konfirmasi ketersediaan stok, biaya kirim, dan rincian tertulis melalui RFQ.',
  ];
  for (const dc of defaultChecks) {
    if (checklist.length >= 2) break;
    if (!checklist.includes(dc)) checklist.push(dc);
  }

  const faq = [...(input.faq || []).filter((f) => f.q && f.a)];
  const defaultFaqs: FaqItem[] = [
    {
      q: `Bagaimana cara meminta estimasi biaya untuk ${title}?`,
      a: `Kirim rincian kebutuhan, jumlah (${unit}), dan lokasi (${location}) melalui tombol RFQ atau halaman Kontak untuk penawaran tertulis.`,
    },
    {
      q: 'Apakah harga dan jadwal dikonfirmasi sebelum pengerjaan?',
      a: `Ya, seluruh spesifikasi, ketersediaan, serta estimasi waktu dikonfirmasi tertulis oleh tim ${input.settings.brand} sebelum eksekusi.`,
    },
  ];
  for (const df of defaultFaqs) {
    if (faq.length >= 2) break;
    if (!faq.some((f) => f.q.toLowerCase() === df.q.toLowerCase())) faq.push(df);
  }

  return { seoTitle, seoDescription, alt, bodyIntro, specs, checklist, faq, summary };
}

export function autoCompleteArticleSeo(input: {
  title: string;
  excerpt: string;
  alt?: string;
  seoTitle?: string;
  seoDescription?: string;
  settings: SiteSettings;
}): {
  excerpt: string;
  alt: string;
  seoTitle: string;
  seoDescription: string;
} {
  const title = input.title.trim();
  const excerpt = fitSentence(
    input.excerpt || `Panduan praktis mengenai ${title.toLowerCase()}`,
    85,
    240,
    `Dirangkum oleh tim teknis ${input.settings.brand} untuk membantu perawatan mesin pabrik.`,
  );

  const seoTitleRaw = (input.seoTitle || '').trim();
  const seoTitle =
    seoTitleRaw.length >= 35 && seoTitleRaw.length <= 70 ? seoTitleRaw : buildAutoSeoTitle(title, input.settings.brand);

  const seoDescRaw = (input.seoDescription || '').trim();
  const seoDescription =
    seoDescRaw.length >= 120 && seoDescRaw.length <= 160
      ? seoDescRaw
      : fitSentence(
          seoDescRaw || excerpt,
          130,
          159,
          `Panduan teknis ${input.settings.brand} lengkap dengan checklist pemeriksaan dan langkah aman untuk tim pabrik.`,
        );

  const alt = (input.alt || '').trim().length >= 10 ? (input.alt || '').trim() : `${title} — panduan teknis ${input.settings.brand}`;
  return { excerpt, alt, seoTitle, seoDescription };
}
