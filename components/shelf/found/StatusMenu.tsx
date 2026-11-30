'use client';

import { READING_STATUSES, type ReadingStatus } from '@/lib/shelf/types';
import { Icon } from '../../Icon';
import { STATUS_LABELS } from '../shelf-state';
import { useMenu } from '../useMenu';

/* A paper's reading status as a pill; clicking it picks another. */
export function StatusMenu({ status, title, onPick }: { status: ReadingStatus; title: string; onPick: (s: ReadingStatus) => void }) {
  const m = useMenu();
  return (
    <div className="sh-pop-wrap" ref={m.ref}>
      <button
        type="button"
        className={`sh-status is-${status}`}
        onClick={m.toggle}
        aria-haspopup="menu"
        aria-expanded={m.open}
        aria-label={`Reading status of “${title}”: ${STATUS_LABELS[status]}`}
        title="Change reading status"
      >
        {STATUS_LABELS[status]}
      </button>
      {m.open && (
        <div className="sh-pop sh-status-pop" role="menu" aria-label="Reading status">
          {READING_STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              role="menuitemradio"
              aria-checked={s === status}
              className={`sh-mi${s === status ? ' is-on' : ''}`}
              onClick={() => {
                m.close();
                if (s !== status) onPick(s);
              }}
            >
              {s === status ? <Icon name="check" /> : <span className="sh-mi-pad" />}
              <span className={`sh-status-dot is-${s}`} />
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
