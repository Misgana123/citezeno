'use client';

import Link from 'next/link';
import type { ShelfItem } from '@/lib/shelf/types';
import { Icon } from '../../Icon';
import { readHref } from '../../reader/api';
import { shelfSpace } from '../api';

/* Retracted, Open / Paywalled, and the user's own PDF (which opens it). */
export function AccessChips({ item }: { item: ShelfItem }) {
  const p = item.paper;
  const pdf = item.pdfs.at(-1);
  return (
    <>
      {p.isRetracted && (
        <span className="sh-chip is-warn">
          <Icon name="alert" /> Retracted
        </span>
      )}
      {p.origin === 'provider' &&
        (p.isOpenAccess ? (
          <span className="sh-chip is-oa">
            <Icon name="unlock" /> Open
          </span>
        ) : (
          !p.isRetracted && <span className="sh-chip is-line">Paywalled</span>
        ))}
      {pdf && (
        <Link className="sh-chip is-mine" href={readHref(p.id, pdf.id, shelfSpace())} prefetch={false} title="Read your PDF">
          <Icon name="file" /> Your PDF
        </Link>
      )}
    </>
  );
}
