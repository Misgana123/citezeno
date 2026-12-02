'use client';

import type { ShelfItem } from '@/lib/shelf/types';
import { Icon } from '../../Icon';
import { doiHref } from '../../papers/format';
import { useMenu } from '../useMenu';

/* The drawer's "…": the paper's pages elsewhere (original, DOI, its record),
   editing details the user typed in or imported, and removing it. */
export function DrawerMenu({ item, onEdit, onRemove }: { item: ShelfItem; onEdit: (() => void) | null; onRemove: () => void }) {
  const m = useMenu();
  const p = item.paper;
  const original = p.landingUrl ?? p.pdfUrl;
  const run = (f: () => void) => () => {
    m.close();
    f();
  };
  return (
    <div className="sh-pop-wrap" ref={m.ref}>
      <button type="button" className="sh-ib" onClick={m.toggle} aria-haspopup="menu" aria-expanded={m.open} aria-label="More" title="More">
        <Icon name="dots" />
      </button>
      {m.open && (
        <div className="sh-pop is-right sh-det-menu" role="menu">
          {original && (
            <a role="menuitem" className="sh-mi" href={original} target="_blank" rel="noopener noreferrer" onClick={m.close}>
              <Icon name="external" /> Open original
            </a>
          )}
          {p.doi && (
            <a role="menuitem" className="sh-mi" href={doiHref(p.doi)} target="_blank" rel="noopener noreferrer" onClick={m.close}>
              <Icon name="external" /> <span className="sh-mi-name">DOI {p.doi}</span>
            </a>
          )}
          {p.record && (
            <a role="menuitem" className="sh-mi" href={p.record.url} target="_blank" rel="noopener noreferrer" onClick={m.close}>
              <Icon name="external" /> {p.record.label}
            </a>
          )}
          {onEdit && (
            <button type="button" role="menuitem" className="sh-mi" onClick={run(onEdit)}>
              <Icon name="wand" /> Edit details
            </button>
          )}
          {(original || p.doi || p.record || onEdit) && <div className="sh-msep" />}
          <button type="button" role="menuitem" className="sh-mi is-danger" onClick={run(onRemove)}>
            <Icon name="trash" /> Remove from shelf
          </button>
        </div>
      )}
    </div>
  );
}
