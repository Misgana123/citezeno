'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Paper } from '@/lib/papers/types';
import type { DupSummary } from '@/lib/shelf/api/saved-response';
import type { CompleteResult } from '@/lib/shelf/service/pdf-upload';
import type { ShelfItem } from '@/lib/shelf/types';
import { Icon } from '../../Icon';
import { readHref } from '../../reader/api';
import { draftToInput, emptyDraft, ManualForm } from '../add/ManualForm';
import { MatchCard } from '../add/MatchCard';
import { ShelfApiError, shelfFetch, shelfSpace } from '../api';
import { savedToast } from '../dup-hint';
import { markSaved } from '../saved-store';
import { fileSize, uploadPdf, type UploadStage } from './upload';

type Row = {
  key: string;
  file: File;
  stage: UploadStage | 'match' | 'done' | 'error' | 'skipped';
  progress: number;
  result?: CompleteResult;
  error?: ShelfApiError;
  manual?: boolean;
  busy?: boolean;
  item?: ShelfItem;
};

/* Upload one or several PDFs. Each is read for its DOI or title, and the user
   confirms which paper it is (or keeps it as their own document) before it is
   added. `files` start uploading as they arrive (dropped on the page or the
   dialog, each batch with a new `filesKey`); `onReport` gets the queue's
   summary for the dialog's footer. */
