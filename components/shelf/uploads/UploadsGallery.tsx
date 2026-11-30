'use client';

import type { ShelfItem } from '@/lib/shelf/types';
import { UploadTile } from './UploadTile';

/* My uploads as a gallery of first pages. */
export function UploadsGallery({
  items,
  openId,
  selected,
  freshId,
  onSelect,
  onOpen,
}: {
  items: ShelfItem[];
  openId: string | null;
  selected: Set<string>;
  freshId: string | null;
  onSelect: (item: ShelfItem, on: boolean, shift: boolean) => void;
  onOpen: (item: ShelfItem) => void;
}) {
  return (
    <ol className="sh-gallery">
      {items.map((item) => (
        <UploadTile key={item.id} item={item} active={openId === item.id} selected={selected.has(item.id)} fresh={freshId === item.id} onSelect={onSelect} onOpen={onOpen} />
      ))}
    </ol>
  );
}
