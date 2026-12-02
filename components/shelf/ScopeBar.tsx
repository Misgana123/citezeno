'use client';

import type { ReactNode } from 'react';
import type { StatusCounts } from '@/lib/shelf/store/counts';
import { READING_STATUSES } from '@/lib/shelf/types';
import { formatCount } from '../papers/format';
import { ExportMenu } from './export/ExportMenu';
import { FilterMenu } from './FilterMenu';
import { ProjectPicker } from './ProjectPicker';
import { STATUS_LABELS, type ShelfFilters } from './shelf-state';
import { SortMenu } from './SortMenu';
import { TagPicker } from './TagPicker';
import type { GroupsApi } from './useShelfGroups';

const KINDS: { label: string; on: (f: ShelfFilters) => boolean; set: Partial<ShelfFilters> }[] = [
  { label: 'All files', on: (f) => !f.matched && !f.wip, set: { matched: '', wip: false } },
  { label: 'Your documents', on: (f) => f.matched === 'no' && !f.wip, set: { matched: 'no', wip: false } },
  { label: 'Matched to a paper', on: (f) => f.matched === 'yes' && !f.wip, set: { matched: 'yes', wip: false } },
  { label: 'In progress', on: (f) => f.wip && !f.matched, set: { matched: '', wip: true } },
];

/* The row above the papers. Library: project, tags and reading status on the
   left; filter, export and sort on the right. My uploads: the kind of file
   and the project, with the storage meter by the tools. */
export function ScopeBar({
  filters,
  onFilters,
  groups,
  counts,
  guest,
  storage,
  exportQuery,
  exportName,
  onEditTags,
}: {
  filters: ShelfFilters;
  onFilters: (p: Partial<ShelfFilters>) => void;
  groups: GroupsApi;
  /* the view's papers by reading status (null until the list has loaded) */
  counts: StatusCounts | null;
  guest: boolean;
  /* the storage meter (it draws its own divider, and nothing when storage is off) */
  storage?: ReactNode;
  exportQuery: URLSearchParams;
  exportName: string;
  onEditTags: () => void;
}) {
  const uploads = filters.collection === 'uploads';
  const projects = <ProjectPicker groups={groups} project={filters.project} folder={filters.folder} allCount={groups.counts[filters.collection]} guest={guest} onPick={(p) => onFilters(p)} />;
  const all = counts ? READING_STATUSES.reduce((n, s) => n + counts[s], 0) : null;
  return (
    <div className="sh-scope">
      {uploads ? (
        <>
          <div className="sh-switch" role="group" aria-label="Kind of file">
            {KINDS.map((k) => (
              <button key={k.label} type="button" aria-pressed={k.on(filters)} onClick={() => onFilters(k.set)}>
                {k.label}
              </button>
            ))}
          </div>
          {projects}
        </>
      ) : (
        <>
          {projects}
          {!guest && <TagPicker groups={groups} picked={filters.tags} onChange={(tags) => onFilters({ tags })} onEdit={onEditTags} />}
          <span className="sh-vr" />
          <div className="sh-switch" role="group" aria-label="Reading status">
            <button type="button" aria-pressed={!filters.status} onClick={() => onFilters({ status: '' })}>
              All{all != null && <span className="sh-switch-n">{formatCount(all)}</span>}
            </button>
            {READING_STATUSES.map((s) => (
              <button key={s} type="button" aria-pressed={filters.status === s} onClick={() => onFilters({ status: s })}>
                {STATUS_LABELS[s]}
                {counts && <span className="sh-switch-n">{formatCount(counts[s])}</span>}
              </button>
            ))}
          </div>
        </>
      )}
      <span className="sh-grow" />
      {uploads && storage}
      <div className="sh-scope-tools">
        <FilterMenu filters={filters} onChange={onFilters} />
        <ExportMenu groups={groups} query={exportQuery} baseName={exportName} />
        <SortMenu value={filters.sort} searching={!!filters.q.trim()} onChange={(sort) => onFilters({ sort })} />
      </div>
    </div>
  );
}
