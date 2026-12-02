import { describe, expect, it } from 'vitest';
import { activeChips } from '@/components/shelf/active-chips';
import { ago } from '@/components/shelf/ago';
import { CLEAR_SCOPE, EMPTY_FILTERS, filterCount, filtersFromParams, filtersToParams, isNarrowed, listParams, type ShelfFilters } from '@/components/shelf/shelf-state';
import { colorOf, tagColor } from '@/components/shelf/tag-color';
import { tileInfo } from '@/components/shelf/uploads/tile-info';
import type { ShelfItem, Tag } from '@/lib/shelf/types';
import { paper } from './fixtures';

/* The shelf page's view logic: what goes in the address bar, what the Filter
   button counts, the chips for filters that are on, and small labels. */

const F = (over: Partial<ShelfFilters> = {}): ShelfFilters => ({ ...EMPTY_FILTERS, ...over });
const tag = (id: string, name: string): Tag => ({ id, name, color: null, count: 1 });

describe('tags in the address bar', () => {
  it('keeps several tags as one comma list', () => {
    const f = filtersFromParams(new URLSearchParams('tag=t1,t2,t1,%20'));
    expect(f.tags).toEqual(['t1', 't2']);
    expect(filtersToParams(f).toString()).toBe('tag=t1%2Ct2');
    expect(listParams(f).get('tag')).toBe('t1,t2');
    expect(filtersFromParams(new URLSearchParams('')).tags).toEqual([]);
  });
});

describe('filter button and chips', () => {
  it('counts the Library filters, a year range once', () => {
    expect(filterCount(F())).toBe(0);
    expect(filterCount(F({ oa: true, pdf: true, from: '2015', to: '2020', retracted: true }))).toBe(4);
    // reading status and tags have their own controls
    expect(filterCount(F({ status: 'done', tags: ['t1'] }))).toBe(0);
  });

  it('counts the uploads filters in My uploads only', () => {
    expect(filterCount(F({ collection: 'uploads', matched: 'no', wip: true, oa: true }))).toBe(2);
  });

  it('knows when the collection is narrowed', () => {
    expect(isNarrowed(F())).toBe(false);
    expect(isNarrowed(F({ sort: 'title' }))).toBe(false);
    for (const over of [{ q: 'flood' }, { project: 'unsorted' }, { tags: ['t'] }, { status: 'reading' as const }, { matched: 'yes' as const }]) expect(isNarrowed(F(over))).toBe(true);
    expect(isNarrowed(F({ ...F({ oa: true, tags: ['t'], project: 'p' }), ...CLEAR_SCOPE }))).toBe(false);
  });

  it('shows a removable chip for each filter and tag that is on', () => {
    const tags = [tag('t1', 'methods'), tag('t2', 'important')];
    const chips = activeChips(F({ oa: true, from: '2020', tags: ['t1', 't2'] }), tags);
    expect(chips.map((c) => c.label)).toEqual(['Open access', 'Since 2020', '#methods', '#important']);
    expect(chips[2].off).toEqual({ tags: ['t2'] });
    expect(activeChips(F({ from: '2015', to: '2020' }), []).map((c) => c.label)).toEqual(['2015–2020']);
    expect(activeChips(F({ to: '2001' }), []).map((c) => c.label)).toEqual(['Until 2001']);
    expect(activeChips(F({ collection: 'uploads', oa: true }), [])).toEqual([]);
  });
});

describe('labels', () => {
  const now = new Date('2026-11-28T15:00:00');
  it('says how long ago a project changed', () => {
    expect(ago('2026-11-28T14:59:40', now)).toBe('just now');
    expect(ago('2026-11-28T14:15:00', now)).toBe('45 minutes ago');
    expect(ago('2026-11-28T13:00:00', now)).toBe('2 hours ago');
    expect(ago('2026-11-27T09:00:00', now)).toBe('yesterday');
    expect(ago('2026-11-19T09:00:00', now)).toBe('Nov 19');
    expect(ago('2025-03-02T09:00:00', now)).toBe('Mar 2, 2025');
  });

  it('gives tags and uploads steady colours', () => {
    expect(tagColor({ color: '#123456' }, 0)).toBe('#123456');
    expect(tagColor({ color: null }, 0)).toBe(tagColor({ color: null }, 6));
    expect(colorOf('u_1')).toBe(colorOf('u_1'));
  });

  it('names the kind of upload and how far it has been read', () => {
    const base = {
      id: 'i1',
      paper: { ...paper('X'), provider: null, origin: 'manual' },
      addedAt: '2026-11-28T10:00:00Z',
      addedVia: 'upload',
      readingStatus: 'to_read',
      note: null,
      projectIds: [],
      folderIds: [],
      tagIds: [],
      pdfs: [],
      reading: null,
    } as unknown as ShelfItem;
    expect(tileInfo(base)).toMatchObject({ kind: 'Your document', read: null });
    expect(tileInfo({ ...base, reading: { page: 6, pageCount: 15 } })).toMatchObject({ read: '40% read' });
    expect(tileInfo({ ...base, reading: { page: 15, pageCount: 15 } })).toMatchObject({ read: 'Finished' });
    expect(tileInfo({ ...base, paper: { ...base.paper, origin: 'provider' } })).toMatchObject({ kind: 'Matched to a paper' });
  });
});
