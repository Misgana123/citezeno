'use client';

import type { ListSort } from '@/lib/shelf/store/list-query';
import { Icon } from '../Icon';
import { SORT_LABELS } from './shelf-state';
import { useMenu } from './useMenu';

/* "⇅ Recently added": the sort order. Best match only while searching. */
export function SortMenu({ value, searching, onChange }: { value: ListSort; searching: boolean; onChange: (s: ListSort) => void }) {
  const m = useMenu();
  const sorts = (Object.keys(SORT_LABELS) as ListSort[]).filter((k) => k !== 'relevance' || searching);
  return (
    <div className="sh-pop-wrap" ref={m.ref}>
      <button type="button" className="sh-tool" onClick={m.toggle} aria-haspopup="menu" aria-expanded={m.open} aria-label={`Sort: ${SORT_LABELS[value]}`}>
        <Icon name="sort" />
        {SORT_LABELS[value]}
      </button>
      {m.open && (
        <div className="sh-pop is-right" role="menu" aria-label="Sort">
          {sorts.map((s) => (
            <button
              key={s}
              type="button"
              role="menuitemradio"
              aria-checked={s === value}
              className={`sh-mi${s === value ? ' is-on' : ''}`}
              onClick={() => {
                m.close();
                onChange(s);
              }}
            >
              {s === value ? <Icon name="check" /> : <span className="sh-mi-pad" />}
              {SORT_LABELS[s]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
