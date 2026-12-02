import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCE_GUIDES } from '@/lib/source-guides';
import { ORDER, SPECIMENS, STYLES, plain, specimen } from '@/lib/styles';

/* Output of every style for journal articles, books and Wikipedia entries, saved
   before the other source types were added: those three must not change. */
const BEFORE: Record<string, string> = JSON.parse(readFileSync('tests/fixtures/style-output.json', 'utf8'));
const OLD = [...Object.values(SPECIMENS), ...SOURCE_GUIDES.filter((g) => ['journal-article', 'book', 'wikipedia'].includes(g.slug)).flatMap((g) => g.examples.map((e) => e.source))];

describe('citation engine', () => {
  it('formats articles, books and Wikipedia entries exactly as before', () => {
    for (const id of ORDER)
      for (const s of OLD) {
        const sp = specimen(id, s);
        expect(sp.entry, `${id} ${s.id}`).toBe(BEFORE[`${id}|${s.id}|entry`]);
        expect(String(sp.inText), `${id} ${s.id}`).toBe(BEFORE[`${id}|${s.id}|intext`]);
        expect(STYLES[id].note!(s, false, { suffix: new Map() }), `${id} ${s.id}`).toBe(BEFORE[`${id}|${s.id}|note2`]);
      }
  });

  it('formats every other source type in every style, without gaps', () => {
    for (const g of SOURCE_GUIDES.filter((x) => !['journal-article', 'book', 'wikipedia'].includes(x.slug)))
      for (const id of ORDER) {
        const e = plain(specimen(id, g.examples[0].source).entry);
        expect(e, `${id} ${g.slug}`).not.toMatch(/undefined|null|NaN|\[object|\(\)|, ,|\.\.(?!\.)|\s[,.]/);
        expect(e.length, `${id} ${g.slug}`).toBeGreaterThan(40);
      }
  });

  it('shows what each type needs', () => {
    const t = (slug: string, id: string) => plain(specimen(id, SOURCE_GUIDES.find((g) => g.slug === slug)!.examples[0].source).entry);
    expect(t('book-chapter', 'apa')).toContain('In K. A. Ericsson, N. Charness, P. J. Feltovich, & R. R. Hoffman (Eds.), The Cambridge handbook');
    expect(t('book-chapter', 'mla')).toContain('edited by K. Anders Ericsson');
    expect(t('thesis', 'apa')).toContain('[Master’s thesis, Massachusetts Institute of Technology]');
    expect(t('thesis', 'ieee')).toContain('M.S. thesis');
    expect(t('report', 'apa')).toContain('(Report No. w4509)');
    expect(t('dataset', 'apa')).toContain('[Data set]');
    expect(t('preprint', 'apa')).toContain('(arXiv:1706.03762). arXiv.');
    expect(t('preprint', 'acs')).toContain('Kaiser, Ł.');
    expect(t('website', 'apa')).toBe('U.S. Environmental Protection Agency. (n.d.). Using trees and vegetation to reduce heat islands. https://www.epa.gov/heatislands/using-trees-and-vegetation-reduce-heat-islands');
  });
});
