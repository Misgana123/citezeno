'use client';

import { useCallback, useRef, useState } from 'react';
import { detectInput } from '@/lib/cite/input';
import { lookup } from '@/lib/cite/lookup';
import type { Source } from '@/lib/types';

/* Looks up what was pasted (lib/cite/lookup.ts) and hands a record to `onFound`:
   straight away for a DOI, ISBN or Wikipedia link, after a pick for a title,
   and after a confirmation for a retracted work. */
export function useLookup(onFound: (s: Source) => void) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [choices, setChoices] = useState<Source[] | null>(null);
  const [retracted, setRetracted] = useState<{ source: Source; notice?: string } | null>(null);
  const seq = useRef(0);

  const reset = useCallback(() => {
    setMessage(null);
    setChoices(null);
    setRetracted(null);
  }, []);

  const run = useCallback(
    async (raw: string) => {
      const n = ++seq.current;
      reset();
      setBusy(true);
      try {
        const r = await lookup(detectInput(raw));
        if (n !== seq.current) return;
        if (r.kind === 'found') {
          if (r.retracted) setRetracted({ source: r.source, notice: r.notice });
          else onFound(r.source);
        } else if (r.kind === 'choose') setChoices(r.sources);
        else setMessage(r.message);
      } catch {
        if (n === seq.current) setMessage('The databases didn’t answer. Check your connection and try again.');
      } finally {
        if (n === seq.current) setBusy(false);
      }
    },
    [onFound, reset],
  );

  const pick = useCallback(
    (s: Source) => {
      reset();
      onFound(s);
    },
    [onFound, reset],
  );

  return { busy, message, choices, retracted, run, pick, reset };
}

/* "Kahneman, Sibony & Sunstein · 2021 · Little, Brown Spark · Open Library" */
export function sourceLine(s: Source) {
  const names = s.authors.map((a) => a.family).filter(Boolean);
  const who = names.length > 3 ? `${names[0]} et al.` : names.join(', ');
  return [who, s.year, s.container || s.publisher || s.site, s.provider].filter(Boolean).join(' · ');
}
