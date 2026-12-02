'use client';

import { Shelf } from './Shelf';
import { SpaceMenu, useShelfSpace } from './ShelfSpaces';

/* The shelf page: your shelf, or your lab's (a fresh shelf for each, so nothing mixes). */
export function ShelfPage({ initialQuery, focusItem }: { initialQuery: string; focusItem: string | null }) {
  const { space, options, setSpace } = useShelfSpace();
  const guest = !!options.find((o) => o.value === space)?.guest;
  return (
    <Shelf
      key={space ?? 'personal'}
      initialQuery={space ? '' : initialQuery}
      focusItem={space ? null : focusItem}
      guest={guest}
      space={<SpaceMenu space={space} options={options} onChange={setSpace} />}
    />
  );
}
