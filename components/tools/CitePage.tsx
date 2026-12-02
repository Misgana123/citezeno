'use client';

import { useMemo, useState } from 'react';
import { renderList } from '@/lib/cite/list';
import type { Source } from '@/lib/types';
import { copyRich, downloadBibtex } from './clip';
import './cite-page.css';

const STYLES: [string, string][] = [
  ['apa', 'APA'],
  ['mla', 'MLA'],
  ['chicago', 'Chicago'],
  ['harvard', 'Harvard'],
];

/* "Cite this page" (13B): the bar at the end of a guide, comparison or
   source-type page, in four styles, with Copy and a BibTeX file. APA, the
   default, has no "accessed" date, so the server and browser render the same. */
export function CitePage({ title, url, updated }: { title: string; url: string; updated: string }) {
  const [style, setStyle] = useState('apa');
  const source = useMemo<Source>(
    () => ({ id: url, provider: 'Citexiv', type: 'web', title, authors: [{ family: 'Citexiv', literal: true }], site: 'Citexiv', year: Number(updated.slice(0, 4)), date: updated, url }),
    [title, url, updated],
  );
  const entry = useMemo(() => renderList(style, [source]).entries[0], [style, source]);
  const name = STYLES.find(([id]) => id === style)![1];

  return (
    <section className="cpage" aria-labelledby="cpage-h">
      <h2 className="cpage-lab" id="cpage-h">
        Cite this page
      </h2>
      <div className="cpage-seg" role="group" aria-label="Citation style">
        {STYLES.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={style === id} onClick={() => setStyle(id)}>
            {label}
          </button>
        ))}
      </div>
      <p className="cpage-ref" aria-live="polite" dangerouslySetInnerHTML={{ __html: entry.html }} />
      <div className="cpage-row">
        <button type="button" className="btn btn-thread btn-sm" onClick={() => copyRich(entry.html, entry.text, `${name} citation copied`)}>
          Copy
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => downloadBibtex([source])}>
          BibTeX
        </button>
      </div>
    </section>
  );
}
