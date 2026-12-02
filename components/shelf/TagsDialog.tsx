'use client';

import { useEffect, useState } from 'react';
import { confirmDialog } from '../confirm';
import { Icon } from '../Icon';
import { formatCount } from '../papers/format';
import { InlineName } from './InlineName';
import { tagColor } from './tag-color';
import type { GroupsApi } from './useShelfGroups';

/* "Edit tags…": rename or delete the shelf's tags. Deleting one removes it
   from every paper; the papers stay. */
export function TagsDialog({ groups, onDeleted, onClose }: { groups: GroupsApi; onDeleted: (id: string) => void; onClose: () => void }) {
  const [editing, setEditing] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !editing && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, editing]);

  const remove = async (id: string, name: string) => {
    const ok = await confirmDialog({ title: `Delete the tag “${name}”?`, body: 'It’s removed from every paper. The papers stay on your shelf.', confirmLabel: 'Delete tag', danger: true });
    if (ok && (await groups.deleteTag(id))) onDeleted(id);
  };

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog sh-tags-dialog" role="dialog" aria-modal="true" aria-labelledby="sh-tags-h">
        <div className="sh-add-head">
          <h2 id="sh-tags-h">Tags</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        <ul className="sh-tags-list">
          {groups.tags.map((t, i) => (
            <li key={t.id}>
              <i className="sh-dot" style={{ background: tagColor(t, i) }} />
              {editing === t.id ? (
                <InlineName
                  initial={t.name}
                  placeholder="Tag name"
                  label="Rename tag"
                  onCancel={() => setEditing(null)}
                  onSave={async (n) => (await groups.updateTag(t.id, { name: n })) && setEditing(null)}
                />
              ) : (
                <>
                  <span className="sh-tags-name">{t.name}</span>
                  <span className="sh-mi-n">{formatCount(t.count)}</span>
                  <button type="button" className="sh-ib" onClick={() => setEditing(t.id)} aria-label={`Rename ${t.name}`} title="Rename">
                    <Icon name="pencil" />
                  </button>
                  <button type="button" className="sh-ib is-danger" onClick={() => remove(t.id, t.name)} aria-label={`Delete ${t.name}`} title="Delete">
                    <Icon name="trash" />
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
        {!groups.tags.length && <p className="sh-tags-empty">No tags yet.</p>}
      </div>
    </div>
  );
}
