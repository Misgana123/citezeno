'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Icon } from '@/components/Icon';
import { countIn, doisIn, parsePasted, type ConvertMode } from '@/lib/cite/convert';
import { renderList } from '@/lib/cite/list';
import { withId } from '@/lib/cite/lookup';
import { crossrefDOIRecord, pool } from '@/lib/sources';
import { STYLE_GUIDES } from '@/lib/style-guides';
import { ORDER } from '@/lib/styles';
import type { Source } from '@/lib/types';
import { copyList, downloadWord } from './clip';

const TABS: { mode: ConvertMode; href: string; label: string }[] = [
  { mode: 'doi', href: '/tools/doi-to-citation', label: 'DOIs → citations' },
  { mode: 'bibtex', href: '/tools/bibtex-converter', label: 'BibTeX → a style' },
  { mode: 'ris', href: '/tools/ris-converter', label: 'RIS → a style' },
];
const PLACEHOLDER: Record<ConvertMode, string> = {
  doi: '10.1038/nature14539\n10.1002/qj.49710845502\nhttps://doi.org/10.1126/science.185.4157.1124',
  bibtex: '@article{lecun2015deep,\n  title = {Deep learning},\n  author = {LeCun, Yann and Bengio, Yoshua and Hinton, Geoffrey},\n  journal = {Nature}, volume = {521}, number = {7553},\n  pages = {436--444}, year = {2015}, doi = {10.1038/nature14539}\n}',
  ris: 'TY  - JOUR\nAU  - LeCun, Yann\nAU  - Bengio, Yoshua\nAU  - Hinton, Geoffrey\nTI  - Deep learning\nJO  - Nature\nVL  - 521\nIS  - 7553\nSP  - 436\nEP  - 444\nPY  - 2015\nDO  - 10.1038/nature14539\nER  - ',
};
const UNIT: Record<ConvertMode, [string, string]> = { doi: ['DOI', 'DOIs'], bibtex: ['entry', 'entries'], ris: ['record', 'records'] };

/* The free converters (DOIs, BibTeX, RIS) in one card; each tab is its own page. */
export function Converter({ mode }: { mode: ConvertMode }) {
  const [style, setStyle] = useState('apa');
  const [text, setText] = useState('');
  const [sources, setSources] = useState<Source[]>([]);
  const [failed, setFailed] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const count = useMemo(() => countIn(mode, text), [mode, text]);
  const rendered = useMemo(() => renderList(style, sources), [style, sources]);
  const ids = useMemo(() => new Map(sources.map((s) => [s.id, s.doi || s.isbn || ''])), [sources]);

  const convert = async () => {
    setFailed([]);
    if (mode !== 'doi') {
      const r = parsePasted(mode, text);
      setSources(r.sources);
      setFailed(r.failed);
      return;
    }
    setBusy(true);
    const dois = doisIn(text);
    const found: (Source | null)[] = new Array(dois.length).fill(null);
    await pool(
      dois.map((d, i) => async () => {
        const r = await crossrefDOIRecord(d).catch(() => null);
        found[i] = r ? withId(r.source) : null;
      }),
      4,
    );
    setSources(found.filter((s): s is Source => !!s));
    setFailed(dois.filter((_, i) => !found[i]).map((d) => `${d}: not found in Crossref`));
    setBusy(false);
  };

  const [one, many] = UNIT[mode];
  return (
    <div className="cv-card">
      <div className="cv-top">
        <nav className="seg" aria-label="Converters">
          {TABS.map((t) => (
            <Link key={t.mode} href={t.href} className={t.mode === mode ? 'on' : undefined} aria-current={t.mode === mode ? 'page' : undefined}>
              {t.label}
            </Link>
          ))}
        </nav>
        <select className="select" value={style} onChange={(e) => setStyle(e.target.value)} aria-label="Citation style">
          {ORDER.filter((id) => STYLE_GUIDES[id]).map((id) => (
            <option key={id} value={id}>
              {STYLE_GUIDES[id].label}
            </option>
          ))}
        </select>
      </div>
      <textarea className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder={PLACEHOLDER[mode]} aria-label={`Paste ${many}`} spellCheck={false} />
      <div className="ck-pane-f">
        <span className="small">
          {count} {count === 1 ? one : many}
        </span>
        <button type="button" className="btn btn-thread" disabled={!count || busy} onClick={convert}>
          {busy ? 'Looking up…' : 'Convert'} <Icon name="arrow" />
        </button>
      </div>
      {failed.length > 0 && <p className="cv-fail">{failed.length === 1 ? failed[0] : `${failed.length} couldn’t be converted: ${failed.slice(0, 3).join('; ')}${failed.length > 3 ? '…' : ''}`}</p>}
      {rendered.entries.length > 0 && (
        <>
          <div className="cv-out" aria-live="polite">
            {rendered.entries.map((e) => (
              <div key={e.id} className="cv-item">
                <p className="t-ref" dangerouslySetInnerHTML={{ __html: (e.label ? `${e.label} ` : '') + e.html }} />
                {ids.get(e.id) && <code>{ids.get(e.id)}</code>}
              </div>
            ))}
          </div>
          <div className="ck-pane-f">
            <span className="small">
              {rendered.numbered ? 'Numbered' : 'Sorted A–Z'} · {rendered.entries.length} {rendered.entries.length === 1 ? 'reference' : 'references'}
            </span>
            <span className="t-acts">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => copyList(rendered)}>
                <Icon name="copy" /> Copy all
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => downloadWord(rendered)}>
                <Icon name="download" /> Word
              </button>
            </span>
          </div>
        </>
      )}
    </div>
  );
}
