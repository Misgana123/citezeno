'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { BulkBody } from '@/lib/shelf/api/bodies';
import { collectionOf, type Collection, type Project, type ReadingStatus, type ShelfItem } from '@/lib/shelf/types';
import { Icon } from '../Icon';
import { formatCount } from '../papers/format';
import { confirmDialog } from '../confirm';
import { toast } from '../toast';
import { CopyToLab } from '../labs/CopyToLab';
import { ProjectShare } from '../labs/ProjectShare';
import { useLab } from '../labs/useLab';
import { ContinueReading } from '../reader/ContinueReading';
import { ActiveFilters } from './ActiveFilters';
import { AddPapersDialog, type AddWayKey } from './add/AddPapersDialog';
import { ImportTab } from './add/ImportTab';
import { shelfFetch, shelfSpace } from './api';
import { BulkBar, type DistributiveOmit } from './BulkBar';
import { runBulk } from './bulk';
import { DuplicatesView } from './DuplicatesView';
import { ExportMenu } from './export/ExportMenu';
import { FolderBar } from './FolderBar';
import { FoundTable } from './found/FoundTable';
import { ItemDrawer } from './ItemDrawer';
import { FilesDialog } from './pdf/FilesDialog';
import { PdfUploadTab } from './pdf/PdfUploadTab';
import { RetractionNotices } from './RetractionNotices';
import { markSaved } from './saved-store';
import { ScopeBar } from './ScopeBar';
import { ShelfHead } from './ShelfHead';
import { ShelfTabs } from './ShelfTabs';
import { CLEAR_SCOPE, COLLECTION_LABELS, filtersFromParams, filtersToParams, isNarrowed, listParams, type ShelfFilters } from './shelf-state';
import { tagColor } from './tag-color';
import { TagsDialog } from './TagsDialog';
import { StorageMeter } from './uploads/StorageMeter';
import { UploadsGallery } from './uploads/UploadsGallery';
import { useFileDrop } from './uploads/useFileDrop';
import { useShelfGroups } from './useShelfGroups';
import { useShelfList } from './useShelfList';

/* The shelf page: one header (which shelf, search, Add papers), the two
   collections as tabs, a scope bar (project, tags, reading status, filters,
   export, sort), the papers, a floating bar for the selected ones, and a
   drawer for one paper. The view and its filters live in the address bar. */
