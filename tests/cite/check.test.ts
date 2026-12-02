import { describe, expect, it } from 'vitest';
import { detail, referencesIn, reportCsv, statusTone, totals } from '@/lib/cite/check';
import type { Verdict } from '@/lib/refcheck';

const LIST = `LeCun, Y., Bengio, Y., & Hinton, G. (2016). Deep learning. Nature, 521(7553), 436–444.

Kahneman, D. (2011). Thinking, fast and slow. Farrar, Straus and Giroux.`;

describe('citation checker helpers', () => {
  it('finds references in a pasted list, heading or not', () => {
    expect(referencesIn(LIST).map((e) => e.authors[0])).toEqual(['lecun', 'kahneman']);
    expect(referencesIn(`References\n\n${LIST}`)).toHaveLength(2);
    expect(referencesIn('   ')).toEqual([]);
  });
  it('counts and words the verdicts', () => {
    const v: Verdict[] = [
      { status: 'verified', diffs: [], notices: [], match: { provider: 'Crossref', type: 'article', title: 'x', authors: [], year: 2015, doi: '10.1/x' } },
      { status: 'partial', diffs: ['the year is 2015, not 2016'], notices: [], match: { provider: 'Crossref', type: 'article', title: 'x', authors: [], year: 2015 } },
      { status: 'notfound', diffs: [], notices: [] },
      { status: 'retracted', diffs: [], notices: [{ kind: 'retraction', label: 'Retracted in 2010', doi: '10.1/r' }] },
    ];
    expect(totals(v)).toEqual({ verified: 1, partial: 1, notfound: 1, retracted: 1, other: 0 });
    expect(detail(v[0])).toBe('Matched in Crossref · 10.1/x');
    expect(detail(v[1])).toBe('Matched in Crossref, but the year is 2015, not 2016.');
    expect(detail(v[3])).toBe('This work has been retracted.');
    expect(v.map((x) => statusTone(x.status))).toEqual(['ok', 'part', 'bad', 'ret']);
  });
  it('writes a CSV report with quoted cells', () => {
    const [e] = referencesIn(LIST);
    const csv = reportCsv([{ entry: e, verdict: { status: 'notfound', diffs: [], notices: [], note: 'Said "no"' } }]);
    expect(csv.split('\r\n')[0]).toBe('"#","Status","Reference","What we found","Matched record"');
    expect(csv).toContain('"Not found, possibly fake"');
    expect(csv).toContain('"Said ""no"""');
  });
});
