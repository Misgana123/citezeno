'use client';

import { useCallback, useRef, useState } from 'react';
import { useDismiss } from './useDismiss';

/* A small popover's state: open or not, closed by a click outside `ref` or Escape. */
export function useMenu<T extends HTMLElement = HTMLDivElement>() {
  const [open, setOpen] = useState(false);
  const ref = useRef<T>(null);
  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((o) => !o), []);
  useDismiss(ref, open, close);
  return { open, setOpen, close, toggle, ref };
}
