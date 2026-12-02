/* Reads for the public paper pages, from our local copy only: public visitors
   never cause calls to the paid paper providers. */
import type { Queryable } from './types';
import { MIN_CITED, MIN_CITED_WITHOUT_ABSTRACT } from '../public-page';
import type { Paper } from '../types';

/* the same gate as indexable() in lib/papers/public-page.ts, in SQL */
const INDEXABLE = `not "isRetracted" and "citedByCount" >= ${MIN_CITED} and ("citedByCount" >= ${MIN_CITED_WITHOUT_ABSTRACT} or ("hasAbstract" and data->>'license' ~* '^(cc|public)'))`;

export async function publicPaper(db: Queryable, id: string): Promise<Paper | null> {
  const { rows } = await db.query<{ data: Paper }>(`select data from paper_record where $1 = any(ids) limit 1`, [id]);
  return rows[0]?.data ?? null;
}

/* well-cited papers on the same subject, for "Related" */
export async function relatedPublic(db: Queryable, p: Paper, n = 5): Promise<Paper[]> {
  if (!p.subject) return [];
  const { rows } = await db.query<{ data: Paper }>(
    `select data from paper_record where data->>'subject' = $1 and not ($2 = any(ids)) and ${INDEXABLE} order by "citedByCount" desc limit $3`,
    [p.subject, p.id, n],
  );
  return rows.map((r) => r.data);
}

export async function indexableCount(db: Queryable): Promise<number> {
  const { rows } = await db.query<{ n: string }>(`select count(*) as n from paper_record where ${INDEXABLE}`);
  return Number(rows[0]?.n || 0);
}

/* one sitemap's worth of indexable papers, in a stable order */
export async function indexablePage(db: Queryable, offset: number, limit: number): Promise<{ id: string; fetchedAt: Date }[]> {
  const { rows } = await db.query<{ id: string; fetchedAt: Date }>(
    `select data->>'id' as id, "fetchedAt" from paper_record where ${INDEXABLE} order by key offset $1 limit $2`,
    [offset, limit],
  );
  return rows;
}
