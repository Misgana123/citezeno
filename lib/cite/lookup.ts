/* Finds the record behind a generator input, in the browser, with the same
   public sources the citation studio uses (lib/sources.ts): Crossref and
   OpenAlex for DOIs and titles, Open Library for ISBNs and books, Wikipedia
   for Wikipedia links. Nothing goes through our servers and nothing costs credits. */
import { PROVIDERS, crossrefDOIRecord, keyOf, merge, openalexDOI, openlibraryEdition, openlibraryISBN } from '../sources';
import type { Source } from '../types';
import type { CiteInput } from './input';

export type LookupResult =
  /* one record: cite it */
  | { kind: 'found'; source: Source; retracted: boolean; notice?: string }
  /* a title search: let the person pick */
  | { kind: 'choose'; sources: Source[] }
  | { kind: 'none'; message: string };

const MAX_CHOICES = 6;

export async function lookup(input: CiteInput): Promise<LookupResult> {
  switch (input.kind) {
    case 'empty':
      return { kind: 'none', message: 'Paste a DOI, an ISBN, a Wikipedia link or a title first.' };
    case 'doi': {
      const [cr, oa] = await Promise.all([crossrefDOIRecord(input.value).catch(() => null), openalexDOI(input.value).catch(() => null)]);
      const source = cr?.source || oa;
      if (!source) return { kind: 'none', message: `No record for the DOI ${input.value} in Crossref or OpenAlex. Check it for typos.` };
      const retraction = cr?.notices.find((n) => n.kind === 'retraction');
      return { kind: 'found', source: withId(source), retracted: !!(retraction || oa?.retracted), notice: retraction?.doi ? `https://doi.org/${retraction.doi}` : undefined };
    }
    case 'isbn': {
      // the work's title and authors (cleaner), that edition's publisher, place and year
      const [work, edition] = await Promise.all([openlibraryISBN(input.value).catch(() => null), openlibraryEdition(input.value).catch(() => null)]);
      const source = work && edition ? { ...work, publisher: edition.publisher || work.publisher, place: edition.place || undefined, year: edition.year || work.year, isbn: input.value } : edition || work;
      return source ? { kind: 'found', source: withId(source), retracted: false } : { kind: 'none', message: `No book with the ISBN ${input.value} in Open Library. Try its title instead.` };
    }
    case 'wikipedia': {
      if (input.lang !== 'en') return { kind: 'none', message: 'Only English Wikipedia links can be cited here for now.' };
      const found = await PROVIDERS.wikipedia.fn(input.value, { limit: 4 }).catch(() => []);
      const exact = found.find((s) => s.title.toLowerCase() === input.value.toLowerCase()) || found[0];
      return exact ? { kind: 'found', source: withId(exact), retracted: false } : { kind: 'none', message: `Couldn’t find the Wikipedia article “${input.value}”.` };
    }
    case 'url':
      return { kind: 'none', message: 'Web pages other than Wikipedia can’t be read from your browser yet. Paste the page’s DOI if it has one, or enter it yourself as an article or a book.' };
    case 'title': {
      const q = input.value.slice(0, 300);
      const [cr, oa, ol] = await Promise.all([
        PROVIDERS.crossref.fn(q, { limit: 5 }).catch(() => []),
        PROVIDERS.openalex.fn(q, { limit: 5 }).catch(() => []),
        PROVIDERS.openlibrary.fn(q, { limit: 3 }).catch(() => []),
      ]);
      const seen = new Map<string, Source>();
      for (const s of [...cr, ...oa, ...ol]) {
        if (s.retracted) continue; // retracted works are left out of search results
        const k = keyOf(s);
        seen.set(k, seen.has(k) ? merge(seen.get(k)!, s) : s);
      }
      const sources = [...seen.values()].slice(0, MAX_CHOICES).map(withId);
      return sources.length ? { kind: 'choose', sources } : { kind: 'none', message: 'Nothing matched that title in Crossref, OpenAlex or Open Library. Try fewer words, or the DOI.' };
    }
  }
}

/* every record in a list needs a stable id (the style engine keys suffixes on it) */
export const withId = (s: Source): Source => ({ ...s, id: s.id || keyOf(s) });
