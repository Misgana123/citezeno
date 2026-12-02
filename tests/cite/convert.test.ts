import { describe, expect, it } from 'vitest';
import { countIn, doisIn, parsePasted } from '@/lib/cite/convert';

describe('converters', () => {
  it('collects distinct DOIs from links, prefixes and lines', () => {
    expect(doisIn('10.1038/nature14539\nhttps://doi.org/10.1002/qj.49710845502.\ndoi:10.1038/NATURE14539, 10.1126/science.185.4157.1124')).toEqual(['10.1038/nature14539', '10.1002/qj.49710845502', '10.1126/science.185.4157.1124']);
  });
  it('reads BibTeX and RIS through the library importer', () => {
    const bib = parsePasted('bibtex', '@article{k, title={Deep learning}, author={LeCun, Yann and Hinton, Geoffrey}, journal={Nature}, year={2015}, doi={10.1038/nature14539}}');
    expect(bib.sources).toHaveLength(1);
    expect(bib.sources[0]).toMatchObject({ title: 'Deep learning', year: 2015, doi: '10.1038/nature14539' });
    const ris = parsePasted('ris', 'TY  - BOOK\nAU  - Kahneman, Daniel\nTI  - Thinking, fast and slow\nPY  - 2011\nPB  - Farrar, Straus and Giroux\nER  - \n');
    expect(ris.sources[0]).toMatchObject({ type: 'book', title: 'Thinking, fast and slow', year: 2011 });
  });
  it('counts what a paste holds', () => {
    expect(countIn('bibtex', '@comment{x}\n@article{a,}\n@book{b,}')).toBe(2);
    expect(countIn('ris', 'TY  - JOUR\nER  - \nTY  - BOOK\nER  - ')).toBe(2);
    expect(countIn('doi', 'nothing here')).toBe(0);
  });
});
