'use client';

import type { Tag } from '@/lib/shelf/types';
import { Icon } from '../Icon';
import { activeChips } from './active-chips';
import { CLEAR_SCOPE, type ShelfFilters } from './shelf-state';

/* The Library's filters and tags that are on, each removable, and "Clear all". */
export function ActiveFilters({ filters, tags, onChange }: { filters: ShelfFilters; tags: Tag[]; onChange: (p: Partial<ShelfFilters>) => void }) {
  const chips = activeChips(filters, tags);
  if (!chips.length) return null;
  return (
    <div className="sh-active" role="group" aria-label="Filters that are on">
      {chips.map((c) => (
        <span key={c.key} className="sh-rchip">
          {c.label}
          <button type="button" className="sh-scope-x" onClick={() => onChange(c.off)} aria-label={`Remove ${c.label}`}>
            <Icon name="x" />
          </button>
        </span>
      ))}
      <button type="button" className="sh-clear" onClick={() => onChange(CLEAR_SCOPE)}>
        Clear all
      </button>
    </div>
  );
}
