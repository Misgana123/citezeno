'use client';

import { useState } from 'react';
import type { BulkBody } from '@/lib/shelf/api/bodies';
import type { ShelfItem } from '@/lib/shelf/types';
import { Icon } from '../../Icon';
import type { DistributiveOmit } from '../BulkBar';
import { tagColor } from '../tag-color';
import type { GroupsApi } from '../useShelfGroups';
import { useMenu } from '../useMenu';

type Act = (action: DistributiveOmit<BulkBody, 'ids'>) => void;

/* The paper's projects (with its folders in each) as chips, and "Add to
   project": every project and folder, ticked where the paper is. */
export function ProjectsField({ item, groups, busy, act }: { item: ShelfItem; groups: GroupsApi; busy: boolean; act: Act }) {
  const m = useMenu();
  const mine = groups.projects.filter((p) => item.projectIds.includes(p.id));
  return (
    <div className="sh-det-chips">
      {mine.map((p) => {
        const folders = groups.folders.filter((f) => f.projectId === p.id && item.folderIds.includes(f.id));
        return (
          <span key={p.id} className="sh-pchip">
            <Icon name="folder" />
            {p.name}
            {folders.map((f) => ` / ${f.name}`).join('')}
            <button type="button" className="sh-pchip-x" disabled={busy} onClick={() => act({ action: 'remove_project', projectId: p.id })} aria-label={`Take it out of ${p.name}`}>
              <Icon name="x" />
            </button>
          </span>
        );
      })}
      <div className="sh-pop-wrap" ref={m.ref}>
        <button type="button" className="sh-pchip is-add" onClick={m.toggle} disabled={busy} aria-haspopup="menu" aria-expanded={m.open}>
          <Icon name="plus" />
          Add to project
        </button>
        {m.open && (
          <div className="sh-pop sh-det-pop" role="menu" aria-label="Projects and folders">
            {groups.projects.map((p) => {
              const inProject = item.projectIds.includes(p.id);
              return (
                <div key={p.id} role="none">
                  <Tick on={inProject} label={p.name} icon onClick={() => act(inProject ? { action: 'remove_project', projectId: p.id } : { action: 'add_project', projectId: p.id })} />
                  {groups.folders
                    .filter((f) => f.projectId === p.id)
                    .map((f) => {
                      const inFolder = item.folderIds.includes(f.id);
                      return (
                        <Tick key={f.id} on={inFolder} label={f.name} sub onClick={() => act(inFolder ? { action: 'remove_folder', folderId: f.id } : { action: 'add_folder', folderId: f.id })} />
                      );
                    })}
                </div>
              );
            })}
            {!groups.projects.length && <p className="sh-pop-note">No projects yet. Make one with “All projects” above the list; papers in none are under Unsorted.</p>}
          </div>
        )}
      </div>
    </div>
  );
}

/* The paper's tags as chips, and "Tag": pick one or type a new one. */
export function TagsField({ item, groups, busy, act }: { item: ShelfItem; groups: GroupsApi; busy: boolean; act: Act }) {
  const m = useMenu();
  const [name, setName] = useState('');
  const colors = new Map(groups.tags.map((t, i) => [t.id, tagColor(t, i)]));
  const unused = groups.tags.filter((t) => !item.tagIds.includes(t.id));
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim().replace(/^#/, '');
    if (!n) return;
    const known = groups.tags.find((t) => t.name.toLowerCase() === n.toLowerCase());
    act(known ? { action: 'tag', tagIds: [known.id], tagNames: [] } : { action: 'tag', tagIds: [], tagNames: [n.slice(0, 80)] });
    setName('');
    m.close();
  };
  return (
    <div className="sh-det-chips">
      {item.tagIds.map((id) => {
        const t = groups.tags.find((x) => x.id === id);
        return t ? (
          <span key={id} className="sh-pchip">
            <i className="sh-dot" style={{ background: colors.get(id) }} />
            {t.name}
            <button type="button" className="sh-pchip-x" disabled={busy} onClick={() => act({ action: 'untag', tagIds: [id] })} aria-label={`Remove the tag ${t.name}`}>
              <Icon name="x" />
            </button>
          </span>
        ) : null;
      })}
      <div className="sh-pop-wrap" ref={m.ref}>
        <button type="button" className="sh-pchip is-add" onClick={m.toggle} disabled={busy} aria-haspopup="menu" aria-expanded={m.open}>
          <Icon name="plus" />
          Tag
        </button>
        {m.open && (
          <div className="sh-pop sh-det-pop" role="menu" aria-label="Tags">
            <form className="sh-pop-search" onSubmit={add}>
              <Icon name="tag" />
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New or existing tag" aria-label="Tag name" maxLength={80} autoFocus />
            </form>
            {unused
              .filter((t) => !name.trim() || t.name.toLowerCase().includes(name.trim().toLowerCase()))
              .map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="menuitem"
                  className="sh-mi"
                  onClick={() => {
                    m.close();
                    act({ action: 'tag', tagIds: [t.id], tagNames: [] });
                  }}
                >
                  <i className="sh-dot" style={{ background: colors.get(t.id) }} />
                  <span className="sh-mi-name">{t.name}</span>
                </button>
              ))}
            {name.trim() && !groups.tags.some((t) => t.name.toLowerCase() === name.trim().replace(/^#/, '').toLowerCase()) && (
              <button type="button" role="menuitem" className="sh-mi" onClick={add}>
                <Icon name="plus" />
                New tag “{name.trim().replace(/^#/, '')}”
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Tick({ on, label, icon = false, sub = false, onClick }: { on: boolean; label: string; icon?: boolean; sub?: boolean; onClick: () => void }) {
  return (
    <button type="button" role="menuitemcheckbox" aria-checked={on} className={`sh-mi${sub ? ' is-sub' : ''}`} onClick={onClick}>
      <span className={`sh-check${on ? ' is-on' : ''}`}>{on && <Icon name="check" />}</span>
      {icon && <Icon name="folder" />}
      <span className="sh-mi-name">{label}</span>
    </button>
  );
}
