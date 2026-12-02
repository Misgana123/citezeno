import { describe, expect, it } from 'vitest';
import { fileWay } from '@/components/shelf/add/file-way';

/* Files dropped or chosen in Add papers go to the right way in. */
const f = (name: string, type = '') => ({ name, type }) as File;

describe('files dropped on Add papers', () => {
  it('uploads PDFs, by type or by name', () => {
    expect(fileWay([f('a.pdf', 'application/pdf'), f('B.PDF'), f('notes.docx')])).toEqual({ way: 'pdf', files: [f('a.pdf', 'application/pdf'), f('B.PDF')] });
  });

  it('imports a reference file, one at a time, even next to PDFs', () => {
    expect(fileWay([f('paper.pdf'), f('library.bib'), f('more.ris')])).toEqual({ way: 'import', files: [f('library.bib')] });
    expect(fileWay([f('export.RIS')])?.way).toBe('import');
    expect(fileWay([f('refs.bibtex')])?.way).toBe('import');
  });

  it('leaves anything else out', () => {
    expect(fileWay([f('photo.png', 'image/png'), f('notes.txt', 'text/plain')])).toBeNull();
    expect(fileWay([])).toBeNull();
  });
});
