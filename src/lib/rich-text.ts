import type { InternalLinkRule } from './db';
import { escapeHtml, escapeRegex, renderTextWithInternalLinks, safeInternalTargetUrl } from './internal-links';

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'h1',
  'h2',
  'h3',
  'h4',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'strike',
  'blockquote',
  'ul',
  'ol',
  'li',
  'hr',
  'a',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
  'div',
  'span',
]);

const VOID_TAGS = new Set(['br', 'hr']);

const DROP_WITH_CONTENT_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'svg',
  'math',
  'noscript',
  'template',
  'head',
]);

const ALIGN_TAGS = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'div', 'blockquote', 'li', 'th', 'td']);

const ALLOWED_ALIGN_VALUES = new Set(['left', 'center', 'right', 'justify']);

const HAS_HTML_TAG_RE = /<\/?[a-z][a-z0-9]*(?:\s[^>]*)?\/?>/i;

function decodeBasicEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);?/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');
}

export function stripHtmlToText(input: string): string {
  if (!input) return '';
  let out = input.replace(/<!--[\s\S]*?-->/g, ' ');
  for (const tag of DROP_WITH_CONTENT_TAGS) {
    out = out.replace(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'gi'), ' ');
  }
  out = out.replace(/<\/?(?:p|br|div|h[1-6]|li|blockquote|tr|hr)\b[^>]*>/gi, ' ');
  out = out.replace(/<[^>]+>/g, '');
  return decodeBasicEntities(out).replace(/\s+/g, ' ').trim();
}

