'use client';

import { useState } from 'react';
import { Icon } from '../Icon';
import { formatCount } from '../papers/format';
import { InlineName } from './InlineName';
import { tagColor } from './tag-color';
import type { GroupsApi } from './useShelfGroups';
import { useMenu } from './useMenu';

/* "Tags ▾": show papers with any of the ticked tags. New tags are made here;
   "Edit tags…" opens the dialog to rename or delete them. */
export function TagPicker({ groups, picked, onChange, onEdit }: { groups: GroupsApi; picked: string[]; onChange: (tags: string[]) => void; onEdit: () => void }) {
  const m = useMenu();
  const [adding, setAdding] = useState(false);
  const on = groups.tags.map((t, i) => ({ ...t, dot: tagColor(t, i) })).filter((t) => picked.includes(t.id));
  const toggle = (id: string) => onChange(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);

  return (
    <div className="sh-pop-wrap" ref={m.ref}>
      <button type="button" className={`sh-tool${on.length ? ' is-on' : ''}`} onClick={m.toggle} aria-haspopup="menu" aria-expanded={m.open}>
        <Icon name="tag" />
        <span className="sh-tool-lbl">
          {on.length
            ? on.map((t, i) => (
                <span key={t.id} className="sh-tool-tag">
                  <i className="sh-dot" style={{ background: t.dot }} />
                  {t.name}
                  {i < on.length - 1 ? ',' : ''}
                </span>
              ))
            : 'Tags'}
        </span>
        <Icon name="chevron" className="sh-chev" />
      </button>
      {m.open && (
        <div className="sh-pop sh-tag-pop" role="menu" aria-label="Tags">
          {groups.tags.map((t, i) => {
            const checked = picked.includes(t.id);
            return (
              <button key={t.id} type="button" role="menuitemcheckbox" aria-checked={checked} className="sh-mi" onClick={() => toggle(t.id)}>
                <span className={`sh-check${checked ? ' is-on' : ''}`}>{checked && <Icon name="check" />}</span>
                <i className="sh-dot" style={{ background: tagColor(t, i) }} />
                <span className="sh-mi-name">{t.name}</span>
                <span className="sh-mi-n">{formatCount(t.count)}</span>
              </button>
            );
          })}
          {groups.loaded && !groups.tags.length && <p className="sh-pop-note">Label papers “methods”, “important”…</p>}
          <div className="sh-msep" />
          {adding ? (
            <div className="sh-pop-inline">
              <InlineName placeholder="Tag name" label="New tag name" onCancel={() => setAdding(false)} onSave={async (n) => (await groups.createTag(n)) && setAdding(false)} />
            </div>
          ) : (
            <button type="button" role="menuitem" className="sh-mi" onClick={() => setAdding(true)}>
              <Icon name="plus" />
              New tag
            </button>
          )}
          {groups.tags.length > 0 && (
            <button
              type="button"
              role="menuitem"
              className="sh-mi"
              onClick={() => {
                m.close();
                onEdit();
              }}
            >
              <Icon name="pencil" />
              Edit tags…
            </button>
          )}
        </div>
      )}
    </div>
  );
}
