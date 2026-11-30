'use client';

import { useEffect, useState } from 'react';
import type { Notice } from '@/lib/shelf/store/notices';
import { Icon } from '../Icon';
import { shelfFetch } from './api';

/* "A paper on your shelf was retracted": one line at the top of the shelf until
   dismissed. Review opens the paper (and settles that notice); the next one shows. */
export function RetractionNotices({ onOpen, onRead }: { onOpen: (itemId: string) => void; onRead?: () => void }) {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    shelfFetch<{ notices: Notice[]; unread: number }>('/api/shelf/notices')
      .then((r) => {
        setNotices(r.notices);
        setUnread(r.unread);
      })
      .catch(() => {});
  }, []);

  if (!notices.length) return null;

  const dismiss = async (ids?: string[]) => {
    setNotices((ns) => (ids ? ns.filter((n) => !ids.includes(n.id)) : []));
    setUnread((u) => (ids ? Math.max(0, u - ids.length) : 0));
    await shelfFetch('/api/shelf/notices', { method: 'POST', body: { ids } }).catch(() => {});
    onRead?.();
  };

  const [first] = notices;
  const more = unread - 1;
  return (
    <section className="sh-notice" role="alert" aria-label="Retracted papers">
      <Icon name="alert" />
      <p>
        <b>{unread > 1 ? `${unread} papers on your shelf were retracted.` : 'A paper on your shelf was retracted.'}</b> “{first.title}”{more > 0 ? ` and ${more} more` : ''} · don’t rely on or cite{' '}
        {unread > 1 ? 'them' : 'it'} as valid.
      </p>
      {first.itemId && (
        <button type="button" className="sh-notice-lnk" onClick={() => (onOpen(first.itemId!), dismiss([first.id]))}>
          Review
        </button>
      )}
      <button type="button" className="sh-notice-lnk" onClick={() => dismiss()}>
        Dismiss
      </button>
    </section>
  );
}
