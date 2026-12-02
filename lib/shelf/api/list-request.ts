import { z } from 'zod';
import { ShelfError } from '../errors';
import { LIST_SORTS, type ListQuery } from '../store/list-query';
import { COLLECTIONS, READING_STATUSES } from '../types';

/* A shelf listing request from the query string, validated. */

const id = z.string().trim().min(1).max(80);
const flag = z.enum(['1', '0', 'true', 'false']).optional().transform((v) => (v == null ? undefined : v === '1' || v === 'true'));
const year = z.coerce.number().int().min(1000).max(3000).optional();

const schema = z.object({
  q: z.string().trim().max(500, 'That search is too long.').optional(),
  c: z.enum(COLLECTIONS).optional(),
  project: id.optional(),
  folder: id.optional(),
  /* one tag ID, or several separated by commas (items with any of them) */
  tag: z
    .string()
    .max(2_000)
    .optional()
    .transform((v) =>
      v
        ? [
            ...new Set(
              v
                .split(',')
                .map((x) => x.trim())
                .filter(Boolean),
            ),
          ]
        : undefined,
    )
    .refine((v) => !v || (v.length <= 20 && v.every((x) => x.length <= 80)), 'Pick at most 20 tags.'),
  status: z.enum(READING_STATUSES).optional(),
  from: year,
  to: year,
  oa: flag,
  retracted: flag,
  pdf: flag,
  matched: flag,
  wip: flag,
  sort: z.enum(LIST_SORTS).optional().default('added_desc'),
  page: z.coerce.number().int().min(1).max(10_000).optional().default(1),
  perPage: z.coerce.number().int().min(1).max(100).optional().default(25),
  ids: z
    .string()
    .max(50_000)
    .optional()
    .transform((v) => (v ? [...new Set(v.split(',').map((x) => x.trim()).filter(Boolean))] : undefined))
    .refine((v) => !v || v.length <= 500, 'Export at most 500 selected papers at a time.'),
});

export type ListRequest = ListQuery;

export function parseListRequest(params: URLSearchParams): ListRequest {
  const raw: Record<string, string> = {};
  for (const [k, v] of params) if (v !== '') raw[k] = v;
  const r = schema.safeParse(raw);
  if (!r.success) throw new ShelfError('bad_request', r.error.issues[0]?.message || 'Check the filters.');
  const v = r.data;
  return {
    q: v.q || undefined,
    ids: v.ids,
    collection: v.c,
    project: v.project,
    folder: v.folder,
    tags: v.tag,
    status: v.status,
    yearFrom: v.from,
    yearTo: v.to,
    openAccess: v.oa,
    retracted: v.retracted,
    hasPdf: v.pdf,
    matched: v.matched,
    inProgress: v.wip,
    sort: v.sort,
    page: v.page,
    perPage: v.perPage,
  };
}
