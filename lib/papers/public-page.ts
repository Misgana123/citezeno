/* Public paper pages (/papers/[provider]/[pid]): the pure rules. A page exists
   for any paper in our local copy; only well-cited, unretracted papers with
   enough on the page are offered to search engines, and an abstract is shown
   only when the paper's licence allows it. */
import type { Name, Source, SourceType } from '../types';
import { parseName } from '../sources';
import { splitPaperId } from './ids';
import type { Paper } from './types';

/* papers cited at least this often are indexed… */
export const MIN_CITED = 10;
/* …and those without an open abstract need this many citations to carry the page on their citations alone */
export const MIN_CITED_WITHOUT_ABSTRACT = 100;
export const PER_SITEMAP = 50_000;

export function paperPath(id: string): string | null {
  const p = splitPaperId(id);
  return p ? `/papers/${encodeURIComponent(p.provider)}/${encodeURIComponent(p.providerId)}` : null;
}

/* the abstract, when its licence lets us show it (Creative Commons or public domain) */
export const openAbstract = (p: Paper): string | null => (p.abstract && /^(cc|public)/i.test(p.license || '') ? p.abstract : null);

export const indexable = (p: Paper) => !p.isRetracted && p.citedByCount >= MIN_CITED && (!!openAbstract(p) || p.citedByCount >= MIN_CITED_WITHOUT_ABSTRACT);

const TYPE: Record<string, SourceType> = {
  article: 'article', review: 'article', 'journal-article': 'article', preprint: 'preprint', 'posted-content': 'preprint', 'book-chapter': 'chapter',
  book: 'book', dataset: 'dataset', dissertation: 'thesis', thesis: 'thesis', 'proceedings-article': 'proceedings', report: 'report',
};

/* the paper as a record for the citation engine (when there's no fuller Crossref record) */
export function paperToSource(p: Paper): Source {
  return {
    id: p.id,
    provider: p.provider,
    type: TYPE[p.type || ''] || 'article',
    title: p.title,
    authors: p.authors.map((a) => parseName(a.name)).filter((n): n is Name => !!n),
    year: p.year,
    date: p.publicationDate || undefined,
    container: p.source || undefined,
    doi: p.doi || undefined,
    url: p.doi ? `https://doi.org/${p.doi}` : p.landingUrl || undefined,
  };
}

export const authorLine = (p: Paper, max = 6) => {
  const n = p.authors.map((a) => a.name);
  return n.length > max ? `${n.slice(0, max).join(', ')} et al.` : n.join(', ');
};

/* the fuller Crossref record over ours, field by field: an empty field never wipes a filled one */
export function mergeSource(base: Source, extra: Source | null | undefined): Source {
  if (!extra) return base;
  const out: Source = { ...base };
  for (const [k, v] of Object.entries(extra) as [keyof Source, unknown][]) {
    if (k === 'id' || k === 'provider' || v == null || v === '' || (Array.isArray(v) && !v.length)) continue;
    (out as Record<string, unknown>)[k] = v;
  }
  return out;
}

/* schema.org data for the page */
export function paperLd(p: Paper, s: Source, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: s.title.slice(0, 250),
    name: s.title,
    url,
    author: s.authors.slice(0, 20).map((a) => ({ '@type': a.literal ? 'Organization' : 'Person', name: a.literal ? a.family : [a.given, a.family].filter(Boolean).join(' ') })),
    ...(s.date || s.year ? { datePublished: s.date || String(s.year) } : {}),
    ...(s.container ? { isPartOf: { '@type': 'Periodical', name: s.container } } : {}),
    ...(s.publisher ? { publisher: { '@type': 'Organization', name: s.publisher } } : {}),
    ...(s.doi ? { sameAs: `https://doi.org/${s.doi}`, identifier: { '@type': 'PropertyValue', propertyID: 'DOI', value: s.doi } } : {}),
    ...(openAbstract(p) ? { abstract: openAbstract(p) } : {}),
    ...(p.topics.length ? { keywords: p.topics.slice(0, 8).join(', ') } : {}),
    ...(p.language ? { inLanguage: p.language } : {}),
  };
}

export const TYPE_LABEL: Record<SourceType, string> = {
  article: 'Journal article', book: 'Book', chapter: 'Book chapter', web: 'Web page', preprint: 'Preprint', proceedings: 'Conference paper', dataset: 'Dataset', thesis: 'Thesis', report: 'Report',
};
