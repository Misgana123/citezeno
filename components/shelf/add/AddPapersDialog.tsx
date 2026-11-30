'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { ShelfItem } from '@/lib/shelf/types';
import { Icon, type IconName } from '../../Icon';
import { toast } from '../../toast';
import { ShelfApiError, shelfFetch } from '../api';
import { savedToast } from '../dup-hint';
import type { DupSummary } from '@/lib/shelf/api/saved-response';
import type { GroupsApi } from '../useShelfGroups';
import { FILE_ACCEPT, fileWay } from './file-way';
import { LookupTab } from './LookupTab';
import { emptyDraft, ManualForm, type ManualDraft } from './ManualForm';
import { ProjectSelect } from './ProjectSelect';

/* "Add papers": first a choice of the ways in, as cards (find by DOI, link or
   title; upload PDFs; import a reference file; by hand), then the chosen way
   in the same dialog, with a way back. Where the papers go is in the footer
   of every step. Files dropped on the dialog start the right way. Later
   features add ways through `extraWays` (PDF upload, file import). On a phone
   it is a bottom sheet. */

export type AddWayKey = 'find' | 'pdf' | 'import' | 'manual';
export type AddWay = { key: string; title: string; icon: IconName; desc: string; eg?: string[]; render: (ctx: AddContext) => ReactNode };
export type AddContext = {
  projectId: string | null;
  projectName: (id: string | null) => string;
  onAdded: (item: ShelfItem) => void;
  onManual: (draft: Partial<ManualDraft>) => void;
  /* files dropped or chosen for this way: a new `filesKey` for each batch */
  files: File[] | null;
  filesKey: number;
  /* what the footer shows beside the close button (a summary, a meter) */
  report: (note: ReactNode) => void;
  /* the close button's label while work carries on ("Close (keeps importing)"), or null */
  closing: (label: string | null) => void;
  close: () => void;
};

