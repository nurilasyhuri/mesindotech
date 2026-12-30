export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

/**
 * Convert simple contributor prose (`## Subjudul`, `- poin`, blank-line paragraphs)
 * into the ArticleSection[] format stored in `articles.sections_json`.
 */
export function plainTextToSections(raw: string): ArticleSection[] {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const sections: ArticleSection[] = [];
  let current: ArticleSection | null = null;
  let paraBuf: string[] = [];

  const ensureCurrent = () => {
    if (!current) {
      current = { heading: 'Pembahasan', paragraphs: [] };
      sections.push(current);
    }
    return current;
  };

  const flushPara = () => {
    const text = paraBuf.join(' ').trim();
    if (text) {
      ensureCurrent().paragraphs.push(text);
    }
    paraBuf = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushPara();
      continue;
    }
    if (trimmed.startsWith('## ')) {
      flushPara();
      current = { heading: trimmed.slice(3).trim() || 'Bagian', paragraphs: [] };
      sections.push(current);
      continue;
    }
    if (trimmed.startsWith('- ')) {
      flushPara();
      const sec = ensureCurrent();
      if (!sec.bullets) sec.bullets = [];
      sec.bullets.push(trimmed.slice(2).trim());
      continue;
    }
    paraBuf.push(trimmed);
  }
  flushPara();

  return sections.filter((s) => s.paragraphs.length > 0 || (s.bullets && s.bullets.length > 0));
}

export function sectionsToPlainText(rawJson: string | null | undefined): string {
  if (!rawJson) return '';
  try {
    const parsed = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) return '';
    return parsed
      .map((sec) => {
        const parts: string[] = [];
        if (sec?.heading) parts.push(`## ${String(sec.heading).trim()}`);
        if (Array.isArray(sec?.paragraphs)) {
          for (const p of sec.paragraphs) {
            if (typeof p === 'string' && p.trim()) parts.push(p.trim());
          }
        }
        if (Array.isArray(sec?.bullets) && sec.bullets.length > 0) {
          parts.push(
            sec.bullets
              .filter((b: unknown) => typeof b === 'string' && b.trim())
              .map((b: string) => `- ${b.trim()}`)
              .join('\n'),
          );
        }
        return parts.join('\n\n');
      })
      .filter(Boolean)
      .join('\n\n');
  } catch {
    return '';
  }
}

export function estimateReadTime(plainText: string): string {
  const words = plainText.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 180));
  return `${mins} menit baca`;
}
