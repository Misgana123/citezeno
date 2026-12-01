'use client';

import { useCallback, useMemo, useState, type FormEvent } from 'react';
import { Icon } from '@/components/Icon';
import { manualSource, renderList, type ManualFields } from '@/lib/cite/list';
import { STYLE_GUIDES } from '@/lib/style-guides';
import { ORDER, STYLES } from '@/lib/styles';
import type { Source } from '@/lib/types';
import { copyList, downloadBibtex, downloadWord } from './clip';
import { sourceLine, useLookup } from './useLookup';
import { useRefList } from './useRefList';

const EXAMPLE_WIKI = 'https://en.wikipedia.org/wiki/Urban_heat_island';

/* The free citation generator on each style page: a navy band with the input,
   and the reference list growing on a sheet of paper below it. Lookups run in
   the browser against Crossref, OpenAlex, Open Library and Wikipedia; the list
   is kept in this browser. */
export function CiteBox({ initialStyle }: { initialStyle: string }) {
  const [style, setStyle] = useState(initialStyle);
  const [q, setQ] = useState('');
  const [manual, setManual] = useState(false);
  const [showInText, setShowInText] = useState(false);
  const [newId, setNewId] = useState<string | null>(null);
  const { list, add, remove } = useRefList();
  const cite = useCallback(
    (s: Source) => {
      add(s);
      setNewId(s.id || null);
      setQ('');
    },
    [add],
  );
  const look = useLookup(cite);
  const rendered = useMemo(() => renderList(style, list), [style, list]);
  const label = STYLE_GUIDES[style]?.label || style;
  const inTextLabel = STYLES[style]?.family === 'notes' ? 'First note' : 'In text';

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (q.trim()) look.run(q);
  };
  const tryIt = (v: string) => {
    setQ(v);
    setManual(false);
    look.run(v);
  };

  return (
    <section className="cb" id="cite" aria-label="Citation generator">
      <div className="cb-top">
        <span className="kicker">Cite anything in</span>
        <label className="cb-style">
          <span className="sr-only">Citation style</span>
          <select value={style} onChange={(e) => setStyle(e.target.value)}>
            {ORDER.filter((id) => STYLE_GUIDES[id]).map((id) => (
              <option key={id} value={id}>
                {STYLE_GUIDES[id].label}
              </option>
            ))}
          </select>
          <Icon name="chevron" />
        </label>
        <span className="t-free">
          <i /> Free · no account
        </span>
      </div>

      <form className="t-row" onSubmit={submit}>
        <div className="t-in">
          <Icon name="search" />
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Paste a DOI, an ISBN, a Wikipedia link or a title" aria-label="DOI, ISBN, Wikipedia link or title" />
        </div>
        <button className="btn btn-thread" disabled={look.busy || !q.trim()}>
          {look.busy ? 'Looking…' : 'Cite'} <Icon name="arrow" />
        </button>
      </form>
      <p className="cb-try">
        Try:
        <button type="button" onClick={() => tryIt('10.1038/nature14539')}>10.1038/nature14539</button>
        <button type="button" onClick={() => tryIt('9780300122237')}>9780300122237</button>
        <button type="button" onClick={() => tryIt(EXAMPLE_WIKI)}>a Wikipedia link</button>
        <button type="button" onClick={() => setManual((m) => !m)} aria-expanded={manual}>
          Enter it myself
        </button>
      </p>

      <div aria-live="polite">
        {look.message && <p className="cb-msg">{look.message}</p>}
        {look.retracted && (
          <div className="cb-msg">
            <b>This work has been retracted.</b> {look.retracted.notice && <a href={look.retracted.notice} target="_blank" rel="noopener noreferrer">Read the notice</a>}
            <div className="t-acts">
              <button type="button" className="btn btn-sm btn-thread" onClick={() => look.pick(look.retracted!.source)}>
                Add it anyway
              </button>
              <button type="button" className="btn btn-sm btn-on-blue" onClick={look.reset}>
                Leave it out
              </button>
            </div>
          </div>
        )}
        {look.choices && (
          <ul className="cb-pick" aria-label="Pick the right work">
            {look.choices.map((s) => (
              <li key={s.id}>
                <button type="button" onClick={() => look.pick(s)}>
                  <b>{s.title}</b>
                  <small>{sourceLine(s)}</small>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {manual && (
        <ManualForm
          onAdd={(s) => {
            cite(s);
            setManual(false);
          }}
        />
      )}

      <div className="cb-paper">
        <div className="cb-paper-h">
          <span className="t-lab">
            {list.length} {list.length === 1 ? 'source' : 'sources'}
          </span>
          <h2>{rendered.title}</h2>
          <span className="t-lab">{rendered.numbered ? 'Numbered' : 'A–Z'}</span>
        </div>
        {rendered.entries.length ? (
          <ol>
            {rendered.entries.map((e) => (
              <li key={e.id} className={e.id === newId ? 'is-new' : undefined}>
                {e.label && <span className="cb-n">{e.label}</span>}
                <p className="t-ref" style={e.label ? { paddingLeft: 0, textIndent: 0 } : undefined}>
                  <span dangerouslySetInnerHTML={{ __html: e.html }} />
                  {showInText && (
                    <span className="cb-it">
                      <b>{inTextLabel}:</b> {e.inText}
                    </span>
                  )}
                </p>
                <button type="button" className="cb-x" onClick={() => remove(e.id)} aria-label="Remove from the list" title="Remove">
                  <Icon name="x" />
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <p className="cb-empty">Your references will appear here, in {label}.</p>
        )}
        <div className="t-acts">
          <button type="button" className="btn btn-ghost btn-sm" disabled={!list.length} onClick={() => copyList(rendered)}>
            <Icon name="copy" /> Copy all
          </button>
          <button type="button" className="btn btn-ghost btn-sm" disabled={!list.length} onClick={() => downloadWord(rendered)}>
            <Icon name="download" /> Word
          </button>
          <button type="button" className="btn btn-ghost btn-sm" disabled={!list.length} onClick={() => downloadBibtex(list)}>
            <Icon name="download" /> BibTeX
          </button>
          <button type="button" className="btn btn-ghost btn-sm" disabled={!list.length} aria-pressed={showInText} onClick={() => setShowInText((v) => !v)}>
            <Icon name="quote" /> In-text citations
          </button>
        </div>
      </div>
    </section>
  );
}

const EMPTY: ManualFields = { type: 'article', authors: '', title: '', year: '', container: '', volume: '', issue: '', pages: '', doi: '', publisher: '', place: '' };

/* Typing a source in: a journal article or a book, the two the engine formats in full. */
function ManualForm({ onAdd }: { onAdd: (s: Source) => void }) {
  const [f, setF] = useState<ManualFields>(EMPTY);
  const set = (k: keyof ManualFields) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));
  const add = (e: FormEvent) => {
    e.preventDefault();
    const s = manualSource(f);
    if (s) {
      onAdd(s);
      setF(EMPTY);
    }
  };
  return (
    <form className="cb-form" onSubmit={add} aria-label="Enter a source yourself">
      <div className="seg" role="group" aria-label="Type of source">
        <button type="button" aria-pressed={f.type === 'article'} onClick={() => setF((x) => ({ ...x, type: 'article' }))}>
          Journal article
        </button>
        <button type="button" aria-pressed={f.type === 'book'} onClick={() => setF((x) => ({ ...x, type: 'book' }))}>
          Book
        </button>
      </div>
      <div className="cb-grid">
        <label className="wide">
          Authors, one per line
          <textarea className="input" value={f.authors} onChange={set('authors')} placeholder={'Surname, Given names\nSurname, Given names'} />
        </label>
        <label className="wide">
          Title
          <textarea className="input" value={f.title} onChange={set('title')} required />
        </label>
        <label>
          Year
          <input className="input" value={f.year} onChange={set('year')} inputMode="numeric" placeholder="2024" />
        </label>
        {f.type === 'article' ? (
          <>
            <label className="wide">
              Journal
              <input className="input" value={f.container} onChange={set('container')} />
            </label>
            <label>
              Volume
              <input className="input" value={f.volume} onChange={set('volume')} />
            </label>
            <label>
              Issue
              <input className="input" value={f.issue} onChange={set('issue')} />
            </label>
            <label>
              Pages
              <input className="input" value={f.pages} onChange={set('pages')} placeholder="12–34" />
            </label>
            <label className="wide">
              DOI
              <input className="input" value={f.doi} onChange={set('doi')} placeholder="10.xxxx/xxxxx" />
            </label>
          </>
        ) : (
          <>
            <label className="wide">
              Publisher
              <input className="input" value={f.publisher} onChange={set('publisher')} />
            </label>
            <label>
              City
              <input className="input" value={f.place} onChange={set('place')} />
            </label>
          </>
        )}
      </div>
      <div className="t-acts">
        <button className="btn btn-thread btn-sm" disabled={!f.title.trim()}>
          <Icon name="plus" /> Add to the list
        </button>
      </div>
    </form>
  );
}
