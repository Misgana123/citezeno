'use client';

import { useEffect, useRef } from 'react';
import type { ShelfItem } from '@/lib/shelf/types';
import { FoundRow, type RowProps } from './FoundRow';

/* The Library as a reference table: Title · Status · Year · Published in ·
   Access, with a box in the header to select every paper shown. */
export function FoundTable({
  items,
  openId,
  selected,
  freshId,
  onSelectAll,
  ...rest
}: Omit<RowProps, 'item' | 'active' | 'selected' | 'fresh'> & { items: ShelfItem[]; openId: string | null; selected: Set<string>; freshId: string | null; onSelectAll: (on: boolean) => void }) {
  const picked = items.filter((i) => selected.has(i.id)).length;
  const all = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (all.current) all.current.indeterminate = picked > 0 && picked < items.length;
  }, [picked, items.length]);
  return (
    <div className="sh-table">
      <div className="sh-tr sh-th">
        <label className="sh-tr-pick" title="Select all">
          <input ref={all} type="checkbox" checked={picked > 0 && picked === items.length} onChange={(e) => onSelectAll(e.target.checked)} aria-label="Select every paper shown" />
        </label>
        <span>Title</span>
        <span>Status</span>
        <span>Year</span>
        <span>Published in</span>
        <span>Access</span>
        <span />
      </div>
      <ol className="sh-tbody">
        {items.map((item) => (
          <FoundRow key={item.id} item={item} active={openId === item.id} selected={selected.has(item.id)} fresh={freshId === item.id} {...rest} />
        ))}
      </ol>
    </div>
  );
}
