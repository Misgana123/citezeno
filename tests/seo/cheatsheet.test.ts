import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { cheatSheetPdf, htmlRuns } from '@/lib/cite/cheatsheet';
import { STYLE_GUIDES } from '@/lib/style-guides';

/* The printable cheat sheets (/styles/[id]/cheat-sheet.pdf). */

describe('cheat sheets', () => {
  it('keep the engine’s italics and bold', () => {
    expect(htmlRuns('Oke, T. R. (1982). Title. <i>Journal, 108</i>(455), 1&ndash;24 &amp; <b>more</b>.')).toEqual([
      { text: 'Oke, T. R. (1982). Title. ' },
      { text: 'Journal, 108', i: true },
      { text: '(455), 1–24 & ' },
      { text: 'more', b: true },
      { text: '.' },
    ]);
    expect(htmlRuns('<a href="x">link</a> <i><b>both</b></i>')).toEqual([{ text: 'link ' }, { text: 'both', i: true, b: true }]);
  });

  it('fit every style on one titled A4 page', async () => {
    for (const [id, g] of Object.entries(STYLE_GUIDES)) {
      const pdf = await PDFDocument.load(await cheatSheetPdf(id, g));
      expect(pdf.getPageCount(), id).toBe(1);
      expect(pdf.getTitle(), id).toBe(`${g.label} cheat sheet`);
      const { width, height } = pdf.getPage(0).getSize();
      expect([Math.round(width), Math.round(height)]).toEqual([595, 842]);
    }
  });

  it('are in the sitemap', () => {
    const urls = sitemap().map((e) => e.url);
    for (const id of Object.keys(STYLE_GUIDES)) expect(urls.some((u) => u.endsWith(`/styles/${id}/cheat-sheet.pdf`)), id).toBe(true);
  });
});
