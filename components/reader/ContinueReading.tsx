'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { ReadingPosition } from '@/lib/reader/store/positions';
import { Icon } from '../Icon';
import { readHref } from './api';
import './read-button.css';

/* A row of the papers the user opened last in the reader, with the page they
   reached; hidden until there is one. "strip": one line of small links (the shelf). */
export function ContinueReading({ limit = 4, className = '', variant = 'cards' }: { limit?: number; className?: string; variant?: 'cards' | 'strip' }) {
  const [papers, setPapers] = useState<ReadingPosition[] | null>(null);
  useEffect(() => {
    const ctl = new AbortController();
    fetch('/api/reader/recent', { cache: 'no-store', signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : { papers: [] }))
      .then((d: { papers: ReadingPosition[] }) => setPapers(d.papers ?? []))
      .catch(() => {});
    return () => ctl.abort();
  }, []);
  if (!papers?.length) return null;
  if (variant === 'strip')
    return (
      <nav className={`rd-strip ${className}`.trim()} aria-label="Continue reading">
        <span className="rd-strip-h">Continue reading</span>
        {papers.slice(0, limit).map((p) => (
          <Link key={p.paperId} href={readHref(p.paperId)} prefetch={false} className="rd-strip-item" title={p.title}>
            <Icon name="book" />
            <span>{p.title}</span>
            <small>{p.pageCount ? `p. ${p.page}/${p.pageCount}` : `p. ${p.page}`}</small>
          </Link>
        ))}
      </nav>
    );
  return (
    <section className={`rd-cont ${className}`.trim()} aria-label="Continue reading">
      <h3 className="rd-cont-h">
        <Icon name="book" /> Continue reading
      </h3>
      <ul className="rd-cont-list">
        {papers.slice(0, limit).map((p) => {
          const done = p.pageCount ? Math.min(1, p.page / p.pageCount) : 0;
          return (
            <li key={p.paperId}>
              <Link href={readHref(p.paperId)} prefetch={false} className="rd-cont-card">
                <span className="rd-cont-title">{p.title}</span>
                <span className="rd-cont-meta">{p.pageCount ? `Page ${p.page} of ${p.pageCount}` : `Page ${p.page}`}</span>
                <span className="rd-cont-bar" aria-hidden="true">
                  <i style={{ width: `${Math.round(done * 100)}%` }} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
