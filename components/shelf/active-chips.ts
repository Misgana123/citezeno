import type { Tag } from '@/lib/shelf/types';
import type { ShelfFilters } from './shelf-state';

export type FilterChip = { key: string; label: string; off: Partial<ShelfFilters> };

/* The Library's filters and tags that are on, each with what removing it changes. */
export function activeChips(f: ShelfFilters, tags: Tag[]): FilterChip[] {
  if (f.collection === 'uploads') return [];
  const years = f.from && f.to ? (f.from === f.to ? f.from : `${f.from}–${f.to}`) : f.from ? `Since ${f.from}` : f.to ? `Until ${f.to}` : null;
  return [
    ...(f.oa ? [{ key: 'oa', label: 'Open access', off: { oa: false } }] : []),
    ...(f.pdf ? [{ key: 'pdf', label: 'Has your PDF', off: { pdf: false } }] : []),
    ...(years ? [{ key: 'years', label: years, off: { from: '', to: '' } }] : []),
    ...(f.retracted ? [{ key: 'retracted', label: 'Retracted', off: { retracted: false } }] : []),
    ...f.tags.map((id) => ({ key: `tag:${id}`, label: `#${tags.find((t) => t.id === id)?.name ?? 'tag'}`, off: { tags: f.tags.filter((x) => x !== id) } })),
  ];
}
