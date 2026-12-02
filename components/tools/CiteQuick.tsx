'use client';

import Link from 'next/link';
import { useCallback, useMemo, useState, type FormEvent } from 'react';
import { Icon } from '@/components/Icon';
import { renderList } from '@/lib/cite/list';
import { STYLES } from '@/lib/styles';
import type { Source } from '@/lib/types';
import { copyRich } from './clip';
import { sourceLine, useLookup } from './useLookup';
import { useRefList } from './useRefList';

/* The small generator inside "The pattern" on a source-type page: one source at a
   time, with copy buttons, and "Add to my list" for the full list on the style page. */
export function CiteQuick({ styleId, noun, placeholder }: { styleId: string; noun: string; placeholder: string }) {
  const [q, setQ] = useState('');
  const [source, setSource] = useState<Source | null>(null);
  const [added, setAdded] = useState(false);
  const { add } = useRefList();
  const onFound = useCallback((s: Source) => {
    setSource(s);
    setAdded(false);
  }, []);
  const look = useLookup(onFound);
  const entry = useMemo(() => (source ? renderList(styleId, [source]).entries[0] : null), [source, styleId]);
  const inTextLabel = STYLES[styleId]?.family === 'notes' ? 'First note' : 'In text';

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (q.trim()) {
      setSource(null);
      look.run(q);
    }
  };

  return (
    <div className="tp-gen">
      <form className="t-row" onSubmit={submit}>
        <div className="t-in">
          <Icon name="search" />
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
        </div>
        <button className="btn btn-thread" disabled={look.busy || !q.trim()}>
          {look.busy ? 'Looking…' : `Cite this ${noun}`}
        </button>
      </form>
      <div aria-live="polite">
        {look.message && <p className="tp-msg">{look.message}</p>}
        {look.retracted && (
          <p className="tp-msg">
            <b>This work has been retracted.</b>{' '}
            {look.retracted.notice && (
              <a href={look.retracted.notice} target="_blank" rel="noopener noreferrer">
                Read the notice
              </a>
            )}{' '}
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => look.pick(look.retracted!.source)}>
              Cite it anyway
            </button>
          </p>
        )}
        {look.choices && (
          <ul className="tp-pick" aria-label="Pick the right work">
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
        {entry && source && (
          <div className="tp-res">
            <p className="t-ref" dangerouslySetInnerHTML={{ __html: (entry.label ? `${entry.label} ` : '') + entry.html }} />
            <div className="tp-it">
              <span className="t-lab">{inTextLabel}</span>
              <span>{entry.inText}</span>
            </div>
            <div className="t-acts">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => copyRich(entry.html, entry.text, 'Reference copied')}>
                <Icon name="copy" /> Copy reference
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => copyRich(entry.inText, entry.inText, 'In-text citation copied')}>
                <Icon name="copy" /> Copy in-text
              </button>
              {added ? (
                <Link className="btn btn-ghost btn-sm" href={`/styles/${styleId}#cite`}>
                  <Icon name="check" /> Open your list
                </Link>
              ) : (
                <button
                  type="button"
                  className="btn btn-thread btn-sm"
                  onClick={() => {
                    add(source);
                    setAdded(true);
                  }}
                >
                  <Icon name="plus" /> Add to my list
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
