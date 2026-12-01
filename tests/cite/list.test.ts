import { describe, expect, it } from 'vitest';
import { listHtml, listText, manualSource, nameOf, renderList } from '@/lib/cite/list';
import { SOURCE_GUIDES } from '@/lib/source-guides';
import type { Source } from '@/lib/types';

const [oke, tversky, lecun] = SOURCE_GUIDES[0].examples.map((e) => e.source);
const kahneman = SOURCE_GUIDES[1].examples[0].source;

describe('reference lists', () => {
  it('sorts author–date lists A–Z, with in-text forms', () => {
    const r = renderList('apa', [oke, lecun, kahneman]);
    expect(r.title).toBe('References');
    expect(r.numbered).toBe(false);
    expect(r.entries.map((e) => e.text.split(',')[0])).toEqual(['Kahneman', 'LeCun', 'Oke']);
    expect(r.entries[1].inText).toBe('(LeCun et al., 2015)');
    expect(r.entries[0].html).not.toContain('<a ');
  });
  it('numbers numeric styles in the order sources were added', () => {
    const r = renderList('ieee', [oke, lecun, kahneman]);
    expect(r.numbered).toBe(true);
    expect(r.entries.map((e) => e.label)).toEqual(['[1]', '[2]', '[3]']);
    expect(r.entries[0].text).toContain('T. R. Oke');
    expect(r.entries[2].inText).toBe('[3]');
    expect(listText(r).split('\n\n')[1].startsWith('[2] ')).toBe(true);
  });
  it('tells same-author, same-year works apart', () => {
    const twin: Source = { ...oke, id: 'oke-2', title: 'Another paper', doi: undefined, url: undefined };
    const r = renderList('apa', [oke, twin]);
    expect(r.entries.map((e) => e.inText)).toEqual(['(Oke, 1982a)', '(Oke, 1982b)']);
  });
  it('gives notes styles their first-note form', () => {
    const r = renderList('chicago', [tversky]);
    expect(r.entries[0].inText).toMatch(/^Amos Tversky and Daniel Kahneman, “Judgment under uncertainty/);
  });
  it('writes HTML the Word builder reads', () => {
    const html = listHtml(renderList('mla', [kahneman]));
    expect(html.startsWith('<h3>Works Cited</h3><p class="ref">')).toBe(true);
    expect(html).toContain('<i>Thinking, fast and slow</i>');
  });
  it('reads typed-in names and sources', () => {
    expect(nameOf('Oke, T. R.')).toEqual({ family: 'Oke', given: 'T. R.' });
    expect(nameOf('Daniel Kahneman')).toEqual({ family: 'Kahneman', given: 'Daniel' });
    expect(nameOf('World Health Organization Regional Office')).toEqual({ family: 'World Health Organization Regional Office', literal: true });
    const a = manualSource({ type: 'article', authors: 'Oke, T. R.', title: ' The energetic basis ', year: '1982', container: 'QJRMS', pages: '1-24', doi: 'https://doi.org/10.1002/qj.49710845502' })!;
    expect(a).toMatchObject({ type: 'article', title: 'The energetic basis', year: 1982, pages: '1–24', doi: '10.1002/qj.49710845502' });
    expect(manualSource({ type: 'book', authors: '', title: '', year: '' })).toBeNull();
  });
});
