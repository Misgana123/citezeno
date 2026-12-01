/* A reference list in one style: ordered, numbered and disambiguated the way
   the style wants, with each source's in-text form. Pure: used by the free
   generator and converters (components/tools) and their tests. */
import { STYLES, disambiguate, esc, numericMarker, plain, sortKey } from '../styles';
import type { Name, Source } from '../types';

export type ListEntry = { id: string; html: string; text: string; inText: string; label?: string };
export type RenderedList = { title: string; numbered: boolean; entries: ListEntry[] };

/* Author–date and notes styles sort A–Z; numeric styles keep the order the
   sources were added (the order they'd first be cited in). */
export function renderList(styleId: string, sources: Source[]): RenderedList {
  const st = STYLES[styleId] || STYLES.apa;
  const numbered = st.family === 'numeric';
  const list = numbered ? [...sources] : [...sources].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  const ctx = disambiguate(st, list);
  const entries = list.map((s, i) => {
    const label = numbered ? (st.marker === 'bracket' ? `[${i + 1}]` : `${i + 1}.`) : undefined;
    const body = st.entry(s, ctx).replace(/<a [^>]*>([^<]*)<\/a>/g, '$1');
    const inText = st.family === 'author-date' ? st.cite!([s], ctx) : numbered ? numericMarker(st, [i + 1]) : st.note!(s, true, ctx).replace(/<a [^>]*>([^<]*)<\/a>/g, '$1');
    return { id: s.id || String(i), html: body, text: plain(body), inText: plain(inText), label };
  });
  return { title: st.listTitle, numbered, entries };
}

/* plain text for the clipboard: one reference per paragraph */
export const listText = (r: RenderedList) => r.entries.map((e) => (e.label ? `${e.label} ${e.text}` : e.text)).join('\n\n');

/* HTML for the clipboard (keeps italics when pasted into Word or Docs) and for the
   Word download (lib/docmodel.ts reads <h3> as a heading and p.ref as a reference) */
export const listHtml = (r: RenderedList) =>
  `<h3>${esc(r.title)}</h3>` + r.entries.map((e) => `<p class="ref">${e.label ? `<span class="rn">${esc(e.label)}</span> ` : ''}${e.html}</p>`).join('');

/* ---------- typing a source in ---------- */

export type ManualFields = {
  type: 'article' | 'book';
  authors: string; // one per line: "Surname, Given names" (or an organisation)
  title: string;
  year: string;
  container?: string; // journal
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  publisher?: string;
  place?: string;
};

/* "Surname, Given" or "Given Surname"; a line with no comma and 4+ words is an organisation */
export function nameOf(line: string): Name | null {
  const t = line.trim().replace(/\s+/g, ' ');
  if (!t) return null;
  if (t.includes(',')) {
    const [family, ...rest] = t.split(',');
    return { family: family.trim(), given: rest.join(',').trim() || undefined };
  }
  const parts = t.split(' ');
  if (parts.length === 1 || parts.length >= 4) return { family: t, literal: parts.length >= 4 };
  return { family: parts.at(-1)!, given: parts.slice(0, -1).join(' ') };
}

export function manualSource(f: ManualFields): Source | null {
  const title = f.title.trim();
  if (!title) return null;
  const year = /^\d{4}$/.test(f.year.trim()) ? Number(f.year.trim()) : null;
  const doi = (f.doi || '').trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '') || undefined;
  const base: Source = {
    id: `manual:${Date.now().toString(36)}:${Math.random().toString(36).slice(2, 7)}`,
    provider: 'Typed in',
    type: f.type,
    title,
    authors: f.authors.split('\n').map(nameOf).filter((n): n is Name => !!n),
    year,
  };
  const opt = (v?: string) => (v && v.trim() ? v.trim() : undefined);
  return f.type === 'article'
    ? { ...base, container: opt(f.container), volume: opt(f.volume), issue: opt(f.issue), pages: opt(f.pages)?.replace(/-/g, '–'), doi, url: doi ? `https://doi.org/${doi}` : undefined }
    : { ...base, publisher: opt(f.publisher), place: opt(f.place) };
}
