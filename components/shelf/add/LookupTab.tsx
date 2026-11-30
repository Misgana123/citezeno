'use client';

import { useState } from 'react';
import type { Paper } from '@/lib/papers/types';
import type { ShelfItem } from '@/lib/shelf/types';
import { Icon } from '../../Icon';
import { ShelfApiError, shelfFetch, shelfItemHref } from '../api';
import { savedToast } from '../dup-hint';
import { markSaved } from '../saved-store';
import type { DupSummary } from '@/lib/shelf/api/saved-response';
import type { ManualDraft } from './ManualForm';
import { MatchCard } from './MatchCard';

type Lookup = { via: 'doi' | 'link' | 'title'; papers: Paper[]; saved: Record<string, string> };

/* Paste a DOI, a link or a title; pick the right paper; add it. When nothing
   is found the user can switch to entering the details by hand. */
export function LookupTab({ projectId, onAdded, onManual }: { projectId: string | null; onAdded: (item: ShelfItem) => void; onManual: (draft: Partial<ManualDraft>) => void }) {
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Lookup | null>(null);
  const [error, setError] = useState<ShelfApiError | null>(null);
  const [adding, setAdding] = useState<string | null>(null);

  const find = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      setResult(await shelfFetch<Lookup>('/api/shelf/lookup', { method: 'POST', body: { input } }));
    } catch (err) {
      setError(err as ShelfApiError);
    } finally {
      setBusy(false);
    }
  };

  const add = async (p: Paper) => {
    if (!result) return;
    setAdding(p.id);
    try {
      const r = await shelfFetch<{ item: ShelfItem; possibleDuplicates: DupSummary[] }>('/api/shelf/papers', { method: 'POST', body: { via: result.via, paperId: p.id, projectId } });
      savedToast('Added to your shelf', r.possibleDuplicates);
      markSaved(p.id, r.item.id);
      setResult({ ...result, saved: { ...result.saved, [p.id]: r.item.id } });
      onAdded(r.item);
    } catch (err) {
      const e = err as ShelfApiError;
      if (e.code === 'duplicate' && e.itemId) setResult({ ...result, saved: { ...result.saved, [p.id]: e.itemId } });
      else setError(e);
    } finally {
      setAdding(null);
    }
  };

  const looksLikeDoi = /^(https?:\/\/(dx\.)?doi\.org\/|doi:\s*)?10\.\d{4,9}\//i.test(input.trim());
  const manualDraft = (): Partial<ManualDraft> => (looksLikeDoi ? { doi: input.trim() } : /^https?:\/\//i.test(input.trim()) ? { url: input.trim() } : { title: input.trim() });

  return (
    <div className="ap-find">
      <form className="ap-find-row" onSubmit={find}>
        <label className="ap-find-input">
          <Icon name="search" />
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste a DOI, a link or a title" aria-label="DOI, link or title" maxLength={2000} autoFocus />
        </label>
        <button type="submit" className="sh-btn sh-btn-primary ap-find-go" disabled={busy || !input.trim()}>
          {busy ? <span className="spin" aria-hidden="true" /> : <Icon name="search" />} Find
        </button>
      </form>
      {!result && !error && (
        <p className="ap-hint">DOIs and links to doi.org, OpenAlex, arXiv, PubMed and most publisher pages are found instantly. A title search counts toward your daily search limit.</p>
      )}

      {error && (
        <div className="ap-err" role="alert">
          <Icon name="alert" />
          <p>{error.message}</p>
          {(error.code === 'not_found' || error.code === 'bad_request') && (
            <button type="button" className="sh-btn sh-btn-ghost sh-btn-sm" onClick={() => onManual(manualDraft())}>
              Enter by hand
            </button>
          )}
        </div>
      )}

      {result && !result.papers.length && (
        <div className="ap-err">
          <Icon name="help" />
          <p>No paper with a title like “{input.trim()}” was found.</p>
          <button type="button" className="sh-btn sh-btn-ghost sh-btn-sm" onClick={() => onManual({ title: input.trim() })}>
            Enter by hand
          </button>
        </div>
      )}
      {result && result.papers.length > 0 && (
        <>
          <p className="ap-res-h">{result.via === 'title' ? 'Closest matches' : result.via === 'link' ? 'Found from the link' : 'Found by DOI'}</p>
          <ul className="ap-matches">
            {result.papers.map((p) => {
              const saved = result.saved[p.id];
              return (
                <MatchCard key={p.id} paper={p} added={!!saved}>
                  {saved ? (
                    <span className="ap-saved">
                      <Icon name="check" /> On your shelf
                      <a href={shelfItemHref(saved)}>Open</a>
                    </span>
                  ) : (
                    <button type="button" className="sh-btn sh-btn-ghost sh-btn-sm" onClick={() => add(p)} disabled={!!adding}>
                      {adding === p.id ? <span className="spin" aria-hidden="true" /> : <Icon name="plus" />} Add
                    </button>
                  )}
                </MatchCard>
              );
            })}
          </ul>
          {result.via === 'title' && (
            <button type="button" className="ap-alt" onClick={() => onManual({ title: input.trim() })}>
              Not here? Enter the details by hand
            </button>
          )}
        </>
      )}
    </div>
  );
}
