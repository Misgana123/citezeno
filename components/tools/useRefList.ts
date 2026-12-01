'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Source } from '@/lib/types';

/* The free generator's reference list. It lives in this browser only
   (localStorage), so it follows you from one style page to the next and
   nothing is sent to us. Without storage it still works for the visit. */
const KEY = 'cz:cite-list';
const EVT = 'citexiv:cite-list';
const MAX = 200;
let memory: Source[] = [];

const read = (): Source[] => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.slice(0, MAX) : memory;
  } catch {
    return memory;
  }
};
const write = (list: Source[]) => {
  memory = list;
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* private window or storage full: keep it in memory */
  }
  window.dispatchEvent(new Event(EVT));
};

export function useRefList() {
  const [list, setList] = useState<Source[]>([]);
  useEffect(() => {
    const sync = () => setList(read());
    sync();
    window.addEventListener(EVT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  /* a source already in the list keeps its place (numbered styles depend on order) */
  const add = useCallback((s: Source) => {
    const cur = read();
    if (!cur.some((x) => x.id === s.id)) write([...cur, s].slice(-MAX));
  }, []);
  const remove = useCallback((id: string) => write(read().filter((x) => x.id !== id)), []);
  return { list, add, remove };
}
