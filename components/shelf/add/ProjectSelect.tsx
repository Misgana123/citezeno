'use client';

import { useState } from 'react';
import { Icon } from '../../Icon';
import { InlineName } from '../InlineName';
import type { GroupsApi } from '../useShelfGroups';
import { useMenu } from '../useMenu';

/* "Add to [Unsorted ▾]": the project new papers go into, or a new one. Opens upwards (it sits in a footer). */
export function ProjectSelect({ groups, value, onChange }: { groups: GroupsApi; value: string | null; onChange: (id: string | null) => void }) {
  const m = useMenu();
  const [adding, setAdding] = useState(false);
  const current = value ? groups.projects.find((p) => p.id === value) : null;
  const pick = (id: string | null) => {
    m.close();
    setAdding(false);
    onChange(id);
  };
  return (
    <div className="ap-dest">
      <span className="ap-dest-l">Add to</span>
      <div className="sh-pop-wrap" ref={m.ref}>
        <button type="button" className="ap-select" onClick={m.toggle} aria-haspopup="listbox" aria-expanded={m.open} aria-label={`Add to: ${current?.name ?? 'Unsorted'}`}>
          <Icon name={current ? 'folder' : 'list'} />
          <span className="ap-select-v">{current?.name ?? 'Unsorted'}</span>
          <Icon name="chevron" className="sh-chev" />
        </button>
        {m.open && (
          <div className="sh-pop is-up ap-dest-pop" role="listbox" aria-label="Add to">
            <button type="button" role="option" aria-selected={!current} className={`sh-mi${!current ? ' is-on' : ''}`} onClick={() => pick(null)}>
              <Icon name="list" />
              Unsorted
              {!current && <span className="sh-mi-n">✓</span>}
            </button>
            {groups.projects.map((p) => (
              <button key={p.id} type="button" role="option" aria-selected={current?.id === p.id} className={`sh-mi${current?.id === p.id ? ' is-on' : ''}`} onClick={() => pick(p.id)}>
                <Icon name="folder" />
                <span className="sh-mi-name">{p.name}</span>
                {current?.id === p.id && <span className="sh-mi-n">✓</span>}
              </button>
            ))}
            <div className="sh-msep" />
            {adding ? (
              <div className="sh-pop-inline">
                <InlineName
                  placeholder="Project name"
                  label="New project name"
                  onCancel={() => setAdding(false)}
                  onSave={async (n) => {
                    const p = await groups.createProject(n);
                    if (p) pick(p.id);
                  }}
                />
              </div>
            ) : (
              <button type="button" className="sh-mi" onClick={() => setAdding(true)}>
                <Icon name="plus" />
                New project…
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
