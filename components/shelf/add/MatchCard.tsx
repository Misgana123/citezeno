'use client';

import type { ReactNode } from 'react';
import type { Paper } from '@/lib/papers/types';
import { Icon } from '../../Icon';
import { authorsShort, compactCount } from '../../papers/format';

/* A paper found for a DOI, link, title or PDF: title, authors, year and where
   it was published, its access and citations, and an action on the right. */
export function MatchCard({ paper, added = false, chips = true, children }: { paper: Paper; added?: boolean; chips?: boolean; children: ReactNode }) {
  const meta = [paper.authors.length ? authorsShort(paper.authors, 2) : null, paper.year, paper.source].filter(Boolean).join(' · ');
  return (
    <li className={`ap-match${added ? ' is-added' : ''}`}>
      <div className="ap-match-t">
        <b>{paper.title}</b>
        {meta && <span>{meta}</span>}
        {chips && (
          <span className="ap-chips">
            {paper.isRetracted && (
              <span className="sh-chip is-warn">
                <Icon name="alert" /> Retracted
              </span>
            )}
            {paper.isOpenAccess ? (
              <span className="sh-chip is-oa">
                <Icon name="unlock" /> Open access
              </span>
            ) : (
              <span className="sh-chip is-line">Paywalled</span>
            )}
            {paper.citedByCount > 0 && <span className="sh-chip is-line">{compactCount(paper.citedByCount)} citations</span>}
          </span>
        )}
      </div>
      <div className="ap-match-act">{children}</div>
    </li>
  );
}
