'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLab } from '../labs/useLab';
import { Icon } from '../Icon';
import { setShelfSpace } from './api';
import { useMenu } from './useMenu';

/* Which shelf the page shows: yours, your lab's, or a lab where you're a guest.
   The choice is remembered in this browser; the page re-mounts the shelf for it. */

const KEY = 'cz:shelf-space';
export type SpaceOption = { value: string; label: string; guest: boolean };

export function useShelfSpace(): { space: string | null; options: SpaceOption[]; setSpace(v: string | null): void; label: string | null } {
  const { lab } = useLab();
  const options = useMemo<SpaceOption[]>(() => {
    const out: SpaceOption[] = [];
    if (lab?.lab) out.push({ value: `lab:${lab.lab.id}`, label: lab.lab.name, guest: false });
    for (const g of lab?.guestOf ?? []) out.push({ value: `lab:${g.id}`, label: g.name, guest: true });
    return out;
  }, [lab]);
  const [space, setState] = useState<string | null>(null);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && options.some((o) => o.value === saved)) setState(saved);
      else if (saved && lab) setState(null);
    } catch {
      /* storage blocked */
    }
  }, [options, lab]);
  const setSpace = (v: string | null) => {
    setState(v);
    try {
      if (v) localStorage.setItem(KEY, v);
      else localStorage.removeItem(KEY);
    } catch {
      /* storage blocked */
    }
  };
  // the shelf's requests carry it; back to the user's own shelf when the page really closes
  // (React's development double mount runs this cleanup once without leaving the page)
  setShelfSpace(space);
  const alive = useRef(false);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      setTimeout(() => !alive.current && setShelfSpace(null), 0);
    };
  }, []);
  return { space, options, setSpace, label: options.find((o) => o.value === space)?.label ?? null };
}

/* The eyebrow over the shelf's title: which shelf this is, and (in a lab)
   a menu to switch between your own shelf and the lab's. */
export function SpaceMenu({ space, options, onChange }: { space: string | null; options: SpaceOption[]; onChange(v: string | null): void }): ReactNode {
  const { lab } = useLab();
  const m = useMenu();
  const current = options.find((o) => o.value === space) ?? null;
  const label = current ? `${current.label} · ${current.guest ? 'shared with you' : 'shared shelf'}` : 'Personal shelf';
  if (!options.length)
    return (
      <span className="sh-space-btn is-static">
        <Icon name="user" />
        {label}
      </span>
    );
  const pick = (v: string | null) => {
    m.close();
    if (v !== space) onChange(v);
  };
  return (
    <div className="sh-pop-wrap" ref={m.ref}>
      <button type="button" className="sh-space-btn" aria-haspopup="menu" aria-expanded={m.open} onClick={m.toggle}>
        <Icon name={current ? 'users' : 'user'} />
        {label}
        <Icon name="chevron" className="sh-chev" />
      </button>
      {m.open && (
        <div className="sh-pop sh-space-pop" role="menu" aria-label="Which shelf">
          <button type="button" role="menuitemradio" aria-checked={!space} className={`sh-mi${!space ? ' is-on' : ''}`} onClick={() => pick(null)}>
            <Icon name="user" />
            Personal shelf
            {!space && <span className="sh-mi-n">✓</span>}
          </button>
          {options.map((o) => (
            <button key={o.value} type="button" role="menuitemradio" aria-checked={space === o.value} className={`sh-mi${space === o.value ? ' is-on' : ''}`} onClick={() => pick(o.value)}>
              <Icon name="users" />
              {o.label}
              <span className="sh-mi-n">{o.guest ? 'guest' : lab?.members?.length ? `${lab.members.length} member${lab.members.length === 1 ? '' : 's'}` : 'lab'}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
