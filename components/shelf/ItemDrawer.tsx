'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { BulkBody } from '@/lib/shelf/api/bodies';
import { READING_STATUSES, type ShelfItem } from '@/lib/shelf/types';
import { Icon } from '../Icon';
import { useLab } from '../labs/useLab';
import { authorsShort, citationLabel, doiHref, languageName, typeLabel } from '../papers/format';
import { readHref } from '../reader/api';
import { toast } from '../toast';
import { emptyDraft, ManualForm } from './add/ManualForm';
import { ShelfApiError, shelfFetch, shelfSpace } from './api';
import type { DistributiveOmit } from './BulkBar';
import { runBulk } from './bulk';
import { DrawerMenu } from './drawer/DrawerMenu';
import { ProjectsField, TagsField } from './drawer/DrawerGroups';
import { NoteEditor } from './drawer/NoteEditor';
import { AccessChips } from './found/AccessChips';
import { PdfSection } from './pdf/PdfSection';
import { STATUS_LABELS } from './shelf-state';
import { addedLabel } from './uploads/tile-info';
import type { GroupsApi } from './useShelfGroups';

/* One saved paper in the side drawer: its details and the actions on it
   (read, ask, cite), then everything the user keeps with it: reading
   status, projects, tags, note and PDF. */
export function ItemDrawer({
  item,
  groups,
  crumb,
  onChange,
  onRemove,
  onClose,
}: {
  item: ShelfItem;
  groups: GroupsApi;
  /* where it was opened from: "Library · Thesis" */
  crumb: string;
  onChange: (item: ShelfItem) => void;
  onRemove: (item: ShelfItem) => void;
  onClose: () => void;
}) {
  const p = item.paper;
  const closeRef = useRef<HTMLButtonElement>(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  useEffect(() => setEditing(false), [item.id]);

  const act = async (action: DistributiveOmit<BulkBody, 'ids'>) => {
    setBusy(true);
    try {
      const r = await runBulk({ ...action, ids: [item.id] } as BulkBody);
      if (r.items[0]) onChange(r.items[0]);
      void groups.reload();
    } catch (e) {
      toast((e as Error).message, true);
    } finally {
      setBusy(false);
    }
  };

  const cite = async () => {
    try {
      const { referenceText } = await import('../chat/file/citation');
      await navigator.clipboard.writeText(await referenceText(p));
      toast('Citation copied (APA 7)');
    } catch {
      toast('The citation could not be copied.', true);
    }
  };

  const pdf = item.pdfs.at(-1);
  const read = readHref(p.id, pdf?.id, shelfSpace());
  const ask = `${read}${read.includes('?') ? '&' : '?'}ask=1`;
  const by = [
    p.authors.length ? p.authors.map((a) => a.name).join(', ') : authorsShort([]),
    p.source || p.year ? (
      <>
        {p.source && <i>{p.source}</i>}
        {p.source && p.year ? ', ' : ''}
        {p.year}
      </>
    ) : null,
    p.origin === 'provider' ? citationLabel(p.citedByCount) : p.origin === 'manual' ? 'Added by hand' : 'Imported',
    typeLabel(p.type),
    languageName(p.language),
  ].filter(Boolean);

  return (
    <div className="sh-drawer-wrap" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="sh-drawer" role="dialog" aria-modal="true" aria-labelledby="sh-item-title">
        <div className="sh-det">
          <div className="sh-det-top">
            <span className="sh-det-crumb">{crumb}</span>
            <a className="sh-ib" href={read} target="_blank" rel="noopener noreferrer" aria-label="Open in the reader in a new tab" title="Open in a new tab">
              <Icon name="external" />
            </a>
            <DrawerMenu item={item} onEdit={p.origin !== 'provider' ? () => setEditing(true) : null} onRemove={() => onRemove(item)} />
            <button type="button" className="sh-ib" ref={closeRef} onClick={onClose} aria-label="Close">
              <Icon name="x" />
            </button>
          </div>

          {p.isRetracted && (
            <div className="sh-notice" role="alert">
              <Icon name="alert" />
              <p>
                <b>This paper has been retracted.</b> Check before citing it: its findings should not be relied on as valid.
              </p>
            </div>
          )}
          <h2 className="sh-det-title" id="sh-item-title">
            {p.title}
          </h2>
          <p className="sh-det-by">
            {by.map((part, i) => (
              <span key={i}>
                {i > 0 && ' · '}
                {part}
              </span>
            ))}
          </p>
          <div className="sh-det-chips">
            <AccessChips item={item} />
            {item.addedBy && <AddedBy userId={item.addedBy} />}
          </div>
          <div className="sh-det-acts">
            <Link className="sh-btn sh-btn-primary sh-btn-sm" href={read} prefetch={false}>
              <Icon name="book" /> {pdf || p.pdfUrl ? 'Read' : 'Read abstract'}
            </Link>
            <Link className="sh-btn sh-btn-ghost sh-btn-sm" href={ask} prefetch={false}>
              <Icon name="sparkle" /> Ask about it
            </Link>
            <button type="button" className="sh-btn sh-btn-ghost sh-btn-sm" onClick={cite} title="Copy the APA citation">
              <Icon name="quote" /> Cite
            </button>
          </div>

          {editing && (
            <section className="sh-det-sec" aria-labelledby="sh-details-h">
              <h3 id="sh-details-h">Details</h3>
              <ManualForm
                initial={emptyDraft({
                  title: p.title,
                  authors: p.authors.map((a) => a.name).join('\n'),
                  year: p.year ? String(p.year) : '',
                  source: p.source ?? '',
                  url: p.landingUrl ?? '',
                  doi: p.doi ?? '',
                })}
                submitLabel="Save details"
                adds={false}
                small
                onCancel={() => setEditing(false)}
                onSubmit={async (details) => {
                  try {
                    onChange(await shelfFetch<ShelfItem>(`/api/shelf/papers/${item.id}`, { method: 'PATCH', body: { details: { ...details, abstract: p.abstract, type: p.type } } }));
                    setEditing(false);
                    return null;
                  } catch (e) {
                    return (e as ShelfApiError).code === 'duplicate' ? 'Another paper on your shelf already has this DOI.' : (e as Error).message;
                  }
                }}
              />
            </section>
          )}

          <section className="sh-det-sec" aria-labelledby="sh-status-h">
            <h3 id="sh-status-h">Reading status</h3>
            <div className="sh-switch" role="group" aria-labelledby="sh-status-h">
              {READING_STATUSES.map((s) => (
                <button key={s} type="button" aria-pressed={item.readingStatus === s} disabled={busy} onClick={() => item.readingStatus !== s && act({ action: 'status', status: s })}>
                  {STATUS_LABELS[s]}
                </button>
              ))}
            </div>
            {item.reading && item.reading.page > 1 && (
              <span className="sh-det-hint">{item.reading.pageCount ? `Left on page ${item.reading.page} of ${item.reading.pageCount}` : `Left on page ${item.reading.page}`}</span>
            )}
          </section>

          <section className="sh-det-sec" aria-labelledby="sh-proj-h">
            <h3 id="sh-proj-h">Projects</h3>
            <ProjectsField item={item} groups={groups} busy={busy} act={act} />
          </section>

          <section className="sh-det-sec" aria-labelledby="sh-tags-h">
            <h3 id="sh-tags-h">Tags</h3>
            <TagsField item={item} groups={groups} busy={busy} act={act} />
          </section>

          <NoteEditor key={item.id} item={item} onSaved={onChange} />

          <PdfSection item={item} onChange={onChange} />

          {p.abstract && (
            <section className="sh-det-sec" aria-labelledby="sh-abs-h">
              <h3 id="sh-abs-h">Abstract</h3>
              <p className="sh-det-abs">{p.abstract}</p>
            </section>
          )}

          <div className="sh-det-foot">
            <span>
              Added {addedLabel(item.addedAt)}
              {p.doi && (
                <>
                  {' · '}
                  <a href={doiHref(p.doi)} target="_blank" rel="noopener noreferrer">
                    DOI {p.doi}
                  </a>
                </>
              )}
            </span>
            <button type="button" className="sh-det-rm" onClick={() => onRemove(item)}>
              <Icon name="trash" /> Remove
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}

/* In a lab's shelf: which member added the paper. */
function AddedBy({ userId }: { userId: string }) {
  const { lab } = useLab();
  const who = lab?.members.find((m) => m.userId === userId)?.name;
  return who ? <span className="sh-chip is-line">Added by {who}</span> : null;
}