export function PdfUploadTab({
  projectId,
  onAdded,
  onManageFiles,
  files,
  filesKey = 0,
  onReport,
  storage,
}: {
  projectId: string | null;
  onAdded: (item: ShelfItem) => void;
  onManageFiles: () => void;
  files?: File[] | null;
  filesKey?: number;
  onReport?: (note: ReactNode) => void;
  /* the storage meter, shown in the footer while the queue is empty */
  storage?: ReactNode;
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [drag, setDrag] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [maxBytes, setMaxBytes] = useState<number | null>(null);
  useEffect(() => {
    shelfFetch<{ enabled: boolean; maxFileBytes: number }>('/api/shelf/pdfs')
      .then((r) => {
        setEnabled(r.enabled);
        setMaxBytes(r.maxFileBytes);
      })
      .catch(() => {});
  }, []);
  const input = useRef<HTMLInputElement>(null);
  const patch = (key: string, p: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...p } : r)));

  const start = async (picked: File[]) => {
    const added = picked.map((file, i) => ({ key: `${Date.now()}-${i}-${file.name}`, file, stage: 'starting' as const, progress: 0 }));
    setRows((rs) => [...added, ...rs]);
    // one at a time keeps within storage and OpenAlex limits
    for (const r of added) {
      try {
        const result = await uploadPdf(r.file, { onStage: (stage, progress) => patch(r.key, { stage, progress: progress ?? 0 }) });
        patch(r.key, { stage: 'match', result });
      } catch (e) {
        patch(r.key, { stage: 'error', error: e instanceof ShelfApiError ? e : new ShelfApiError('unavailable', 'The upload failed.') });
      }
    }
  };

  // each batch of arriving files starts once (a ref, so a remount doesn't upload twice)
  const taken = useRef(0);
  useEffect(() => {
    if (!files?.length || taken.current === filesKey) return;
    taken.current = filesKey;
    void start(files);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files, filesKey]);

  // the footer: how the queue is doing, or the storage meter
  const busy = rows.filter((r) => r.stage === 'starting' || r.stage === 'uploading' || r.stage === 'reading').length;
  const ask = rows.filter((r) => r.stage === 'match').length;
  const done = rows.filter((r) => r.stage === 'done').length;
  useEffect(() => {
    onReport?.(
      rows.length ? (
        <span className="ap-sum">
          {busy > 0 && (
            <>
              <b>{busy}</b> uploading ·{' '}
            </>
          )}
          {ask > 0 && (
            <>
              <b>{ask}</b> to confirm ·{' '}
            </>
          )}
          <b>{done}</b> added
        </span>
      ) : (
        (storage ?? null)
      ),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows.length, busy, ask, done]);

  const confirm = async (r: Row, body: object) => {
    patch(r.key, { busy: true });
    try {
      const out = await shelfFetch<{ item: ShelfItem; possibleDuplicates: DupSummary[] }>(`/api/shelf/pdfs/${r.result!.pdf.id}/confirm`, { method: 'POST', body: { ...body, projectId } });
      if (out.item.paper.provider) markSaved(out.item.paper.id, out.item.id);
      patch(r.key, { stage: 'done', item: out.item, busy: false, manual: false });
      savedToast(out.item.addedVia === 'upload' ? 'Added to My uploads' : 'PDF attached to the paper in your Library', out.possibleDuplicates);
      onAdded(out.item);
      return null;
    } catch (e) {
      patch(r.key, { busy: false });
      return (e as Error).message;
    }
  };

  const skip = async (r: Row) => {
    patch(r.key, { busy: true });
    await shelfFetch(`/api/shelf/pdfs/${r.result!.pdf.id}`, { method: 'DELETE' }).catch(() => {});
    patch(r.key, { stage: 'skipped', busy: false });
  };

  if (!enabled) {
    return (
      <div className="ap-err" role="status">
        <Icon name="alert" />
        <p>PDF uploads aren’t set up yet. You can still add papers by DOI, link, title or by hand.</p>
      </div>
    );
  }

  return (
    <div className="ap-up">
      <label
        className={`ap-drop${rows.length ? ' is-compact' : ''}${drag ? ' is-over' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDrag(false);
          const picked = [...e.dataTransfer.files].filter((f) => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name));
          if (picked.length) void start(picked);
        }}
      >
        <span className="ap-ring">
          <Icon name="upload" />
        </span>
        <b>
          Drop PDFs here or <u>choose files</u>
        </b>
        <span className="ap-drop-d">{maxBytes ? `Up to ${fileSize(maxBytes)} each. ` : ''}We read each file for its DOI or title and ask you to confirm the paper.</span>
        <input
          ref={input}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          className="sh-file-input"
          onChange={(e) => {
            const picked = [...(e.target.files ?? [])];
            e.target.value = '';
            if (picked.length) void start(picked);
          }}
        />
      </label>

      {rows.length > 0 && (
        <ul className="ap-queue">
          {rows.map((r) => (
            <li key={r.key} className={`ap-q is-${r.stage}`}>
              <div className="ap-q-head">
                <Icon name="pdf" />
                <span className="ap-q-name" title={r.file.name}>
                  {r.file.name}
                </span>
                <span className="ap-q-size">{fileSize(r.file.size)}</span>
                <Badge row={r} />
              </div>
              {(r.stage === 'starting' || r.stage === 'uploading' || r.stage === 'reading') && (
                <div className="ap-bar" role="status">
                  <i>
                    <b className={r.stage === 'reading' ? 'is-reading' : undefined} style={{ width: `${r.stage === 'reading' ? 100 : Math.max(4, Math.round(r.progress * 100))}%` }} />
                  </i>
                  <span>{r.stage === 'starting' ? 'Starting…' : r.stage === 'uploading' ? `Uploading ${Math.round(r.progress * 100)}%` : 'Reading the PDF…'}</span>
                </div>
              )}
              {r.stage === 'error' && (
                <div className="ap-err is-inline" role="alert">
                  <Icon name="alert" />
                  <p>{r.error?.message}</p>
                  {r.error?.code === 'storage_full' && (
                    <button type="button" className="sh-btn sh-btn-ghost sh-btn-sm" onClick={onManageFiles}>
                      Manage files
                    </button>
                  )}
                </div>
              )}
              {r.stage === 'skipped' && <p className="ap-hint">Skipped: the file was removed.</p>}
              {r.stage === 'done' && r.item && (
                <p className="ap-q-done">
                  <Icon name="check" />
                  <span>
                    {r.item.addedVia !== 'upload' ? 'Attached to' : r.item.paper.origin === 'provider' ? 'Added as' : 'Kept in My uploads as'} <b>{r.item.paper.title}</b>
                  </span>
                  {r.result && (
                    <Link href={readHref(r.item.paper.id, r.result.pdf.id, shelfSpace())} prefetch={false}>
                      Open
                    </Link>
                  )}
                </p>
              )}
              {r.stage === 'match' && r.result?.match && !r.manual && (
                <Matches
                  result={r.result}
                  busy={!!r.busy}
                  onPick={(p: Paper) => confirm(r, { paperId: p.id })}
                  onExisting={(itemId) => confirm(r, { itemId })}
                  onManual={() => patch(r.key, { manual: true })}
                  onKeep={() => confirm(r, { details: draftToInput(emptyDraft({ title: keepTitle(r) })) })}
                  onSkip={() => skip(r)}
                />
              )}
              {r.stage === 'match' && r.result?.match && r.manual && (
                <ManualForm
                  initial={emptyDraft({ title: r.result.match.found.title ?? r.file.name.replace(/\.pdf$/i, ''), doi: r.result.match.found.doi ?? '' })}
                  submitLabel="Add with this PDF"
                  small
                  onCancel={() => patch(r.key, { manual: false })}
                  onSubmit={(details) => confirm(r, { details })}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* Where a file is: waiting for the user, added, skipped or failed. */
function Badge({ row }: { row: Row }) {
  if (row.stage === 'match') return <span className="ap-badge is-ask">{row.manual ? 'Needs details' : 'Confirm'}</span>;
  if (row.stage === 'done')
    return (
      <span className="ap-badge is-done">
        <Icon name="check" /> Added
      </span>
    );
  if (row.stage === 'skipped') return <span className="ap-badge">Skipped</span>;
  if (row.stage === 'error') return <span className="ap-badge is-bad">Failed</span>;
  return null;
}

function Matches({
  result,
  busy,
  onPick,
  onExisting,
  onManual,
  onKeep,
  onSkip,
}: {
  result: CompleteResult;
  busy: boolean;
  onPick: (p: Paper) => void;
  onExisting: (itemId: string) => void;
  onManual: () => void;
  /* keep the PDF as the user's own document, titled from the PDF or its file name */
  onKeep: () => void;
  onSkip: () => void;
}) {
  const m = result.match!;
  const lead =
    m.matching === 'doi' && m.candidates.length ? (
      <>
        Found its DOI <code>{m.found.doi}</code>. Is this the paper?
      </>
    ) : m.candidates.length ? (
      'Matched by the title in the PDF. Pick the right paper:'
    ) : m.matching === 'unavailable' ? (
      'Paper lookup is unavailable right now. Keep it as your own document, or enter the details by hand.'
    ) : (
      'We couldn’t tell which paper this is. Is it your own document?'
    );
  return (
    <>
      <p className="ap-ask">
        {lead}
        {result.pdf.textStatus === 'none' && ' This looks like a scanned PDF: its text isn’t available for search.'}
      </p>
      {m.candidates.length > 0 && (
        <ul className="ap-matches">
          {m.candidates.map((p) => {
            const saved = m.saved[p.id];
            return (
              <MatchCard key={p.id} paper={p} chips={false}>
                {saved ? (
                  <button type="button" className="sh-btn sh-btn-ghost sh-btn-sm" disabled={busy} onClick={() => onExisting(saved)} title="It is already on your shelf: attach the PDF to it">
                    <Icon name="check" /> Attach to saved
                  </button>
                ) : (
                  <button type="button" className="sh-btn sh-btn-ghost sh-btn-sm" disabled={busy} onClick={() => onPick(p)}>
                    <Icon name="plus" /> This one
                  </button>
                )}
              </MatchCard>
            );
          })}
        </ul>
      )}
      <div className="ap-q-acts">
        <button
          type="button"
          className={`sh-btn ${m.candidates.length ? 'sh-btn-ghost' : 'sh-btn-primary'} sh-btn-sm`}
          disabled={busy}
          onClick={onKeep}
          title="Not a published paper? Keep it in My uploads as your own document"
        >
          <Icon name="pdf" /> Keep as my document
        </button>
        <button type="button" className="sh-btn sh-btn-ghost sh-btn-sm" disabled={busy} onClick={onManual}>
          {m.candidates.length ? 'None of these: enter details' : 'Enter details by hand'}
        </button>
        <button type="button" className="ap-skip" disabled={busy} onClick={onSkip}>
          Skip this file
        </button>
      </div>
    </>
  );
}

/* The title for "Keep as my document": the one read from the PDF, else the file name. */
function keepTitle(r: Row): string {
  const found = r.result?.match?.found.title?.trim();
  return (
    found ||
    r.file.name
      .replace(/\.pdf$/i, '')
      .replace(/[_-]+/g, ' ')
      .trim() ||
    'Untitled document'
  ).slice(0, 1000);
}
