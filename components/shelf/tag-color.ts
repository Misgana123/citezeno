import type { Tag } from '@/lib/shelf/types';

/* A tag's dot: its own colour, else one of a few calm ones in turn (by its place in the list). */
const DOTS = ['#e2a01b', '#2e7d5b', '#b4472f', '#4b7bb5', '#7a5cb8', '#2b8a9a'];

export const tagColor = (t: Pick<Tag, 'color'>, index: number) => t.color || DOTS[((index % DOTS.length) + DOTS.length) % DOTS.length];

/* The colour of each tag by ID, in the order the tags are listed. */
export const tagColors = (tags: Tag[]) => new Map(tags.map((t, i) => [t.id, tagColor(t, i)]));

/* A steady colour for anything with an ID (an upload's cover band). */
export const colorOf = (id: string) => {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return DOTS[Math.abs(h) % DOTS.length];
};
