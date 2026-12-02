'use client';

import { useState } from 'react';
import type { ShelfItem } from '@/lib/shelf/types';
import { toast } from '../../toast';
import { shelfFetch } from '../api';

/* The personal note, saved when the field loses focus (or with ⌘/Ctrl+Enter). */
export function NoteEditor({ item, onSaved }: { item: ShelfItem; onSaved: (item: ShelfItem) => void }) {
  const [note, setNote] = useState(item.note ?? '');
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const dirty = note !== (item.note ?? '');

  const save = async () => {
    if (!dirty) return;
    setState('saving');
    try {
      onSaved(await shelfFetch<ShelfItem>(`/api/shelf/papers/${item.id}`, { method: 'PATCH', body: { note } }));
      setState('saved');
    } catch (e) {
      toast((e as Error).message, true);
      setState('idle');
    }
  };

  return (
    <section className="sh-det-sec" aria-labelledby="sh-note-h">
      <h3 id="sh-note-h">Your note</h3>
      <textarea
        className="sh-note-input"
        value={note}
        onChange={(e) => {
          setNote(e.target.value);
          setState('idle');
        }}
        onBlur={save}
        onKeyDown={(e) => e.key === 'Enter' && (e.metaKey || e.ctrlKey) && void save()}
        maxLength={20_000}
        rows={4}
        placeholder="Why it matters, what to quote…"
        aria-labelledby="sh-note-h"
      />
      <span className="sh-det-hint">{state === 'saving' ? 'Saving…' : state === 'saved' && !dirty ? 'Saved' : dirty ? 'Saves when you click away' : 'Only you can see your notes.'}</span>
    </section>
  );
}
