'use client';

import { copyRich } from '@/components/tools/clip';
import { bibtex, ris } from '@/lib/styles';
import type { Source } from '@/lib/types';

export type CiteRow = { id: string; label: string; html: string; text: string };

/* "How to cite this paper": every style, each with its own Copy, then the
   BibTeX and RIS files. The citations are rendered on the server; this only
   copies and downloads them. */
export function PaperCite({ rows, source, file }: { rows: CiteRow[]; source: Source; file: string }) {
  const save = async (text: string, type: string, ext: string) => {
    const { saveBlob } = await import('@/lib/docmodel');
    saveBlob(text, type, `${file}.${ext}`);
  };
  return (
    <>
      <ul className="pp-styles">
        {rows.map((r) => (
          <li key={r.id}>
            <b>{r.label}</b>
            <span dangerouslySetInnerHTML={{ __html: r.html }} />
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => copyRich(r.html, r.text, `${r.label} citation copied`)} aria-label={`Copy the ${r.label} citation`}>
              Copy
            </button>
          </li>
        ))}
      </ul>
      <div className="pp-files">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => save(bibtex([source]), 'application/x-bibtex', 'bib')}>
          Download BibTeX
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => save(ris([source]), 'application/x-research-info-systems', 'ris')}>
          Download RIS
        </button>
      </div>
    </>
  );
}