export function Shelf({
  initialQuery,
  focusItem,
  space,
  guest = false,
}: {
  initialQuery: string;
  focusItem: string | null;
  /* the eyebrow: which shelf */ space: ReactNode;
  /* a lab guest: only shared projects */ guest?: boolean;
}) {
  const [filters, setFilters] = useState<ShelfFilters>(() => filtersFromParams(new URLSearchParams(initialQuery)));
  // the address bar leaves out defaults; listing requests always name the collection
  const query = useMemo(() => filtersToParams(filters).toString(), [filters]);
  const listQuery = useMemo(() => listParams(filters).toString(), [filters]);
  // a lab guest may only list a project shared with them: wait until one is picked
  const list = useShelfList(listQuery, !guest || !!filters.project);
  const groups = useShelfGroups();
  const { lab } = useLab();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const lastPicked = useRef<string | null>(null);
  const [open, setOpen] = useState<ShelfItem | null>(null);
  const [busy, setBusy] = useState(false);
  // Add papers, on a given tab; opened by dropping PDFs on the page: the upload tab, with those files
  const [adding, setAdding] = useState<{ way: AddWayKey | null; files: File[] | null } | null>(null);
  const [filesOpen, setFilesOpen] = useState(false);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [sharing, setSharing] = useState<Project | null>(null);
  // the paper just added, highlighted once where it landed
  const [freshId, setFreshId] = useState<string | null>(null);
  // bumped when PDFs come or go, so the storage meter reloads
  const [storageV, setStorageV] = useState(0);
  const uploads = filters.collection === 'uploads' && !filters.dups;
  const project = filters.project && filters.project !== 'unsorted' ? (groups.projects.find((p) => p.id === filters.project) ?? null) : null;
  // a lab's owner and admins share its projects with guests
  const canShare = !!shelfSpace() && (lab?.role === 'owner' || lab?.role === 'admin') && shelfSpace() === `lab:${lab?.lab?.id}`;

  const closeFiles = useCallback(() => setFilesOpen(false), []);
  const closeTags = useCallback(() => setTagsOpen(false), []);
  const closeAdd = useCallback(() => {
    setAdding(null);
    setStorageV((v) => v + 1);
    list.reload();
    void groups.reload();
  }, [list.reload, groups.reload]);
  const openAdd = useCallback((files: File[] | null = null, way: AddWayKey | null = null) => setAdding({ way, files }), []);
  const dragging = useFileDrop(openAdd, !adding);

  /* After adding: show the collection it went to (inside the same project or
     folder) and highlight it there, so it never seems to vanish. */
  const added = useCallback(
    (item: ShelfItem) => {
      const to = collectionOf(item.addedVia);
      setFilters((f) => (f.dups ? { ...f, dups: false, collection: to } : f.collection === to ? f : { ...f, ...switchTo(to) }));
      setFreshId(item.id);
      list.reload();
      void groups.reload();
    },
    [list.reload, groups.reload],
  );
  useEffect(() => {
    if (!freshId || !list.items.some((i) => i.id === freshId)) return;
    document.getElementById(`item-${freshId}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const t = setTimeout(() => setFreshId(null), 3000);
    return () => clearTimeout(t);
  }, [freshId, list.items]);
  /* during an import, refresh the counts now and then */
  const lastRefresh = useRef(0);
  const importProgress = useCallback(() => {
    if (Date.now() - lastRefresh.current < 5000) return;
    lastRefresh.current = Date.now();
    void groups.reload();
  }, [groups.reload]);
  const tagMap = useMemo(() => new Map(groups.tags.map((t, i) => [t.id, { ...t, dot: tagColor(t, i) }])), [groups.tags]);

  // keep the address bar in step (back, reload, share); the open paper is in it too
  useEffect(() => {
    const qs = new URLSearchParams(query);
    if (open) qs.set('item', open.id);
    const s = qs.toString();
    const url = s ? `/app/shelf?${s}` : '/app/shelf';
    if (window.location.pathname + window.location.search !== url) window.history.replaceState(window.history.state, '', url);
  }, [query, open]);

  // a new view starts with nothing selected
  useEffect(() => setSelected(new Set()), [query]);

  // a lab guest starts in the first project shared with them
  useEffect(() => {
    if (guest && groups.loaded && !filters.project && groups.projects[0]) setFilters((f) => ({ ...f, project: groups.projects[0].id, folder: '' }));
  }, [guest, groups.loaded, groups.projects, filters.project]);

  const openItem = useCallback((id: string) => {
    shelfFetch<ShelfItem>(`/api/shelf/papers/${encodeURIComponent(id)}`)
      .then(setOpen)
      .catch((e) => toast((e as Error).message, true));
  }, []);

  // arriving from a "Saved" link: open that paper
  useEffect(() => {
    if (focusItem) openItem(focusItem);
  }, [focusItem, openItem]);

  const patchFilters = (p: Partial<ShelfFilters>) => setFilters((f) => ({ ...f, ...p }));
  const closeDrawer = useCallback(() => setOpen(null), []);

  /* Library or My uploads keep the project; the other collection's filters go. */
  const pickTab = (to: Collection | 'dups') => {
    if (to === 'dups') return patchFilters({ dups: !filters.dups });
    setFilters((f) => (f.collection === to && !f.dups ? f : { ...f, ...switchTo(to) }));
  };

  const changed = (item: ShelfItem) => {
    const before = list.items.find((i) => i.id === item.id);
    if (before && before.readingStatus !== item.readingStatus) list.recount(before.readingStatus, item.readingStatus);
    list.replace(item);
    setOpen((o) => (o?.id === item.id ? item : o));
  };

  const setStatus = async (item: ShelfItem, readingStatus: ReadingStatus) => {
    changed({ ...item, readingStatus });
    try {
      changed(await shelfFetch<ShelfItem>(`/api/shelf/papers/${item.id}`, { method: 'PATCH', body: { readingStatus } }));
      if (filters.status) list.reload();
    } catch (e) {
      changed(item);
      toast((e as Error).message, true);
    }
  };

  const forget = (items: ShelfItem[]) => {
    for (const i of items) if (list.items.some((x) => x.id === i.id)) list.recount(i.readingStatus, null);
    list.drop(items.map((i) => i.id));
    for (const i of items) if (i.paper.provider) markSaved(i.paper.id, null);
    setSelected((s) => new Set([...s].filter((id) => !items.some((i) => i.id === id))));
    setOpen((o) => (o && items.some((i) => i.id === o.id) ? null : o));
    void groups.reload();
  };

  const remove = async (item: ShelfItem) => {
    const ok = await confirmDialog({ title: `Remove “${item.paper.title}” from your shelf?`, body: 'Its notes, tags and PDFs on the shelf are removed too.', confirmLabel: 'Remove', danger: true });
    if (!ok) return;
    try {
      await shelfFetch(`/api/shelf/papers/${item.id}`, { method: 'DELETE' });
      forget([item]);
      if (item.pdfs.length) setStorageV((v) => v + 1);
      toast('Removed from your shelf');
    } catch (e) {
      toast((e as Error).message, true);
    }
  };

  const select = (item: ShelfItem, on: boolean, shift: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      const ids = list.items.map((i) => i.id);
      const from = lastPicked.current ? ids.indexOf(lastPicked.current) : -1;
      const to = ids.indexOf(item.id);
      const range = shift && from >= 0 && to >= 0 ? ids.slice(Math.min(from, to), Math.max(from, to) + 1) : [item.id];
      for (const id of range) on ? next.add(id) : next.delete(id);
      return next;
    });
    lastPicked.current = item.id;
  };
  const selectAll = (on: boolean) => setSelected(on ? new Set(list.items.map((i) => i.id)) : new Set());

  /* Bulk actions. Views filtered by project, folder, tag or status reload,
     since the changed papers may no longer belong in them (and a status
     change moves the counts). */
  const bulk = async (action: DistributiveOmit<BulkBody, 'ids'>, done: string) => {
    const ids = [...selected];
    setBusy(true);
    try {
      const r = await runBulk({ ...action, ids } as BulkBody);
      r.items.forEach((i) => list.replace(i));
      setOpen((o) => r.items.find((i) => i.id === o?.id) ?? o);
      if (filters.project || filters.folder || filters.tags.length || filters.status || action.action === 'status') list.reload();
      void groups.reload();
      toast(`${done}: ${r.items.length} paper${r.items.length === 1 ? '' : 's'}`);
    } catch (e) {
      toast((e as Error).message, true);
    } finally {
      setBusy(false);
    }
  };

  const bulkDelete = async () => {
    const items = list.items.filter((i) => selected.has(i.id));
    const ok = await confirmDialog({
      title: `Remove ${items.length} paper${items.length === 1 ? '' : 's'} from your shelf?`,
      body: 'Notes and tags on them are removed too.',
      confirmLabel: `Remove ${items.length === 1 ? 'paper' : 'papers'}`,
      danger: true,
    });
    if (!ok) return;
    setBusy(true);
    try {
      const r = await runBulk({ action: 'delete', ids: items.map((i) => i.id) });
      forget(items.filter((i) => r.deleted.includes(i.id)));
      setStorageV((v) => v + 1);
      toast(`Removed ${r.deleted.length} paper${r.deleted.length === 1 ? '' : 's'}`);
    } catch (e) {
      toast((e as Error).message, true);
    } finally {
      setBusy(false);
    }
  };

  const view = viewTitle(filters, groups);
  const collectionName = COLLECTION_LABELS[filters.collection].name;
  const title = view ?? collectionName;
  // nothing at all on the shelf: only the ways in
  const shelfEmpty = groups.loaded && groups.counts.all === 0;
  const collectionEmpty = groups.loaded && !guest && groups.counts[filters.collection] === 0 && !isNarrowed(filters);

  return (
    <div className="sh-shelf">
      {dragging && (
        <div className="sh-pagedrop" aria-hidden="true">
          <div className="sh-pagedrop-card">
            <Icon name="upload" />
            <b>Drop to upload to My uploads</b>
            <span>PDFs only. We’ll suggest the paper, or keep it as your own document.</span>
          </div>
        </div>
      )}

      <section className="sh-main" aria-label="My shelf">
        <div className="sh-wrap">
          <ShelfHead space={space} filters={filters} onFilters={patchFilters} onAdd={() => openAdd()} />
          {!shelfEmpty && <ContinueReading variant="strip" limit={3} className="sh-cont" />}
          <ShelfTabs current={filters.dups ? 'dups' : filters.collection} counts={groups.counts} onPick={pickTab} />
          {!filters.dups && !shelfEmpty && <RetractionNotices onOpen={openItem} onRead={() => window.dispatchEvent(new Event('citezeno:shelf-notices'))} />}

          {filters.dups ? (
            <>
              <p className="sh-lede">Papers that look like the same work. Keep one: its tags, notes, projects and PDFs merge into it.</p>
              <DuplicatesView
                groups={groups}
                onChanged={(removedId) => {
                  list.reload();
                  void groups.reload();
                  if (removedId) setOpen((o) => (o?.id === removedId ? null : o));
                }}
              />
            </>
          ) : collectionEmpty ? (
            <EmptyShelf collection={filters.collection} onAdd={(way) => openAdd(null, way)} />
          ) : (
            <>
              <ScopeBar
                filters={filters}
                onFilters={patchFilters}
                groups={groups}
                counts={list.statusCounts}
                guest={guest}
                storage={<StorageMeter version={storageV} onManage={() => setFilesOpen(true)} />}
                exportQuery={new URLSearchParams(listQuery)}
                exportName={exportName(title)}
                onEditTags={() => setTagsOpen(true)}
              />
              {project && (
                <FolderBar project={project} folder={filters.folder} groups={groups} collection={filters.collection} canShare={canShare} onPick={(p) => patchFilters(p)} onShare={setSharing} />
              )}
              <ActiveFilters filters={filters} tags={groups.tags} onChange={patchFilters} />

              {guest && !filters.project ? (
                <div className="sh-empty">
                  <h2>{groups.loaded ? 'Nothing shared with you yet' : 'Loading…'}</h2>
                  {groups.loaded && <p>When the lab shares a project with you, its papers show here.</p>}
                </div>
              ) : list.status === 'loading' && uploads ? (
                <ol className="sh-gallery" role="status" aria-label="Loading your uploads">
                  {[0, 1, 2, 3].map((i) => (
                    <li key={i} className="sh-skel sh-tile-skel" />
                  ))}
                </ol>
              ) : list.status === 'loading' ? (
                <div className="sh-table" role="status" aria-label="Loading your library">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="sh-skel sh-tr-skel" />
                  ))}
                </div>
              ) : list.status === 'error' && !list.items.length ? (
                <div className="sh-error" role="alert">
                  <Icon name="alert" />
                  <p>{list.error?.message}</p>
                  <button type="button" className="sh-btn sh-btn-ghost sh-btn-sm" onClick={list.reload}>
                    Try again
                  </button>
                </div>
              ) : !list.items.length ? (
                <div className="sh-empty">
                  <h2>No papers here</h2>
                  <p>
                    Nothing in {project?.name ?? (filters.project === 'unsorted' ? 'Unsorted' : uploads ? 'your uploads' : 'your library')} matches {filters.q.trim() ? 'this search' : 'these filters'}
                    .
                  </p>
                  <button type="button" className="sh-btn sh-btn-ghost sh-btn-sm" onClick={() => patchFilters({ ...CLEAR_SCOPE, ...(guest ? { project: filters.project } : {}), q: '' })}>
                    Clear filters
                  </button>
                </div>
              ) : (
                <>
                  {uploads ? (
                    <UploadsGallery items={list.items} openId={open?.id ?? null} selected={selected} freshId={freshId} onSelect={select} onOpen={setOpen} />
                  ) : (
                    <FoundTable
                      items={list.items}
                      tags={tagMap}
                      openId={open?.id ?? null}
                      selected={selected}
                      freshId={freshId}
                      onSelect={select}
                      onSelectAll={selectAll}
                      onOpen={setOpen}
                      onStatus={setStatus}
                      onRemove={remove}
                    />
                  )}
                  <div className="sh-foot">
                    Showing {formatCount(list.items.length)} of {formatCount(list.total)}
                    {list.hasMore && (
                      <button type="button" className="sh-btn sh-btn-ghost sh-btn-sm" onClick={list.loadMore} disabled={list.status === 'more'}>
                        {list.status === 'more' ? <span className="spin" aria-hidden="true" /> : <Icon name="plus" />}
                        {list.status === 'more' ? 'Loading…' : 'Load more'}
                      </button>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </section>

      {selected.size > 0 && !filters.dups && (
        <BulkBar
          count={selected.size}
          groups={groups}
          viewProjectId={project?.id ?? null}
          busy={busy}
          onRun={bulk}
          onDelete={bulkDelete}
          onClear={() => setSelected(new Set())}
          onSelectAll={uploads && selected.size < list.items.length ? () => selectAll(true) : undefined}
          extra={
            <>
              <ExportMenu groups={groups} query={new URLSearchParams({ ids: [...selected].join(',') })} baseName="citezeno-selected" variant="bulk" everything={false} />
              {!shelfSpace() && <CopyToLab itemIds={[...selected]} onDone={() => setSelected(new Set())} />}
            </>
          }
        />
      )}

      {adding && (
        <AddPapersDialog
          groups={groups}
          defaultProjectId={project?.id ?? null}
          initialWay={adding.way}
          initialFiles={adding.files}
          onClose={closeAdd}
          onAdded={added}
          extraWays={[
            {
              key: 'pdf',
              title: 'Upload PDFs',
              icon: 'upload',
              desc: 'Drop one or many. We read each for its DOI or title and you confirm the paper, or keep it as your own document.',
              eg: ['papers', 'lecture notes', 'reports'],
              render: (c) => (
                <PdfUploadTab
                  projectId={c.projectId}
                  onAdded={c.onAdded}
                  onManageFiles={() => setFilesOpen(true)}
                  files={c.files}
                  filesKey={c.filesKey}
                  onReport={c.report}
                  storage={<StorageMeter version={storageV} onManage={() => setFilesOpen(true)} inline />}
                />
              ),
            },
            {
              key: 'import',
              title: 'Import a reference file',
              icon: 'download',
              desc: 'A .bib or .ris file from Zotero, Mendeley or EndNote. Hundreds of papers at once.',
              eg: ['.bib', '.ris'],
              render: (c) => <ImportTab projectId={c.projectId} projectName={c.projectName} onProgress={importProgress} file={c.files?.[0]} fileKey={c.filesKey} onClosing={c.closing} />,
            },
          ]}
        />
      )}

      {filesOpen && (
        <FilesDialog
          onClose={closeFiles}
          onDeleted={() => {
            list.reload();
            setStorageV((v) => v + 1);
          }}
        />
      )}

      {tagsOpen && <TagsDialog groups={groups} onDeleted={(id) => filters.tags.includes(id) && patchFilters({ tags: filters.tags.filter((t) => t !== id) })} onClose={closeTags} />}
      {sharing && <ProjectShare projectId={sharing.id} name={sharing.name} onClose={() => setSharing(null)} />}

      {open && <ItemDrawer item={open} groups={groups} crumb={view ? `${collectionName} · ${view}` : collectionName} onChange={changed} onRemove={remove} onClose={closeDrawer} />}
    </div>
  );
}

/* Moving to the other collection keeps the project and folder; the filters that only fit the old one go. */
const switchTo = (collection: Collection): Partial<ShelfFilters> => ({
  collection,
  dups: false,
  tags: [],
  status: '',
  from: '',
  to: '',
  oa: false,
  retracted: false,
  pdf: false,
  matched: '',
  wip: false,
});

/* "citezeno-thesis" for a project called Thesis. */
const exportName = (title: string) =>
  `citezeno-${
    title
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'shelf'
  }`;

/* The view inside the collection, or null for the whole collection. */
function viewTitle(f: ShelfFilters, g: ReturnType<typeof useShelfGroups>): string | null {
  if (f.folder) return g.folders.find((x) => x.id === f.folder)?.name ?? 'Folder';
  if (f.project === 'unsorted') return 'Unsorted';
  if (f.project) return g.projects.find((x) => x.id === f.project)?.name ?? 'Project';
  if (f.tags.length === 1) return `#${g.tags.find((x) => x.id === f.tags[0])?.name ?? 'tag'}`;
  if (f.retracted) return 'Retracted papers';
  if (f.dups) return 'Possible duplicates';
  return null;
}

/* Nothing in the collection yet: the ways in. */
function EmptyShelf({ collection, onAdd }: { collection: Collection; onAdd: (way: AddWayKey) => void }) {
  const art = (
    <div className="sh-empty-art" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </div>
  );
  if (collection === 'uploads')
    return (
      <div className="sh-empty">
        {art}
        <h2>No uploads yet</h2>
        <p>Upload a PDF (course notes, a report, a paper) to read it, highlight it and ask about it. You can drop files anywhere on this page.</p>
        <div className="sh-empty-ways">
          <button type="button" className="sh-btn sh-btn-primary" onClick={() => onAdd('pdf')}>
            <Icon name="upload" /> Upload a PDF
          </button>
        </div>
      </div>
    );
  return (
    <div className="sh-empty">
      {art}
      <h2>Your shelf is empty</h2>
      <p>Papers you save from Explore, a chat or the reader land here and stay until you remove them.</p>
      <div className="sh-empty-ways">
        <Link className="sh-btn sh-btn-primary" href="/app/papers">
          <Icon name="compass" /> Explore papers
        </Link>
        <button type="button" className="sh-btn sh-btn-ghost" onClick={() => onAdd('find')}>
          <Icon name="search" /> Add by DOI or link
        </button>
        <button type="button" className="sh-btn sh-btn-ghost" onClick={() => onAdd('import')}>
          <Icon name="download" /> Import BibTeX / RIS
        </button>
        <button type="button" className="sh-btn sh-btn-ghost" onClick={() => onAdd('pdf')}>
          <Icon name="upload" /> Upload PDFs
        </button>
      </div>
    </div>
  );
}