export function safeRichHref(raw: string): string | null {
  const decoded = decodeBasicEntities(raw || '').replace(/[\u0000-\u0020\u007f]+/g, '').trim();
  if (!decoded) return null;
  if (decoded.startsWith('#')) return decoded;
  if (decoded.startsWith('/') && !decoded.startsWith('//')) return decoded;
  try {
    const u = new URL(decoded);
    if (['http:', 'https:', 'mailto:', 'tel:'].includes(u.protocol)) {
      return u.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function parseAttributes(rawAttrs: string): Map<string, string> {
  const attrs = new Map<string, string>();
  const re = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(rawAttrs)) !== null) {
    const name = m[1].toLowerCase();
    const val = m[2] ?? m[3] ?? m[4] ?? '';
    if (!attrs.has(name)) attrs.set(name, val);
  }
  return attrs;
}

function extractSafeAlign(styleRaw: string): string | null {
  const decoded = decodeBasicEntities(styleRaw);
  const m = decoded.match(/(?:^|;)\s*text-align\s*:\s*([a-zA-Z]+)/i);
  if (!m) return null;
  const val = m[1].toLowerCase();
  return ALLOWED_ALIGN_VALUES.has(val) ? val : null;
}

export function sanitizeRichHtml(raw: string): string {
  if (!raw) return '';
  let work = raw.replace(/\r\n/g, '\n');

  // Remove HTML comments and drop dangerous container tags (repeat to defeat nested tricks)
  for (let pass = 0; pass < 5; pass++) {
    const prev = work;
    work = work.replace(/<!--[\s\S]*?-->/g, '');
    for (const tag of DROP_WITH_CONTENT_TAGS) {
      const paired = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}\\s*>`, 'gi');
      work = work.replace(paired, '');
      const unclosed = new RegExp(`<${tag}\\b[^>]*>`, 'gi');
      work = work.replace(unclosed, '');
    }
    if (work === prev) break;
  }

  // Filter every remaining tag via strict allowlist
  work = work.replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)(\s[^>]*)?\/?>/g, (full, tagRaw: string, attrRaw = '') => {
    const tag = tagRaw.toLowerCase();
    const isClose = full.startsWith('</');
    if (!ALLOWED_TAGS.has(tag)) return '';
    const outTag = tag === 'strike' ? 's' : tag;
    if (isClose) {
      return VOID_TAGS.has(outTag) ? '' : `</${outTag}>`;
    }

    const attrs = parseAttributes(attrRaw);
    const safeAttrs: string[] = [];

    if (outTag === 'a') {
      const hrefRaw = attrs.get('href') || '';
      const safeHref = safeRichHref(hrefRaw);
      if (safeHref) {
        safeAttrs.push(`href="${escapeHtml(safeHref)}"`);
      }
      if ((attrs.get('target') || '').toLowerCase() === '_blank') {
        safeAttrs.push('target="_blank"');
        safeAttrs.push('rel="noopener noreferrer"');
      }
    }

    if (ALIGN_TAGS.has(outTag)) {
      const styleVal = attrs.get('style') || '';
      const align = extractSafeAlign(styleVal);
      if (align) {
        safeAttrs.push(`style="text-align:${align}"`);
      }
    }

    if (outTag === 'th' || outTag === 'td') {
      for (const spanAttr of ['colspan', 'rowspan'] as const) {
        const n = Number.parseInt(attrs.get(spanAttr) || '', 10);
        if (!Number.isNaN(n) && n >= 1 && n <= 10) {
          safeAttrs.push(`${spanAttr}="${n}"`);
        }
      }
    }

    const attrStr = safeAttrs.length ? ` ${safeAttrs.join(' ')}` : '';
    return `<${outTag}${attrStr}>`;
  });

  // Neutralize any stray unclosed `<` that did not match a tag
  return work.trim();
}

export function looksLikeRichHtml(raw: string): boolean {
  return HAS_HTML_TAG_RE.test(raw || '');
}

/**
 * Render `body_intro` safely for public pages while keeping H1/H2/H3, formatting,
 * lists, links, and tables intact AND applying auto-internal-link rules to text
 * nodes outside existing HTML tags/links.
 */
export function renderRichHtmlWithInternalLinks(
  raw: string,
  rules: InternalLinkRule[],
  currentPath: string,
): string {
  const input = (raw || '').trim();
  if (!input) return '';

  // Legacy plain-text fallback
  if (!looksLikeRichHtml(input)) {
    const paragraphs = input
      .replace(/\r\n/g, '\n')
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (paragraphs.length === 0) return '';
    return paragraphs
      .map((p) => `<p>${renderTextWithInternalLinks(p, rules, currentPath).replace(/\n/g, '<br>')}</p>`)
      .join('\n');
  }

  const sanitized = sanitizeRichHtml(input);
  if (!rules.length) return sanitized;

  const normCurrent = currentPath.replace(/\/+$/, '') || '/';
  const activeRules = rules
    .map((rule) => {
      if (!rule.is_active || !rule.keyword.trim()) return null;
      const href = safeInternalTargetUrl(rule.target_url);
      if (!href) return null;
      const normTarget = href.replace(/\/+$/, '') || '/';
      if (normTarget === normCurrent) return null;
      const escapedKw = escapeRegex(escapeHtml(rule.keyword.trim()));
      return {
        href,
        maxCount: Math.max(1, Math.min(5, rule.max_per_page || 1)),
        used: 0,
        regex: new RegExp(`(?<![A-Za-z0-9_])(${escapedKw})(?![A-Za-z0-9_])`, 'gi'),
      };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);

  if (!activeRules.length) return sanitized;

  // Split into HTML tags vs text segments; skip replacing inside <a>...</a> or heading tags?
  // Note: allow linking in paragraphs/lists/cells, skip inside <a> and <h1>-<h4> for clean SEO.
  const parts = sanitized.split(/(<[^>]+>)/g);
  let anchorDepth = 0;
  let headingDepth = 0;

  return parts
    .map((part) => {
      if (!part) return part;
      if (part.startsWith('<') && part.endsWith('>')) {
        const m = part.match(/^<(\/?)([a-z0-9]+)/i);
        if (m) {
          const isClose = m[1] === '/';
          const tag = m[2].toLowerCase();
          if (tag === 'a') anchorDepth = Math.max(0, anchorDepth + (isClose ? -1 : 1));
          if (/^h[1-4]$/.test(tag)) headingDepth = Math.max(0, headingDepth + (isClose ? -1 : 1));
        }
        return part;
      }

      if (anchorDepth > 0 || headingDepth > 0) return part;

      let work = part;
      const placeholders: string[] = [];
      for (const r of activeRules) {
        if (r.used >= r.maxCount) continue;
        r.regex.lastIndex = 0;
        work = work.replace(r.regex, (match) => {
          if (r.used >= r.maxCount) return match;
          r.used++;
          const idx = placeholders.length;
          placeholders.push(`<a class="auto-internal-link" href="${escapeHtml(r.href)}">${match}</a>`);
          return `\u0000IL${idx}\u0000`;
        });
      }
      return work.replace(/\u0000IL(\d+)\u0000/g, (_, idxStr) => placeholders[Number(idxStr)] ?? '');
    })
    .join('');
}

/**
 * Prepare stored content for the WYSIWYG editor so legacy plain-text rows open
 * as clean paragraphs instead of one collapsed line.
 */
export function toEditorHtml(raw: string | null | undefined): string {
  const input = (raw || '').trim();
  if (!input) return '';
  if (looksLikeRichHtml(input)) return sanitizeRichHtml(input);
  return input
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((p) => `<p>${escapeHtml(p.trim()).replace(/\n/g, '<br>')}</p>`)
    .join('\n');
}
