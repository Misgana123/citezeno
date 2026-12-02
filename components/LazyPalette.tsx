'use client';

import dynamic from 'next/dynamic';

/* The command palette (⌘K, and the docs' Search button) loads right after the
   page is interactive instead of with it: nothing on screen needs it to render. */
export const LazyPalette = dynamic(() => import('./CommandPalette').then((m) => m.CommandPalette), { ssr: false });
