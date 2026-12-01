/* The public citation checker's pure parts: finding the references in a pasted
   list, counting the verdicts, wording each result and writing the CSV report.
   The lookups themselves are lib/refcheck-run.ts, the same as the studio's. */
import { detectReferences, STATUS_LABEL, type RefEntry, type Status, type Verdict } from '../refcheck';

export const MAX_CHECK = 50;

/* A pasted list is all references: detectReferences finds a list under a
   heading, so give it one when the paste doesn't have its own. */
export function referencesIn(text: string): RefEntry[] {
  if (!text.trim()) return [];
  const hasHeading = /^\s*(references|reference list|bibliography|works cited|sources|literature cited)\s*:?\s*$/im.test(text);
  return detectReferences(hasHeading ? text : `References\n\n${text}`).entries;
}

export type Totals = Record<'verified' | 'partial' | 'notfound' | 'retracted' | 'other', number>;

export function totals(verdicts: Verdict[]): Totals {
  const t: Totals = { verified: 0, partial: 0, notfound: 0, retracted: 0, other: 0 };
  for (const v of verdicts) {
    if (v.status === 'verified' || v.status === 'partial' || v.status === 'notfound' || v.status === 'retracted') t[v.status]++;
    else t.other++;
  }
  return t;
}

export const statusTone = (s: Status) => (s === 'verified' ? 'ok' : s === 'partial' || s === 'corrected' ? 'part' : s === 'retracted' ? 'ret' : 'bad');

/* where a matched record can be opened */
export const recordLink = (v: Verdict) => (v.match?.doi ? `https://doi.org/${v.match.doi}` : v.match?.url);

/* one line saying what was found, in plain words */
export function detail(v: Verdict): string {
  const where = v.match ? `Matched in ${v.match.provider}` : '';
  switch (v.status) {
    case 'verified':
      return where + (v.match?.doi ? ` · ${v.match.doi}` : v.match?.isbn ? ` · ISBN ${v.match.isbn}` : '');
    case 'partial':
      return `${where}, but ${v.diffs.join('; ') || 'some details differ'}.`;
    case 'notfound':
      return v.note || 'No record in Crossref, OpenAlex or Open Library. Check it before you keep it.';
    case 'retracted':
      return 'This work has been retracted.';
    case 'corrected':
      return 'A correction has been published for this work.';
    default:
      return v.note || 'Couldn’t check this one. Try again in a moment.';
  }
}

/* the notice to read, for retractions and corrections */
export const noticeLink = (v: Verdict) => {
  const n = v.notices.find((x) => x.kind === (v.status === 'corrected' ? 'correction' : 'retraction'));
  return n?.doi ? `https://doi.org/${n.doi}` : undefined;
};

const csvCell = (s: string) => `"${s.replace(/"/g, '""')}"`;

export function reportCsv(rows: { entry: RefEntry; verdict?: Verdict }[]): string {
  const head = ['#', 'Status', 'Reference', 'What we found', 'Matched record'].map(csvCell).join(',');
  const body = rows.map(({ entry, verdict }, i) =>
    [String(i + 1), verdict ? STATUS_LABEL[verdict.status] : 'Not checked', entry.raw.replace(/\s+/g, ' ').trim(), verdict ? detail(verdict) : '', (verdict && recordLink(verdict)) || ''].map(csvCell).join(','),
  );
  return [head, ...body].join('\r\n') + '\r\n';
}
