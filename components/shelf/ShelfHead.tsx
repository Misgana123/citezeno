'use client';

import type { ReactNode } from 'react';
import { Icon, type IconName } from '../Icon';
import { SearchPill } from './SearchPill';
import type { ShelfFilters } from './shelf-state';
import { useMenu } from './useMenu';

/* The ways into Add papers, each opening the dialog on its tab. */
export type AddWay = 'find' | 'pdf' | 'import' | 'manual';
const WAYS: { key: AddWay; label: string; icon: IconName }[] = [
  { key: 'find', label: 'DOI, link or title', icon: 'search' },
  { key: 'pdf', label: 'Upload PDFs', icon: 'upload' },
  { key: 'import', label: 'Import BibTeX / RIS / Zotero', icon: 'download' },
  { key: 'manual', label: 'Enter by hand', icon: 'pencil' },
];

/* The shelf's heading: which shelf (the eyebrow), "My shelf", and on the
   right the search and Add papers (with a menu of the ways in). */
export function ShelfHead({ space, filters, onFilters, onAdd }: { space: ReactNode; filters: ShelfFilters; onFilters: (p: Partial<ShelfFilters>) => void; onAdd: (way?: AddWay) => void }) {
  return (
    <header className="sh-head">
      <div className="sh-head-text">
        {space}
        <h1 className="sh-h1">My shelf</h1>
      </div>
      <div className="sh-head-acts">
        <SearchPill filters={filters} placeholder="Search titles, authors, notes, PDFs" onChange={onFilters} />
        <AddButton onAdd={onAdd} />
      </div>
    </header>
  );
}

function AddButton({ onAdd }: { onAdd: (way?: AddWay) => void }) {
  const m = useMenu();
  return (
    <div className="sh-pop-wrap sh-split" ref={m.ref}>
      <button type="button" className="sh-btn sh-btn-primary" onClick={() => onAdd()}>
        <Icon name="plus" /> Add papers
      </button>
      <button type="button" className="sh-btn sh-btn-primary sh-split-more" onClick={m.toggle} aria-haspopup="menu" aria-expanded={m.open} aria-label="More ways to add">
        <Icon name="chevron" />
      </button>
      {m.open && (
        <div className="sh-pop is-right sh-add-pop" role="menu">
          {WAYS.map((w) => (
            <button
              key={w.key}
              type="button"
              role="menuitem"
              className="sh-mi"
              onClick={() => {
                m.close();
                onAdd(w.key);
              }}
            >
              <Icon name={w.icon} />
              {w.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
