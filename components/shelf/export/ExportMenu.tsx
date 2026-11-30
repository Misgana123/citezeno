'use client';

import { useState } from 'react';
import type { ExportFormat } from '@/lib/shelf/export/types';
import { Icon, type IconName } from '../../Icon';
import { toast } from '../../toast';
import { useMenu } from '../useMenu';
import type { Groups } from '../useShelfGroups';
import { copyCitations, exportEverything, exportFile } from './run-export';

/* Export the papers in view (or a selection) as BibTeX, RIS or CSV, copy
   them as APA citations, or the whole shelf with notes and PDFs as one ZIP. */

const FORMATS: { key: ExportFormat; label: string; icon: IconName }[] = [
  { key: 'bibtex', label: 'BibTeX (.bib)', icon: 'doc' },
  { key: 'ris', label: 'RIS (.ris)', icon: 'doc' },
  { key: 'csv', label: 'CSV', icon: 'chart' },
];

/* The export actions with their progress ("12 of 340"), for any menu. */
export function useExport(groups: Groups) {
  const [busy, setBusy] = useState<string | null>(null);
  const run = async (work: () => Promise<string>) => {
    setBusy('Preparing…');
    try {
      toast(await work());
    } catch (e) {
      toast((e as Error).message, true);
    } finally {
      setBusy(null);
    }
  };
  const progress = (d: number, t: number) => setBusy(`${d} of ${t}`);
  const papers = (n: number) => `${n} paper${n === 1 ? '' : 's'}`;
  return {
    busy,
    file: (format: ExportFormat, query: URLSearchParams, baseName: string) => run(async () => `Exported ${papers(await exportFile(format, query, groups, baseName, progress))}`),
    citations: (query: URLSearchParams) => run(async () => `Copied ${papers(await copyCitations(query, progress))} as APA citations`),
    everything: () =>
      run(async () => {
        const r = await exportEverything(groups, setBusy);
        return r.missing.length ? `Exported ${r.papers} papers; ${r.missing.length} PDFs could not be included (listed in README.txt)` : `Exported ${r.papers} papers and ${r.pdfs} PDFs`;
      }),
  };
}

/* The menu's items: each format, the citations, and (for the whole shelf) the ZIP. */
export function ExportItems({
  exp,
  query,
  baseName,
  everything,
  onPicked,
}: {
  exp: ReturnType<typeof useExport>;
  query: URLSearchParams;
  baseName: string;
  everything: boolean;
  onPicked: () => void;
}) {
  const go = (f: () => void) => () => {
    onPicked();
    f();
  };
  return (
    <>
      {FORMATS.map((f) => (
        <button key={f.key} type="button" role="menuitem" className="sh-mi" onClick={go(() => exp.file(f.key, query, baseName))}>
          <Icon name={f.icon} />
          {f.label}
        </button>
      ))}
      <div className="sh-msep" />
      <button type="button" role="menuitem" className="sh-mi" onClick={go(() => exp.citations(query))}>
        <Icon name="copy" />
        Copy citations (APA)
      </button>
      {everything && (
        <button type="button" role="menuitem" className="sh-mi" onClick={go(exp.everything)}>
          <Icon name="zip" />
          Everything (ZIP with notes and PDFs)
        </button>
      )}
    </>
  );
}

/* "tool": the download button in the scope bar; "bulk": a labelled button in the selection bar. */
export function ExportMenu({
  groups,
  query,
  baseName,
  variant = 'tool',
  everything = true,
}: {
  groups: Groups;
  query: URLSearchParams;
  baseName: string;
  variant?: 'tool' | 'bulk';
  everything?: boolean;
}) {
  const m = useMenu();
  const exp = useExport(groups);
  const label = variant === 'bulk' ? 'Export' : 'Export this view';
  return (
    <div className="sh-pop-wrap" ref={m.ref}>
      {variant === 'bulk' ? (
        <button type="button" className="sh-bulk-btn" onClick={m.toggle} disabled={!!exp.busy} aria-haspopup="menu" aria-expanded={m.open}>
          {exp.busy ? <span className="spin" aria-hidden="true" /> : <Icon name="download" />}
          {exp.busy ?? 'Export'}
        </button>
      ) : exp.busy ? (
        <span className="sh-tool is-busy" role="status">
          <span className="spin" aria-hidden="true" />
          {exp.busy}
        </span>
      ) : (
        <button type="button" className="sh-tool is-icon" onClick={m.toggle} aria-haspopup="menu" aria-expanded={m.open} aria-label={label} title="Export">
          <Icon name="download" />
        </button>
      )}
      {m.open && (
        <div className={`sh-pop is-right${variant === 'bulk' ? ' is-up' : ''}`} role="menu" aria-label={label}>
          <div className="sh-mh">{variant === 'bulk' ? 'Export the selection' : 'Export this view'}</div>
          <ExportItems exp={exp} query={query} baseName={baseName} everything={everything} onPicked={m.close} />
        </div>
      )}
    </div>
  );
}
