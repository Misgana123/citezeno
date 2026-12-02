'use client';

import { Icon } from '../Icon';
import { filterCount, type ShelfFilters } from './shelf-state';
import { useMenu } from './useMenu';

const SINCE = '2020';

/* "Filter": access, years and retracted papers in the Library; the kind of
   file in My uploads. The button counts what is on. */
export function FilterMenu({ filters, onChange }: { filters: ShelfFilters; onChange: (p: Partial<ShelfFilters>) => void }) {
  const m = useMenu();
  const n = filterCount(filters);
  const uploads = filters.collection === 'uploads';
  const year = (v: string) => v.replace(/\D/g, '').slice(0, 4);

  return (
    <div className="sh-pop-wrap" ref={m.ref}>
      <button type="button" className={`sh-tool${n ? ' is-on' : ''}`} onClick={m.toggle} aria-haspopup="dialog" aria-expanded={m.open}>
        <Icon name="filter" />
        Filter
        {n > 0 && <span className="sh-tool-n">{n}</span>}
      </button>
      {m.open && (
        <div className="sh-pop is-right sh-filter-pop" role="dialog" aria-label="Filters">
          {uploads ? (
            <>
              <div className="sh-mh">Kind</div>
              <Check on={filters.matched === 'no'} label="Your documents" onClick={() => onChange({ matched: filters.matched === 'no' ? '' : 'no' })} />
              <Check on={filters.matched === 'yes'} label="Matched to a paper" onClick={() => onChange({ matched: filters.matched === 'yes' ? '' : 'yes' })} />
              <Check on={filters.wip} label="In progress" onClick={() => onChange({ wip: !filters.wip })} />
            </>
          ) : (
            <>
              <div className="sh-mh">Access</div>
              <Check on={filters.oa} label="Open access" onClick={() => onChange({ oa: !filters.oa })} />
              <Check on={filters.pdf} label="Has your PDF" onClick={() => onChange({ pdf: !filters.pdf })} />
              <div className="sh-mh">Published</div>
              <div className="sh-years">
                From
                <input inputMode="numeric" maxLength={4} placeholder="year" value={filters.from} onChange={(e) => onChange({ from: year(e.target.value) })} aria-label="From year" />
                to
                <input inputMode="numeric" maxLength={4} placeholder="year" value={filters.to} onChange={(e) => onChange({ to: year(e.target.value) })} aria-label="To year" />
              </div>
              <button
                type="button"
                className={`sh-mi${filters.from === SINCE && !filters.to ? ' is-on' : ''}`}
                onClick={() => onChange(filters.from === SINCE && !filters.to ? { from: '' } : { from: SINCE, to: '' })}
              >
                <Icon name="clock" />
                Since {SINCE}
              </button>
              <div className="sh-mh">Flags</div>
              <Check on={filters.retracted} label="Retracted only" onClick={() => onChange({ retracted: !filters.retracted })} />
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Check({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" role="menuitemcheckbox" aria-checked={on} className="sh-mi" onClick={onClick}>
      <span className={`sh-check${on ? ' is-on' : ''}`}>{on && <Icon name="check" />}</span>
      {label}
    </button>
  );
}
