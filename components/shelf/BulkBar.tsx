'use client';

import { useState, type ReactNode } from 'react';
import type { BulkBody } from '@/lib/shelf/api/bodies';
import { READING_STATUSES } from '@/lib/shelf/types';
import { Icon, type IconName } from '../Icon';
import { InlineName } from './InlineName';
import { STATUS_LABELS } from './shelf-state';
import { tagColor } from './tag-color';
import type { GroupsApi } from './useShelfGroups';
import { useMenu } from './useMenu';

/* Floats at the bottom while papers are selected: add them to a project or
   folder (or move them, or take them out of the project in view), tag them,
   set their status, export them, copy them to the lab, or remove them.
   `extra` holds actions added by later features (export, copy to lab). */
export function BulkBar({
  count,
  groups,
  viewProjectId,
  busy,
  onRun,
  onDelete,
  onClear,
  onSelectAll,
  extra,
}: {
  count: number;
  groups: GroupsApi;
  viewProjectId: string | null;
  busy: boolean;
  onRun: (action: DistributiveOmit<BulkBody, 'ids'>, done: string) => void;
  onDelete: () => void;
  onClear: () => void;
  /* the gallery has no header box: select every file shown */
  onSelectAll?: () => void;
  extra?: ReactNode;
}) {
  const viewProject = viewProjectId ? groups.projects.find((p) => p.id === viewProjectId) : null;
  const foldersOf = (projectId: string) => groups.folders.filter((f) => f.projectId === projectId);

  return (
    <div className="sh-bulk" role="toolbar" aria-label={`${count} selected`}>
      <b className="sh-bulk-n">{count} selected</b>
      {onSelectAll && (
        <button type="button" className="sh-bulk-btn" onClick={onSelectAll} disabled={busy}>
          Select all
        </button>
      )}

      <BulkPop icon="folder" label="Add to project" disabled={busy}>
        {(close) => (
          <>
            {groups.projects.map((p) => (
              <div key={p.id} role="none">
                <button type="button" role="menuitem" className="sh-mi" onClick={() => (close(), onRun({ action: 'add_project', projectId: p.id }, `Added to ${p.name}`))}>
                  <Icon name="folder" />
                  <span className="sh-mi-name">{p.name}</span>
                </button>
                {foldersOf(p.id).map((f) => (
                  <button key={f.id} type="button" role="menuitem" className="sh-mi is-sub" onClick={() => (close(), onRun({ action: 'add_folder', folderId: f.id }, `Added to ${f.name}`))}>
                    <span className="sh-mi-name">{f.name}</span>
                  </button>
                ))}
              </div>
            ))}
            {!groups.projects.length && <p className="sh-pop-note">No projects yet. Make one with “All projects”.</p>}
            <div className="sh-mh">Move instead</div>
            <button type="button" role="menuitem" className="sh-mi" onClick={() => (close(), onRun({ action: 'move', projectId: null, folderId: null }, 'Moved to Unsorted'))}>
              <Icon name="list" />
              Unsorted (out of every project)
            </button>
            {groups.projects.map((p) => (
              <div key={p.id} role="none">
                <button type="button" role="menuitem" className="sh-mi" onClick={() => (close(), onRun({ action: 'move', projectId: p.id }, `Moved to ${p.name}`))}>
                  <Icon name="swap" />
                  <span className="sh-mi-name">Only {p.name}</span>
                </button>
                {foldersOf(p.id).map((f) => (
                  <button key={f.id} type="button" role="menuitem" className="sh-mi is-sub" onClick={() => (close(), onRun({ action: 'move', folderId: f.id }, `Moved to ${f.name}`))}>
                    <span className="sh-mi-name">Only {f.name}</span>
                  </button>
                ))}
              </div>
            ))}
            {viewProject && (
              <>
                <div className="sh-msep" />
                <button
                  type="button"
                  role="menuitem"
                  className="sh-mi is-danger"
                  onClick={() => (close(), onRun({ action: 'remove_project', projectId: viewProject.id }, `Removed from ${viewProject.name}`))}
                >
                  <Icon name="minus" />
                  Remove from {viewProject.name}
                </button>
              </>
            )}
          </>
        )}
      </BulkPop>

      <BulkPop icon="tag" label="Tag" disabled={busy}>
        {(close) => <TagItems groups={groups} onTag={(action, done) => (close(), onRun(action, done))} />}
      </BulkPop>

      <BulkPop icon="check" label="Status" disabled={busy}>
        {(close) =>
          READING_STATUSES.map((s) => (
            <button key={s} type="button" role="menuitem" className="sh-mi" onClick={() => (close(), onRun({ action: 'status', status: s }, `Marked ${STATUS_LABELS[s].toLowerCase()}`))}>
              <span className={`sh-status-dot is-${s}`} />
              {STATUS_LABELS[s]}
            </button>
          ))
        }
      </BulkPop>

      {extra}
      <span className="sh-bulk-sep" />
      <button type="button" className="sh-bulk-btn is-danger" disabled={busy} onClick={onDelete}>
        <Icon name="trash" />
        Remove
      </button>
      <button type="button" className="sh-bulk-btn is-x" onClick={onClear} aria-label="Clear the selection">
        <Icon name="x" />
      </button>
    </div>
  );
}

/* A button in the bar with a menu that opens upwards. */
function BulkPop({ icon, label, disabled, children }: { icon: IconName; label: string; disabled: boolean; children: (close: () => void) => ReactNode }) {
  const m = useMenu();
  return (
    <div className="sh-pop-wrap" ref={m.ref}>
      <button type="button" className="sh-bulk-btn" onClick={m.toggle} disabled={disabled} aria-haspopup="menu" aria-expanded={m.open}>
        <Icon name={icon} />
        {label}
      </button>
      {m.open && (
        <div className="sh-pop is-up sh-bulk-pop" role="menu" aria-label={label}>
          {children(m.close)}
        </div>
      )}
    </div>
  );
}

/* The tags to add, and a new one by name. */
function TagItems({ groups, onTag }: { groups: GroupsApi; onTag: (action: DistributiveOmit<BulkBody, 'ids'>, done: string) => void }) {
  const [adding, setAdding] = useState(false);
  return (
    <>
      {groups.tags.map((t, i) => (
        <button key={t.id} type="button" role="menuitem" className="sh-mi" onClick={() => onTag({ action: 'tag', tagIds: [t.id], tagNames: [] }, `Tagged #${t.name}`)}>
          <i className="sh-dot" style={{ background: tagColor(t, i) }} />
          <span className="sh-mi-name">{t.name}</span>
        </button>
      ))}
      {groups.tags.length > 0 && <div className="sh-msep" />}
      {adding ? (
        <div className="sh-pop-inline">
          <InlineName placeholder="Tag name" label="New tag name" onCancel={() => setAdding(false)} onSave={(n) => onTag({ action: 'tag', tagIds: [], tagNames: [n.slice(0, 80)] }, `Tagged #${n}`)} />
        </div>
      ) : (
        <button type="button" role="menuitem" className="sh-mi" onClick={() => setAdding(true)}>
          <Icon name="plus" />
          New tag
        </button>
      )}
    </>
  );
}

/* Omit for each member of a union (BulkBody without `ids`). */
export type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
