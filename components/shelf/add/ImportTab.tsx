'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ImportSummary } from '@/lib/shelf/store/imports';
import { Icon } from '../../Icon';
import { formatCount } from '../../papers/format';
import { ShelfApiError, shelfFetch } from '../api';

const APPS = ['Zotero', 'Mendeley', 'EndNote', 'Papers', 'JabRef'];

/* Import a BibTeX (.bib) or RIS (.ris) file from Zotero, Mendeley, EndNote…
   The file is read here, queued on the server and worked through in the
   background; while this step is open it keeps the import moving and shows
   progress, then a summary with the entries that failed and why. A `file`
   (dropped on the dialog, a new `fileKey` each time) is imported straight away. */
export function ImportTab({
  projectId,
  projectName,
  onProgress,
  file,
  fileKey = 0,
  onClosing,
}: {
  projectId: string | null;
  /* "Thesis", or "Unsorted" for none */
  projectName: (id: string | null) => string;
  onProgress: () => void;
  file?: File | null;
  fileKey?: number;
  /* the dialog's close button says it keeps going while an import runs */
  onClosing?: (label: string | null) => void;
}) {
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [newProject, setNewProject] = useState('');
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    // pick up an import that is still running
    shelfFetch<{ imports: { id: string; status: string }[] }>('/api/shelf/imports')
      .then((r) => {
        const open = r.imports.find((i) => i.status === 'queued');
        if (open) return shelfFetch<ImportSummary>(`/api/shelf/imports/${open.id}`).then((s) => alive.current && setSummary(s));
      })
      .catch(() => {});
    return () => {
      alive.current = false;
    };
  }, []);

  /* Keep asking for the next slice of work until it is done. */
  const follow = useCallback(
    async (id: string) => {
      for (let n = 0; alive.current && n < 2000; n++) {
        try {
          const s = await shelfFetch<ImportSummary>(`/api/shelf/imports/${id}/run`, { method: 'POST' });
          if (!alive.current) return;
          setSummary(s);
          onProgress();
          if (s.status === 'done') return;
        } catch {
          /* a hiccup: the background job carries on; try again shortly */
        }
        await new Promise((r) => setTimeout(r, 1500));
      }
    },
    [onProgress],
  );

  useEffect(() => {
    if (summary?.status === 'queued') void follow(summary.id);
    // follow once per import
  }, [summary?.id]);

  useEffect(() => {
    onClosing?.(summary?.status === 'queued' ? 'Close (keeps importing)' : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [summary?.status]);

  const start = async (f: File) => {
    setError(null);
    setBusy(true);
    try {
      const text = await f.text();
      const s = await shelfFetch<ImportSummary>('/api/shelf/imports', {
        method: 'POST',
        body: { fileName: f.name, text, projectId: newProject.trim() ? null : projectId, newProject: newProject.trim() || null },
      });
      setSummary(s);
    } catch (e) {
      setError(e instanceof ShelfApiError ? e.message : 'The file could not be read.');
    } finally {
      setBusy(false);
    }
  };

  // a file dropped on the dialog: import it once, unless one is still running
  const taken = useRef(0);
  useEffect(() => {
    if (!file || taken.current === fileKey || summary?.status === 'queued') return;
    taken.current = fileKey;
    setSummary(null);
    void start(file);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file, fileKey]);

  if (summary) {
    const c = summary.counts;
    const processed = summary.total - c.pending;
    const pct = summary.total ? Math.round((processed / summary.total) * 100) : 100;
    return (
      <div className="ap-imp">
        <div className="ap-imp-file">
          <Icon name="doc" />
          <b>{summary.fileName}</b>
          <span>{formatCount(summary.total)} references</span>
        </div>
        {summary.status === 'queued' ? (
          <div className="ap-bar" role="status">
            <i>
              <b style={{ width: `${Math.max(3, pct)}%` }} />
            </i>
            <span>
              {formatCount(processed)} of {formatCount(summary.total)}
            </span>
          </div>
        ) : (
          <p className="ap-q-done">
            <Icon name="check" />
            <span>
              Import finished. The papers are in <b>{projectName(summary.projectId)}</b>.
            </span>
          </p>
        )}
        <ul className="ap-counts">
          <li>
            <b>{formatCount(c.matched)}</b> matched in OpenAlex
          </li>
          <li>
            <b>{formatCount(c.added)}</b> added as written
          </li>
          <li>
            <b>{formatCount(c.duplicate)}</b> skipped as duplicates
          </li>
          <li className={c.failed ? 'is-bad' : undefined}>
            <b>{formatCount(c.failed)}</b> failed
          </li>
        </ul>
        {summary.status === 'queued' && <p className="ap-hint">You can close this window: the import carries on in the background.</p>}
        {summary.status === 'done' && summary.failed.length > 0 && (
          <details className="ap-failed" open={summary.failed.length <= 10}>
            <summary>
              {formatCount(summary.failed.length)} {summary.failed.length === 1 ? 'entry' : 'entries'} that failed
            </summary>
            <ul>
              {summary.failed.map((f, i) => (
                <li key={`${f.label}-${i}`}>
                  <b>{f.label}</b>: {f.reason}
                </li>
              ))}
            </ul>
          </details>
        )}
        {summary.status === 'done' && (
          <div className="ap-q-acts">
            <button type="button" className="sh-btn sh-btn-ghost sh-btn-sm" onClick={() => setSummary(null)}>
              Import another file
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="ap-imp">
      <label className="ap-drop">
        <span className="ap-ring">{busy ? <span className="spin" aria-hidden="true" /> : <Icon name="download" />}</span>
        <b>{busy ? 'Reading the file…' : 'Choose a .bib or .ris file'}</b>
        <span className="ap-drop-d">Papers with a DOI get their full details from OpenAlex; the rest are kept as written.</span>
        <input
          type="file"
          accept=".bib,.bibtex,.ris,.txt,application/x-bibtex,application/x-research-info-systems"
          className="sh-file-input"
          disabled={busy}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) void start(f);
          }}
        />
      </label>
      <div className="ap-apps" aria-label="Works with">
        {APPS.map((a) => (
          <span key={a}>
            <Icon name="check" />
            {a}
          </span>
        ))}
      </div>
      <label className="ap-field">
        <span>
          Or put them in a new project <small>optional</small>
        </span>
        <input className="ap-input" value={newProject} onChange={(e) => setNewProject(e.target.value)} maxLength={80} placeholder="e.g. Thesis references" />
      </label>
      {error && (
        <p className="ap-form-err" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
