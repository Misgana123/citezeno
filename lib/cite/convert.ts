/* The converters' pure parts: DOIs out of pasted text, and BibTeX/RIS through the
   library importer (lib/bibimport.ts). Lookups for DOIs run in the component. */
import { parseBibtex, parseRis } from '../bibimport';
import type { Source } from '../types';

export type ConvertMode = 'doi' | 'bibtex' | 'ris';
export const MAX_CONVERT = 100;

/* every distinct DOI in the text, in order (links and "doi:" prefixes are fine) */
export function doisIn(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/\b10\.\d{4,9}\/[^\s"<>,;]+/gi)) {
    const d = decodeURIComponent(m[0]).replace(/[.)\]}>]+$/, '');
    if (!out.some((x) => x.toLowerCase() === d.toLowerCase())) out.push(d);
  }
  return out.slice(0, MAX_CONVERT);
}

export function parsePasted(mode: Exclude<ConvertMode, 'doi'>, text: string): { sources: Source[]; failed: string[] } {
  const r = mode === 'bibtex' ? parseBibtex(text) : parseRis(text);
  return {
    sources: r.sources.slice(0, MAX_CONVERT).map((s, i) => ({ ...s, id: s.id || `${mode}-${i}` })),
    failed: r.failed.map((f) => `${f.label}: ${f.reason}`),
  };
}

/* how many items a paste holds, for the counter under the box */
export function countIn(mode: ConvertMode, text: string): number {
  if (mode === 'doi') return doisIn(text).length;
  if (mode === 'bibtex') return (text.match(/@\w+\s*\{/g) || []).filter((m) => !/@(comment|preamble|string)/i.test(m)).length;
  return (text.match(/^TY {2}- /gm) || []).length;
}
