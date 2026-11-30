'use client';

import { useState } from 'react';
import { Icon } from '../Icon';
import { formatCount } from '../papers/format';
import { InlineName } from './InlineName';
import type { GroupsApi } from './useShelfGroups';
import { useMenu } from './useMenu';

export type ScopePick = { project: string; folder: string };

/* "All projects ▾": narrow the shelf to one project or folder, or to the
   papers in none (Unsorted). New projects are made here too. A lab guest
   only has the projects shared with them. */
export function ProjectPicker({
  groups,
  project,
  folder,
  allCount,
  guest,
  onPick,
}: {
  groups: GroupsApi;
  project: string;
  folder: string;
  allCount: number;
  guest: boolean;
  onPick: (p: ScopePick) => void;
}) {
  const m = useMenu();
  const [find, setFind] = useState('');
  const [adding, setAdding] = useState(false);
  const current = project === 'unsorted' ? { name: 'Unsorted' } : groups.projects.find((p) => p.id === project);
  const words = find.trim().toLowerCase();
  const hit = (name: string) => !words || name.toLowerCase().includes(words);
  const pick = (p: ScopePick) => {
    m.close();
    setFind('');
    onPick(p);
  };

  return (
    <div className="sh-pop-wrap" ref={m.ref}>
      <button type="button" className={`sh-tool${current ? ' is-on' : ''}`} onClick={m.toggle} aria-haspopup="menu" aria-expanded={m.open}>
        <Icon name={project === 'unsorted' ? 'list' : 'folder'} />
        <span className="sh-tool-lbl">{current ? current.name : 'All projects'}</span>
        {current && !guest ? (
          <span
            className="sh-scope-x"
            role="button"
            tabIndex={0}
            aria-label="Show every paper"
            title="Show every paper"
            onClick={(e) => {
              e.stopPropagation();
              pick({ project: '', folder: '' });
            }}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              e.stopPropagation();
              pick({ project: '', folder: '' });
            }}
          >
            <Icon name="x" />
          </span>
        ) : (
          <Icon name="chevron" className="sh-chev" />
        )}
      </button>
      {m.open && (
        <div className="sh-pop sh-proj-pop" role="menu" aria-label="Projects">
          <label className="sh-pop-search">
            <Icon name="search" />
            <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a project" aria-label="Find a project" autoFocus />
          </label>
          {!guest && (
            <>
              <button type="button" role="menuitemradio" aria-checked={!project} className={`sh-mi${!project ? ' is-on' : ''}`} onClick={() => pick({ project: '', folder: '' })}>
                <Icon name="layers" />
                All projects
                <span className="sh-mi-n">{formatCount(allCount)}</span>
              </button>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={project === 'unsorted'}
                className={`sh-mi${project === 'unsorted' ? ' is-on' : ''}`}
                onClick={() => pick({ project: 'unsorted', folder: '' })}
              >
                <Icon name="list" />
                Unsorted
                <span className="sh-mi-n">{formatCount(groups.counts.unsorted)}</span>
              </button>
            </>
          )}
          <div className="sh-mh">Projects</div>
          {groups.projects.map((p) => {
            const folders = groups.folders.filter((f) => f.projectId === p.id && (hit(f.name) || hit(p.name)));
            if (!hit(p.name) && !folders.length) return null;
            return (
              <div key={p.id} role="none" className="sh-mi-group">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={project === p.id && !folder}
                  className={`sh-mi${project === p.id && !folder ? ' is-on' : ''}`}
                  onClick={() => pick({ project: p.id, folder: '' })}
                >
                  <Icon name="folder" />
                  <span className="sh-mi-name">{p.name}</span>
                  <span className="sh-mi-n">{formatCount(p.count)}</span>
                </button>
                {folders.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={folder === f.id}
                    className={`sh-mi is-sub${folder === f.id ? ' is-on' : ''}`}
                    onClick={() => pick({ project: p.id, folder: f.id })}
                  >
                    <span className="sh-mi-name">{f.name}</span>
                    <span className="sh-mi-n">{formatCount(f.count)}</span>
                  </button>
                ))}
              </div>
            );
          })}
          {groups.loaded && !groups.projects.length && (
            <p className="sh-pop-note">{guest ? 'No projects are shared with you yet.' : 'No projects yet. Group papers for a thesis, an essay or a course.'}</p>
          )}
          {!guest && (
            <>
              <div className="sh-msep" />
              {adding ? (
                <div className="sh-pop-inline">
                  <InlineName placeholder="Project name" label="New project name" onCancel={() => setAdding(false)} onSave={async (n) => (await groups.createProject(n)) && setAdding(false)} />
                </div>
              ) : (
                <button type="button" role="menuitem" className="sh-mi" onClick={() => setAdding(true)}>
                  <Icon name="plus" />
                  New project
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