export function AddPapersDialog({
  groups,
  defaultProjectId,
  onAdded,
  onClose,
  extraWays = [],
  initialWay = null,
  initialFiles = null,
}: {
  groups: GroupsApi;
  defaultProjectId: string | null;
  onAdded: (item: ShelfItem) => void;
  onClose: () => void;
  extraWays?: AddWay[];
  /* open on a way instead of the choice */
  initialWay?: string | null;
  /* files dropped on the page before the dialog opened */
  initialFiles?: File[] | null;
}) {
  const first = initialFiles?.length ? fileWay(initialFiles) : null;
  const [step, setStep] = useState<string | null>(first?.way ?? initialWay);
  // each way stays open once visited, so a queue or an import keeps its place
  const [visited, setVisited] = useState<Set<string>>(() => new Set([first?.way ?? initialWay].filter((x): x is string => !!x)));
  const [incoming, setIncoming] = useState<Record<string, { files: File[]; key: number }>>(() => (first ? { [first.way]: { files: first.files, key: 1 } } : {}));
  const [projectId, setProjectId] = useState<string | null>(defaultProjectId);
  const [draft, setDraft] = useState<ManualDraft>(emptyDraft());
  const [notes, setNotes] = useState<Record<string, ReactNode>>({});
  const [closings, setClosings] = useState<Record<string, string | null>>({});
  const [over, setOver] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);

  const go = useCallback((way: string | null) => {
    setStep(way);
    if (way) setVisited((v) => (v.has(way) ? v : new Set([...v, way])));
  }, []);
  const receive = useCallback(
    (files: File[]) => {
      const w = fileWay(files);
      if (!w) return toast('Drop PDFs, or a .bib or .ris file.', true);
      setIncoming((m) => ({ ...m, [w.way]: { files: w.files, key: (m[w.way]?.key ?? 0) + 1 } }));
      go(w.way);
    },
    [go],
  );

  const ways: AddWay[] = [
    {
      key: 'find',
      title: 'DOI, link or title',
      icon: 'search',
      desc: 'Paste a DOI or a link, or type a title. We find the paper and fill in every detail.',
      eg: ['10.1038/s41586-021-03819-2', 'arxiv.org/abs/1706.03762', 'a title'],
      render: (c) => <LookupTab projectId={c.projectId} onAdded={c.onAdded} onManual={c.onManual} />,
    },
    ...extraWays,
    {
      key: 'manual',
      title: 'Enter by hand',
      icon: 'pencil',
      desc: 'For a book, a report or anything we can’t find: type the title, authors and year.',
      render: (c) => (
        <ManualForm
          key={JSON.stringify(draft)}
          initial={draft}
          submitLabel="Add paper"
          onSubmit={async (details) => {
            try {
              const r = await shelfFetch<{ item: ShelfItem; possibleDuplicates: DupSummary[] }>('/api/shelf/papers', { method: 'POST', body: { via: 'manual', details, projectId: c.projectId } });
              c.onAdded(r.item);
              savedToast(`Added “${r.item.paper.title}”`, r.possibleDuplicates);
              setDraft(emptyDraft());
              return null;
            } catch (e) {
              return (e as ShelfApiError).code === 'duplicate' ? 'A paper with this DOI is already on your shelf.' : (e as Error).message;
            }
          }}
        />
      ),
    },
  ];
  const current = ways.find((w) => w.key === step) ?? null;

  /* Esc: back to the choice, then closed; 1–4 pick a way. Not while typing or in an open menu. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest('input, textarea, select') || box.current?.querySelector('[aria-expanded="true"]')) return;
      if (e.key === 'Escape') return current ? go(null) : onClose();
      const n = Number(e.key);
      if (!current && n >= 1 && n <= ways.length && !e.ctrlKey && !e.metaKey && !e.altKey) go(ways[n - 1].key);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // the choice opens with the first card ready for the keyboard
  useEffect(() => {
    if (!current) box.current?.querySelector<HTMLElement>('.ap-card')?.focus();
  }, [current]);

  const ctxFor = (key: string): AddContext => ({
    projectId,
    projectName: (id) => (id ? (groups.projects.find((p) => p.id === id)?.name ?? 'your new project') : 'Unsorted'),
    onAdded,
    onManual: (d) => {
      setDraft(emptyDraft(d));
      go('manual');
    },
    files: incoming[key]?.files ?? null,
    filesKey: incoming[key]?.key ?? 0,
    report: (note) => setNotes((n) => ({ ...n, [key]: note })),
    closing: (label) => setClosings((c) => ({ ...c, [key]: label })),
    close: onClose,
  });

  return (
    <div
      className="ap-overlay"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onDragOver={(e) => {
        if (![...e.dataTransfer.types].includes('Files')) return;
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (e.dataTransfer.files.length) receive([...e.dataTransfer.files]);
      }}
    >
      <div className={`ap-dlg${current ? ` is-step is-${current.key}` : ''}${over ? ' is-over' : ''}`} role="dialog" aria-modal="true" aria-labelledby="ap-title" ref={box}>
        <i className="ap-handle" aria-hidden="true" />
        <header className="ap-head">
          {current ? (
            <>
              <button type="button" className="sh-ib ap-back" onClick={() => go(null)} aria-label="Back to the ways to add" title="Back">
                <Icon name="chevron" />
              </button>
              <span className="ap-ico">
                <Icon name={current.icon} />
              </span>
              <div className="ap-head-t">
                <h2 id="ap-title">{current.title}</h2>
                <p>
                  Add papers ·{' '}
                  <button type="button" className="ap-other" onClick={() => go(null)}>
                    other ways
                  </button>
                </p>
              </div>
            </>
          ) : (
            <div className="ap-head-t">
              <h2 id="ap-title">Add papers</h2>
              <p>How would you like to add them?</p>
            </div>
          )}
          <button type="button" className="sh-ib ap-x" onClick={onClose} aria-label="Close">
            <Icon name="x" />
          </button>
        </header>

        <div className="ap-body">
          {!current && (
            <div className="ap-step">
              <div className="ap-cards">
                {ways.map((w, i) => (
                  <button key={w.key} type="button" className="ap-card" onClick={() => go(w.key)}>
                    <span className="ap-ico">
                      <Icon name={w.icon} />
                    </span>
                    <b>{w.title}</b>
                    <span className="ap-card-d">{w.desc}</span>
                    {w.eg?.length ? (
                      <span className="ap-eg">
                        {w.eg.map((x) => (
                          <span key={x}>{x}</span>
                        ))}
                      </span>
                    ) : null}
                    <kbd className="ap-kbd">{i + 1}</kbd>
                    <Icon name="chevron" className="ap-card-chev" />
                  </button>
                ))}
              </div>
              <button type="button" className="ap-dropline" onClick={() => picker.current?.click()}>
                <Icon name="upload" />
                <span>
                  <b>Or drop files anywhere in this window.</b> PDFs are uploaded, a .bib or .ris file is imported.
                </span>
              </button>
              <input
                ref={picker}
                type="file"
                multiple
                accept={FILE_ACCEPT}
                className="sh-file-input"
                tabIndex={-1}
                onChange={(e) => {
                  const files = [...(e.target.files ?? [])];
                  e.target.value = '';
                  if (files.length) receive(files);
                }}
              />
            </div>
          )}
          {ways
            .filter((w) => visited.has(w.key))
            .map((w) => (
              <div key={w.key} className="ap-step" hidden={w.key !== current?.key}>
                {w.render(ctxFor(w.key))}
              </div>
            ))}
        </div>

        <footer className="ap-foot">
          <ProjectSelect groups={groups} value={projectId} onChange={setProjectId} />
          <span className="ap-grow" />
          {current ? (
            <>
              {notes[current.key]}
              {current.key !== 'manual' && (
                <button type="button" className="sh-btn sh-btn-ghost sh-btn-sm" onClick={onClose}>
                  {closings[current.key] ?? 'Done'}
                </button>
              )}
            </>
          ) : (
            <span className="ap-hint ap-keys">Press 1–{ways.length} to pick</span>
          )}
        </footer>

        {over && (
          <div className="ap-dropping" aria-hidden="true">
            <Icon name="upload" />
            <b>Drop to add</b>
            <span>PDFs are uploaded, a .bib or .ris file is imported.</span>
          </div>
        )}
      </div>
    </div>
  );
}
