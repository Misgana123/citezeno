'use client';

import Link from 'next/link';
import type { ShelfItem } from '@/lib/shelf/types';
import { Icon } from '../../Icon';
import { readHref } from '../../reader/api';
import { shelfSpace } from '../api';
import { colorOf } from '../tag-color';
import { UploadCover } from './UploadCover';
import { tileInfo } from './tile-info';

/* One upload in the gallery: the cover opens it in the reader, the name opens
   its details (tags, notes, status, remove), and the box selects it. */
export function UploadTile({
  item,
  active,
  selected,
  fresh,
  onSelect,
  onOpen,
}: {
  item: ShelfItem;
  active: boolean;
  selected: boolean;
  /* just added: highlighted once */
  fresh: boolean;
  onSelect: (item: ShelfItem, on: boolean, shift: boolean) => void;
  onOpen: (item: ShelfItem) => void;
}) {
  const p = item.paper;
  const t = tileInfo(item);
  return (
    <li id={`item-${item.id}`} className={`sh-tile${active ? ' is-active' : ''}${selected ? ' is-selected' : ''}${fresh ? ' is-fresh' : ''}${p.isRetracted ? ' is-retracted' : ''}`}>
      <label className="sh-tile-pick" title="Select">
        <input type="checkbox" checked={selected} onChange={(e) => onSelect(item, e.target.checked, (e.nativeEvent as MouseEvent).shiftKey)} aria-label={`Select “${p.title}”`} />
      </label>
      <Link href={readHref(p.id, t.pdfId, shelfSpace())} prefetch={false} className="sh-tile-read" aria-label={`${t.action} “${p.title}”`} title={[t.action, t.where].filter(Boolean).join(' · ')}>
        <UploadCover band={colorOf(item.id)} pages={t.pages} progress={t.progress} />
      </Link>
      <h3 className="sh-tile-name">
        <button type="button" onClick={() => onOpen(item)} aria-haspopup="dialog" title={[p.title, t.match, t.meta].filter(Boolean).join('\n')}>
          {p.title}
        </button>
      </h3>
      <p className="sh-tile-meta">
        {p.isRetracted && (
          <span className="sh-tile-ret">
            <Icon name="alert" /> Retracted ·{' '}
          </span>
        )}
        <span className={t.match ? 'is-matched' : undefined}>{t.kind}</span>
        {t.read && ` · ${t.read}`}
      </p>
    </li>
  );
}
