'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ShelfItem } from '@/lib/shelf/types';
import { Icon } from '../Icon';
import { authorsShort } from '../papers/format';
import type { Groups } from './useShelfGroups';
import { toast } from '../toast';
import { ShelfApiError, shelfFetch } from './api';

type Pair = { a: ShelfItem; b: ShelfItem; reason: 'same_id' | 'same_doi' | 'similar_title' };

const REASONS: Record<Pair['reason'], string> = {
  same_id: 'Same paper record',
  same_doi: 'Same DOI',
  similar_title: 'Very similar title, same year',
};

/* Pairs that look like the same paper: keep one of them (every project, tag,
   note and PDF of the other merges into it) or say they aren't duplicates. */
export function DuplicatesView({ groups, onChanged }: { groups: Groups; onChanged: (removedId?: string) => void }) {
  const [pairs, setPairs] = useState<Pair[] | null>(null);
  const [error, setError] = useState<ShelfApiError | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setPairs((await shelfFetch<{ pairs: Pair[] }>('/api/shelf/duplicates')).pairs);
    } catch (e) {
      setError(e as ShelfApiError);
    }
  }, []);
  useEffect(() => void load(), [load]);

  const act = async (pair: Pair, action: 'merge' | 'keep_both', keep?: string) => {
    const key = `${pair.a.id}|${pair.b.id}`;
    setBusy(keep ?? key);
    try {
      const r = await shelfFetch<{ removedId?: string }>('/api/shelf/duplicates', { method: 'POST', body: { action, a: pair.a.id, b: pair.b.id, keep } });
      toast(action === 'merge' ? 'Merged into one paper' : 'Marked as not duplicates');
      onChanged(r.removedId);
      // a merge can settle other pairs with the removed paper too
      if (action === 'merge') await load();
      else setPairs((ps) => ps?.filter((p) => p !== pair) ?? null);
    } catch (e) {
      toast((e as Error).message, true);
    } finally {
      setBusy(null);
    }
  };

  if (error) {
    return (
      <div className="sh-error" role="alert">
        <Icon name="alert" />
        <p>{error.message}</p>
        <button type="button" className="sh-btn sh-btn-ghost sh-btn-sm" onClick={load}>
          Try again
        </button>
      </div>
    );
  }
  if (!pairs) return <div className="sh-skel sh-dup-skel" role="status" aria-label="Looking for duplicates" />;
  if (!pairs.length) {
    return (
      <div className="sh-empty">
        <h2>No possible duplicates</h2>
        <p>Papers that look like the same work show up here, so you can keep one.</p>
      </div>
    );
  }

  return (
    <ul className="sh-dups">
      {pairs.map((pair) => {
        const key = `${pair.a.id}|${pair.b.id}`;
        return (
          <li key={key} className="sh-dup">
            <p className="sh-dup-why">
              <Icon name="swap" />
              {REASONS[pair.reason]}
            </p>
            <div className="sh-dup-pair">
              {[pair.a, pair.b].map((item) => (
                <DupSide key={item.id} item={item} groups={groups}>
                  <button type="button" className="sh-btn sh-btn-ghost sh-btn-sm" disabled={!!busy} onClick={() => act(pair, 'merge', item.id)}>
                    {busy === item.id && <span className="spin" aria-hidden="true" />} Keep this one
                  </button>
                </DupSide>
              ))}
            </div>
            <button type="button" className="sh-dup-skip" disabled={!!busy} onClick={() => act(pair, 'keep_both')}>
              {busy === key ? 'Saving…' : 'Not duplicates'}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* One side: the paper, where it came from, and what the user keeps with it. */
function DupSide({ item, groups, children }: { item: ShelfItem; groups: Groups; children: React.ReactNode }) {
  const p = item.paper;
  const from = p.origin === 'provider' ? (p.record?.label ?? 'Paper database') : p.origin === 'manual' ? 'added by hand' : 'imported';
  const meta = [authorsShort(p.authors, 2), [p.source, p.year].filter(Boolean).join(' '), p.doi ? 'DOI' : null, from].filter(Boolean);
  const projects = item.projectIds.map((id) => groups.projects.find((x) => x.id === id)?.name).filter(Boolean);
  const kept = [
    projects.length ? projects.join(', ') : 'Unsorted',
    item.tagIds.length ? `${item.tagIds.length} tag${item.tagIds.length === 1 ? '' : 's'}` : 'no tags',
    item.pdfs.length ? 'your PDF' : null,
    item.note ? 'a note' : null,
  ].filter(Boolean);
  return (
    <div className="sh-dup-card">
      <b>{p.title}</b>
      <span>{meta.join(' · ')}</span>
      <span className="sh-dup-in">{kept.join(' · ')}</span>
      {children}
    </div>
  );
}
