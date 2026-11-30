'use client';

import type { ReadingStatus, ShelfItem, Tag } from '@/lib/shelf/types';
import { authorsShort, citationLabel } from '../../papers/format';
import { AccessChips } from './AccessChips';
import { RowMenu } from './RowMenu';
import { StatusMenu } from './StatusMenu';

export type RowProps = {
  item: ShelfItem;
  tags: Map<string, Tag & { dot: string }>;
  active: boolean;
  selected: boolean;
  /* just added: highlighted once */
  fresh: boolean;
  onSelect: (item: ShelfItem, on: boolean, shift: boolean) => void;
  onOpen: (item: ShelfItem) => void;
  onStatus: (item: ShelfItem, status: ReadingStatus) => void;
  onRemove: (item: ShelfItem) => void;
};

/* One paper in the Library table: title, authors and tags, reading status,
   year, where it was published, access, and its "…" menu. The title opens
   the details drawer. */
export function FoundRow({ item, tags, active, selected, fresh, onSelect, onOpen, onStatus, onRemove }: RowProps) {
  const p = item.paper;
  const meta = [p.authors.length ? authorsShort(p.authors) : null, p.origin === 'provider' ? citationLabel(p.citedByCount) : p.origin === 'manual' ? 'Added by hand' : 'Imported'].filter(Boolean);
  const itemTags = item.tagIds.map((id) => tags.get(id)).filter((t): t is Tag & { dot: string } => !!t);
  return (
    <li id={`item-${item.id}`} className={`sh-tr${active ? ' is-active' : ''}${selected ? ' is-selected' : ''}${fresh ? ' is-fresh' : ''}${p.isRetracted ? ' is-retracted' : ''}`}>
      <label className="sh-tr-pick" title="Select">
        <input type="checkbox" checked={selected} onChange={(e) => onSelect(item, e.target.checked, (e.nativeEvent as MouseEvent).shiftKey)} aria-label={`Select “${p.title}”`} />
      </label>
      <div className="sh-tr-title">
        <h3>
          <button type="button" onClick={() => onOpen(item)} aria-haspopup="dialog">
            {p.title}
          </button>
        </h3>
        <p className="sh-tr-meta">{meta.join(' · ')}</p>
        {itemTags.length > 0 && (
          <span className="sh-tr-tags">
            {itemTags.map((t) => (
              <span key={t.id} className="sh-ptag">
                <i className="sh-dot" style={{ background: t.dot }} />
                {t.name}
              </span>
            ))}
          </span>
        )}
      </div>
      <span className="sh-tr-status">
        <StatusMenu status={item.readingStatus} title={p.title} onPick={(s) => onStatus(item, s)} />
      </span>
      <span className="sh-tr-year">{p.year ?? '—'}</span>
      <span className="sh-tr-src">{p.source ?? '—'}</span>
      <span className="sh-tr-access">
        <AccessChips item={item} />
      </span>
      <RowMenu item={item} onOpen={onOpen} onStatus={onStatus} onRemove={onRemove} />
    </li>
  );
}
