'use client';

import { useDeferredValue, useMemo, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { MAX_CHECK, detail, noticeLink, recordLink, referencesIn, reportCsv, statusTone, totals } from '@/lib/cite/check';
import { STATUS_LABEL, type RefEntry, type Verdict } from '@/lib/refcheck';
import { checkAll } from '@/lib/refcheck-run';

/* real references, with one year wrong, one invented and one retracted */
const SAMPLE = `LeCun, Y., Bengio, Y., & Hinton, G. (2016). Deep learning. Nature, 521(7553), 436–444. https://doi.org/10.1038/nature14539

Tversky, A., & Kahneman, D. (1974). Judgment under uncertainty: Heuristics and biases. Science, 185(4157), 1124–1131. https://doi.org/10.1126/science.185.4157.1124

Smith, J. A., & Patel, R. (2019). Urban canopy cover and summer mortality in 40 European cities. Journal of Urban Climate Health, 12(3), 201–219.

Oke, T. R. (1982). The energetic basis of the urban heat island. Quarterly Journal of the Royal Meteorological Society, 108(455), 1–24. https://doi.org/10.1002/qj.49710845502

Wakefield, A. J., Murch, S. H., Anthony, A., Linnell, J., Casson, D. M., Malik, M., et al. (1998). Ileal-lymphoid-nodular hyperplasia, non-specific colitis, and pervasive developmental disorder in children. The Lancet, 351(9103), 637–641. https://doi.org/10.1016/S0140-6736(97)11096-0`;

/* The free citation checker: paste a reference list, and each reference is looked
   up in Crossref, OpenAlex and Open Library from the browser, with the same
   checks the citation studio runs (lib/refcheck.ts). */
export function Checker() {
  const [text, setText] = useState('');
  const [checked, setChecked] = useState<RefEntry[]>([]);
  const [verdicts, setVerdicts] = useState<Map<number, Verdict>>(new Map());
  const [running, setRunning] = useState(false);
  const run = useRef(0);
  const deferred = useDeferredValue(text);
  const found = useMemo(() => referencesIn(deferred), [deferred]);
  const batch = found.slice(0, MAX_CHECK);
  const t = totals([...verdicts.values()]);

  const check = async () => {
    const n = ++run.current;
    setChecked(batch);
    setVerdicts(new Map());
    setRunning(true);
    try {
      await checkAll(batch, {}, (id, v) => n === run.current && setVerdicts((m) => new Map(m).set(id, v)), () => n !== run.current);
    } catch {
      /* a newer check replaced this one */
    } finally {
      if (n === run.current) setRunning(false);
    }
  };

  const download = async () => {
    const { saveBlob } = await import('@/lib/docmodel');
    saveBlob(reportCsv(checked.map((entry) => ({ entry, verdict: verdicts.get(entry.id) }))), 'text/csv;charset=utf-8', 'citexiv-citation-check.csv');
  };

  return (
    <div className="ck">
      <div className="ck-pane">
        <div className="ck-pane-h">
          <span className="t-lab">Your references</span>
          {!text && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setText(SAMPLE)}>
              Try an example
            </button>
          )}
        </div>
        <textarea className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your reference list here, in any style, one reference per line or paragraph." aria-label="Your references" />
        <div className="ck-pane-f">
          <span className="small">
            {found.length ? `${found.length} reference${found.length === 1 ? '' : 's'} found` : 'No references yet'} · up to {MAX_CHECK} at a time
          </span>
          <button type="button" className="btn btn-thread" disabled={!batch.length || running} onClick={check}>
            {running ? 'Checking…' : batch.length ? `Check ${batch.length} reference${batch.length === 1 ? '' : 's'}` : 'Check references'}
          </button>
        </div>
      </div>

      <div className="ck-pane" aria-live="polite">
        <div className="ck-pane-h">
          <span className="t-lab">Results</span>
          <button type="button" className="btn btn-ghost btn-sm" disabled={!verdicts.size || running} onClick={download}>
            <Icon name="download" /> Download report
          </button>
        </div>
        {checked.length ? (
          <>
            <div className="ck-sum">
              {t.verified > 0 && <span className="t-chip ok"><Icon name="check" /> {t.verified} verified</span>}
              {t.partial > 0 && <span className="t-chip part"><Icon name="alert" /> {t.partial} partly {t.partial === 1 ? 'matches' : 'match'}</span>}
              {t.notfound > 0 && <span className="t-chip bad"><Icon name="x" /> {t.notfound} not found</span>}
              {t.retracted > 0 && <span className="t-chip ret"><Icon name="alert" /> {t.retracted} retracted</span>}
              {running && <span className="t-chip">Checking {verdicts.size + 1} of {checked.length}…</span>}
            </div>
            <div className="ck-list">
              {checked.map((e, i) => {
                const v = verdicts.get(e.id);
                const tone = v ? statusTone(v.status) : '';
                const link = v && (v.status === 'retracted' || v.status === 'corrected' ? noticeLink(v) : recordLink(v));
                return (
                  <div key={e.id} className={`ck-item${tone === 'bad' || tone === 'ret' ? ' bad' : ''}`}>
                    <div className="ck-item-h">
                      <span className="t-lab">Reference {i + 1}</span>
                      {v ? (
                        <span className={`t-chip ${tone}`}>
                          <Icon name={tone === 'ok' ? 'check' : tone === 'bad' ? 'x' : 'alert'} /> {STATUS_LABEL[v.status]}
                        </span>
                      ) : (
                        <span className="t-chip">Checking…</span>
                      )}
                    </div>
                    <p className="t-ref">{e.raw}</p>
                    {v && (
                      <small>
                        {detail(v)}{' '}
                        {link && (
                          <a href={link} target="_blank" rel="noopener noreferrer">
                            {v.status === 'retracted' || v.status === 'corrected' ? 'Read the notice' : 'Open the matched record'}
                          </a>
                        )}
                      </small>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <p className="ck-empty">Paste a reference list and press Check. Each source is looked up in Crossref, OpenAlex and Open Library.</p>
        )}
      </div>
    </div>
  );
}
