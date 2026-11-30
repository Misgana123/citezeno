'use client';

import { COLLECTIONS, type Collection } from '@/lib/shelf/types';
import { Icon } from '../Icon';
import { formatCount } from '../papers/format';
import { COLLECTION_LABELS } from './shelf-state';
import type { Groups } from './useShelfGroups';

const ICONS: Record<Collection, 'layers' | 'pdf'> = { library: 'layers', uploads: 'pdf' };

/* The shelf's two collections as tabs, and on the right the possible
   duplicates (a view of its own, shown while there are any). */
export function ShelfTabs({ current, counts, onPick }: { current: Collection | 'dups'; counts: Groups['counts']; onPick: (to: Collection | 'dups') => void }) {
  const dups = counts.duplicates;
  return (
    <nav className="sh-tabs" role="tablist" aria-label="Collections">
      {COLLECTIONS.map((c) => (
        <button key={c} type="button" role="tab" className="sh-tab" aria-selected={current === c} onClick={() => onPick(c)}>
          <Icon name={ICONS[c]} />
          {COLLECTION_LABELS[c].name}
          <span className="sh-tab-n">{formatCount(counts[c])}</span>
          <small>{COLLECTION_LABELS[c].hint}</small>
        </button>
      ))}
      <span className="sh-grow" />
      {(dups > 0 || current === 'dups') && (
        <button type="button" className="sh-dup-pill" aria-pressed={current === 'dups'} onClick={() => onPick('dups')}>
          <Icon name="swap" />
          {formatCount(dups)} possible duplicate{dups === 1 ? '' : 's'}
        </button>
      )}
    </nav>
  );
}
