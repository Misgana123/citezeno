'use client';

import { useState } from 'react';
import type { ManualPaperInput } from '@/lib/shelf/api/manual-schema';
import { Icon } from '../../Icon';
import { draftToInput, type ManualDraft } from './manual-draft';

export { draftToInput, emptyDraft, type ManualDraft } from './manual-draft';

/* Title, authors, year, source, link (and DOI) typed by hand. Used to add a
   paper nothing was found for, and to correct a manual or imported paper. */

export function ManualForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
  adds = true,
  small = false,
}: {
  initial: ManualDraft;
  submitLabel: string;
  onSubmit: (input: ManualPaperInput) => Promise<string | null>;
  onCancel?: () => void;
  /* the button adds a paper (a + icon); false when it saves changes */
  adds?: boolean;
  /* inside a smaller box (a PDF's row, the drawer): smaller buttons */
  small?: boolean;
}) {
  const [d, setD] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof ManualDraft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setD({ ...d, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!d.title.trim()) return setError('Give the paper a title.');
    if (d.year.trim() && !/^\d{4}$/.test(d.year.trim())) return setError('Check the year.');
    setBusy(true);
    setError(await onSubmit(draftToInput(d)));
    setBusy(false);
  };

  return (
    <form className="ap-form" onSubmit={submit}>
      <label className="ap-field">
        Title
        <input className="ap-input" value={d.title} onChange={set('title')} maxLength={1000} placeholder="The paper, book or report’s title" required />
      </label>
      <label className="ap-field">
        <span>
          Authors <small>one per line</small>
        </span>
        <textarea className="ap-input" rows={small ? 2 : 3} value={d.authors} onChange={set('authors')} placeholder={'Ada Lovelace\nAlan Turing'} />
      </label>
      <div className="ap-form-2">
        <label className="ap-field">
          Year
          <input className="ap-input" value={d.year} onChange={set('year')} inputMode="numeric" maxLength={4} placeholder="2024" />
        </label>
        <label className="ap-field">
          Journal, publisher or website
          <input className="ap-input" value={d.source} onChange={set('source')} maxLength={500} />
        </label>
      </div>
      <div className="ap-form-2 is-even">
        <label className="ap-field">
          Link
          <input className="ap-input" type="url" value={d.url} onChange={set('url')} maxLength={2000} placeholder="https://" />
        </label>
        <label className="ap-field">
          <span>
            DOI <small>optional</small>
          </span>
          <input className="ap-input" value={d.doi} onChange={set('doi')} maxLength={300} placeholder="10.1234/abcd" />
        </label>
      </div>
      {error && (
        <p className="ap-form-err" role="alert">
          {error}
        </p>
      )}
      <div className="ap-form-acts">
        {onCancel && (
          <button type="button" className={`sh-btn sh-btn-ghost${small ? ' sh-btn-sm' : ''}`} onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className={`sh-btn sh-btn-primary${small ? ' sh-btn-sm' : ''}`} disabled={busy}>
          {busy ? <span className="spin" aria-hidden="true" /> : adds && <Icon name="plus" />} {submitLabel}
        </button>
      </div>
    </form>
  );
}
