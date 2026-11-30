import type { Queryable } from '../db';
import { READING_STATUSES, type ReadingStatus } from '../types';
import { buildListQuery, type ListQuery } from './list-query';

/* Totals for the sidebar: all papers, each collection, papers in no project, and retracted ones. */
export type ShelfCounts = { all: number; library: number; uploads: number; unsorted: number; retracted: number };

export async function shelfCounts(q: Queryable, userId: string): Promise<ShelfCounts> {
  const { rows } = await q.query<{ all: string; uploads: string; unsorted: string; retracted: string }>(
    `select count(*) as all,
       count(*) filter (where i."addedVia" = 'upload') as uploads,
       count(*) filter (where not exists (select 1 from shelf_item_project ip where ip."itemId" = i.id)) as unsorted,
       count(*) filter (where p."isRetracted") as retracted
     from shelf_item i join shelf_paper p on p.id = i."paperId" where i."userId" = $1`,
    [userId],
  );
  const all = Number(rows[0].all);
  const uploads = Number(rows[0].uploads);
  return { all, library: all - uploads, uploads, unsorted: Number(rows[0].unsorted), retracted: Number(rows[0].retracted) };
}

/* How many papers in a view have each reading status (the view's own status filter left out). */
export type StatusCounts = Record<ReadingStatus, number>;

export async function statusCounts(q: Queryable, userId: string, query: ListQuery): Promise<StatusCounts> {
  const { where, values } = buildListQuery(userId, { ...query, status: undefined });
  const { rows } = await q.query<{ status: ReadingStatus; n: string }>(
    `select i."readingStatus" as status, count(*) as n from shelf_item i join shelf_paper p on p.id = i."paperId" where ${where} group by 1`,
    values,
  );
  const out = Object.fromEntries(READING_STATUSES.map((s) => [s, 0])) as StatusCounts;
  for (const r of rows) if (r.status in out) out[r.status] = Number(r.n);
  return out;
}
