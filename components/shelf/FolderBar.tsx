'use client';

import { useState } from 'react';
import type { Project } from '@/lib/shelf/types';
import { confirmDialog } from '../confirm';
import { Icon } from '../Icon';
import { formatCount } from '../papers/format';
import { ago } from './ago';
import { ExportItems, useExport } from './export/ExportMenu';
import { InlineName } from './InlineName';
import { filtersToParams, EMPTY_FILTERS, type ShelfFilters } from './shelf-state';
import type { ScopePick } from './ProjectPicker';
import type { GroupsApi } from './useShelfGroups';
import { useMenu } from './useMenu';

/* Under the scope bar while a project is picked: its folders as chips (and a
   new one), when it last changed, and its menu (rename, share with a lab
   guest, export, delete; rename or delete the folder picked). */
export function FolderBar({
  project,
  folder,
  groups,
  collection,
  canShare,
  onPick,
  onShare,
}: {
  project: Project;
  folder: string;
  groups: GroupsApi;
  collection: ShelfFilters['collection'];
  canShare: boolean;
  onPick: (p: ScopePick) => void;
  onShare: (p: Project) => void;
}) {
  const [editing, setEditing] = useState<'new' | 'project' | 'folder' | null>(null);
  const folders = groups.folders.filter((f) => f.projectId === project.id);
  const current = folders.find((f) => f.id === folder) ?? null;

  return (
    <div className="sh-folders">
      {editing === 'project' ? (
        <InlineName
          initial={project.name}
          placeholder="Project name"
          label="Rename project"
          onCancel={() => setEditing(null)}
          onSave={async (n) => (await groups.renameProject(project.id, n)) && setEditing(null)}
        />
      ) : (
        <button type="button" className="sh-fchip" aria-pressed={!folder} onClick={() => onPick({ project: project.id, folder: '' })}>
          All of {project.name}
          <span className="sh-fchip-n">{formatCount(project.count)}</span>
        </button>
      )}
      {folders.map((f) =>
        editing === 'folder' && f.id === folder ? (
          <InlineName
            key={f.id}
            initial={f.name}
            placeholder="Folder name"
            label="Rename folder"
            onCancel={() => setEditing(null)}
            onSave={async (n) => (await groups.renameFolder(f.id, n)) && setEditing(null)}
          />
        ) : (
          <button key={f.id} type="button" className="sh-fchip" aria-pressed={folder === f.id} onClick={() => onPick({ project: project.id, folder: f.id })}>
            <Icon name="folder" />
            {f.name}
            <span className="sh-fchip-n">{formatCount(f.count)}</span>
          </button>
        ),
      )}
      {editing === 'new' ? (
        <InlineName
          placeholder="Folder name"
          label={`New folder in ${project.name}`}
          onCancel={() => setEditing(null)}
          onSave={async (n) => (await groups.createFolder(project.id, n)) && setEditing(null)}
        />
      ) : (
        <button type="button" className="sh-fchip is-add" onClick={() => setEditing('new')}>
          <Icon name="plus" />
          Folder
        </button>
      )}
      <span className="sh-grow" />
      <span className="sh-proj-meta">Updated {ago(project.updatedAt)}</span>
      <ProjectMenu project={project} folder={current} groups={groups} collection={collection} canShare={canShare} onEdit={setEditing} onPick={onPick} onShare={onShare} />
    </div>
  );
}

function ProjectMenu({
  project,
  folder,
  groups,
  collection,
  canShare,
  onEdit,
  onPick,
  onShare,
}: {
  project: Project;
  folder: { id: string; name: string } | null;
  groups: GroupsApi;
  collection: ShelfFilters['collection'];
  canShare: boolean;
  onEdit: (what: 'project' | 'folder') => void;
  onPick: (p: ScopePick) => void;
  onShare: (p: Project) => void;
}) {
  const m = useMenu();
  const [exporting, setExporting] = useState(false);
  const exp = useExport(groups);
  // the whole project in this collection, whatever else the view narrows
  const query = filtersToParams({ ...EMPTY_FILTERS, collection, project: project.id }, { c: collection });
  const baseName = `citezeno-${
    project.name
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'project'
  }`;
  const run = (f: () => void) => () => {
    m.close();
    f();
  };

  const removeProject = async () => {
    const ok = await confirmDialog({
      title: `Delete the project “${project.name}”?`,
      body: 'Its folders are deleted too. The papers stay on your shelf.',
      confirmLabel: 'Delete project',
      danger: true,
    });
    if (ok && (await groups.deleteProject(project.id))) onPick({ project: '', folder: '' });
  };
  const removeFolder = async () => {
    if (!folder) return;
    const ok = await confirmDialog({ title: `Delete the folder “${folder.name}”?`, body: `Its papers stay in ${project.name}.`, confirmLabel: 'Delete folder', danger: true });
    if (ok && (await groups.deleteFolder(folder.id))) onPick({ project: project.id, folder: '' });
  };

  return (
    <div className="sh-pop-wrap" ref={m.ref}>
      {exp.busy ? (
        <span className="sh-tool is-busy" role="status">
          <span className="spin" aria-hidden="true" />
          {exp.busy}
        </span>
      ) : (
        <button
          type="button"
          className="sh-tool is-icon"
          onClick={() => {
            setExporting(false);
            m.toggle();
          }}
          aria-haspopup="menu"
          aria-expanded={m.open}
          aria-label={`Actions for ${project.name}`}
          title="Project actions"
        >
          <Icon name="dots" />
        </button>
      )}
      {m.open && (
        <div className="sh-pop is-right" role="menu" aria-label={project.name}>
          {exporting ? (
            <>
              <div className="sh-mh">Export {project.name}</div>
              <ExportItems exp={exp} query={query} baseName={baseName} everything={false} onPicked={m.close} />
            </>
          ) : (
            <>
              <button type="button" role="menuitem" className="sh-mi" onClick={run(() => onEdit('project'))}>
                <Icon name="pencil" />
                Rename project
              </button>
              {canShare && (
                <button type="button" role="menuitem" className="sh-mi" onClick={run(() => onShare(project))}>
                  <Icon name="users" />
                  Share with a guest…
                </button>
              )}
              <button type="button" role="menuitem" className="sh-mi" onClick={() => setExporting(true)}>
                <Icon name="download" />
                Export project
              </button>
              {folder && (
                <>
                  <div className="sh-msep" />
                  <button type="button" role="menuitem" className="sh-mi" onClick={run(() => onEdit('folder'))}>
                    <Icon name="pencil" />
                    Rename folder
                  </button>
                  <button type="button" role="menuitem" className="sh-mi is-danger" onClick={run(removeFolder)}>
                    <Icon name="trash" />
                    Delete folder
                  </button>
                </>
              )}
              <div className="sh-msep" />
              <button type="button" role="menuitem" className="sh-mi is-danger" onClick={run(removeProject)}>
                <Icon name="trash" />
                Delete project
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
