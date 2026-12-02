import { describe, expect, it } from 'vitest';
import { fieldsOf, pattern, patternRules } from '@/lib/cite/pattern';
import { ORDER } from '@/lib/styles';
import type { SourceType } from '@/lib/types';

const TYPES: [SourceType, string][] = [['article', 'article title'], ['book', 'book title'], ['web', 'article title']];

describe('the pattern', () => {
  it('names each part in the order the style puts it', () => {
    expect(fieldsOf(pattern('apa', 'article'))).toEqual(['author', 'year', 'title', 'container', 'volume', 'issue', 'pages', 'doi']);
    expect(fieldsOf(pattern('mla', 'book'))).toEqual(['author', 'title', 'publisher', 'year']);
    expect(pattern('ieee', 'article').find((p) => p.field === 'author')?.text).toBe('G. N. Surname');
  });
  it('never leaks markers and keeps tags balanced, in every style', () => {
    for (const id of ORDER)
      for (const [type] of TYPES)
        for (const p of pattern(id, type)) {
          expect(p.html, `${id} ${type}`).not.toMatch(/[-]/);
          expect((p.html.match(/<i>/g) || []).length, `${id} ${type} ${p.html}`).toBe((p.html.match(/<\/i>/g) || []).length);
        }
  });
  it('reads rules off what the engine prints', () => {
    expect(patternRules('apa', 'book', 'book title')).toContain('Leave out the city of publication: give only the publisher.');
    expect(patternRules('chicago', 'book', 'book title')).toContain('Give the city of publication before the publisher.');
    expect(patternRules('acs', 'book', 'book title')).toContain('Give the city of publication after the publisher.');
    expect(patternRules('harvard', 'article', 'article title')).toContain('Introduce the DOI link with “Available at:”.');
    expect(patternRules('mla', 'article', 'article title')).toContain('Write “vol.” and “no.” before the volume and issue numbers.');
    expect(patternRules('vancouver', 'article', 'article title')).toContain('Number the references in the order you first cite them.');
    expect(patternRules('apa', 'web', 'article title')[0]).toMatch(/starts? the reference with the article title/i);
  });
  it('gives every style and type a handful of rules', () => {
    for (const id of ORDER) for (const [type, noun] of TYPES) expect(patternRules(id, type, noun).length, `${id} ${type}`).toBeGreaterThanOrEqual(3);
  });
});
