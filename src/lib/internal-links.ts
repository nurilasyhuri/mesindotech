import { getDb, type InternalLinkRule } from './db';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function safeInternalTargetUrl(raw: string): string | null {
  const v = (raw || '').trim();
  if (!v) return null;
  if (v.startsWith('/') && !v.startsWith('//')) return v;
  try {
    const u = new URL(v);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
  } catch {
    return null;
  }
  return null;
}

export function getActiveInternalLinkRules(): InternalLinkRule[] {
  const db = getDb();
  return db
    .prepare('SELECT * FROM internal_links WHERE is_active = 1 ORDER BY length(keyword) DESC, id ASC')
    .all() as unknown as InternalLinkRule[];
}

export function getAllInternalLinkRules(): InternalLinkRule[] {
  const db = getDb();
  return db
    .prepare('SELECT * FROM internal_links ORDER BY is_active DESC, keyword ASC')
    .all() as unknown as InternalLinkRule[];
}

/**
 * XSS-safe auto-internal-link injector.
 * Escapes HTML entities first, then replaces whole-word matches using placeholders
 * so rules never corrupt each other's generated <a> attributes.
 */
export function renderTextWithInternalLinks(
  plainText: string,
  rules: InternalLinkRule[],
  currentPath: string,
): string {
  if (!plainText) return '';
  let work = escapeHtml(plainText);
  if (!rules.length) return work;

  const placeholders: string[] = [];
  const normCurrent = currentPath.replace(/\/+$/, '') || '/';

  for (const rule of rules) {
    if (!rule.is_active || !rule.keyword.trim()) continue;
    const href = safeInternalTargetUrl(rule.target_url);
    if (!href) continue;
    const normTarget = href.replace(/\/+$/, '') || '/';
    if (normTarget === normCurrent) continue;

    const maxCount = Math.max(1, Math.min(5, rule.max_per_page || 1));
    let replaced = 0;
    const escapedKw = escapeRegex(escapeHtml(rule.keyword.trim()));
    const regex = new RegExp(`(?<![A-Za-z0-9_])(${escapedKw})(?![A-Za-z0-9_])`, 'gi');

    work = work.replace(regex, (match) => {
      if (replaced >= maxCount) return match;
      replaced++;
      const idx = placeholders.length;
      placeholders.push(`<a class="auto-internal-link" href="${escapeHtml(href)}">${match}</a>`);
      return `\u0000IL${idx}\u0000`;
    });
  }

  return work.replace(/\u0000IL(\d+)\u0000/g, (_, idxStr) => placeholders[Number(idxStr)] ?? '');
}
