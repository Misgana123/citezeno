'use client';

import type { ReactNode } from 'react';
import { Icon } from '../Icon';
import { SearchPill } from './SearchPill';
import type { ShelfFilters } from './shelf-state';

/* The shelf's heading: which shelf (the eyebrow), "My shelf", and on the
   right the search and Add papers (its dialog offers the ways in). */
export function ShelfHead({ space, filters, onFilters, onAdd }: { space: ReactNode; filters: ShelfFilters; onFilters: (p: Partial<ShelfFilters>) => void; onAdd: () => void }) {
  return (
    <header className="sh-head">
      <div className="sh-head-text">
        {space}
        <h1 className="sh-h1">My shelf</h1>
      </div>
      <div className="sh-head-acts">
        <SearchPill filters={filters} placeholder="Search titles, authors, notes, PDFs" onChange={onFilters} />
        <button type="button" className="sh-btn sh-btn-primary" onClick={onAdd}>
          <Icon name="plus" /> Add papers
        </button>
      </div>
    </header>
  );
}
