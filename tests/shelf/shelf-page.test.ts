import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { parseListRequest } from '@/lib/shelf/api/list-request';
import { statusCounts } from '@/lib/shelf/store/counts';
import { addItem, listItems, setStatus } from '@/lib/shelf/store/items';
import { addTags, addToProject } from '@/lib/shelf/store/links';
import { buildListQuery, type ListQuery } from '@/lib/shelf/store/list-query';
import { putShared } from '@/lib/shelf/store/papers';
import { createProject, listProjects } from '@/lib/shelf/store/projects';
import { createTag } from '@/lib/shelf/store/tags';
import { paper } from './fixtures';
import { openTestDb, TEST_DB_URL, type TestDb } from './testdb';

/* What the shelf page's scope bar needs from the server: several tags at
   once, counts by reading status, and when each project last changed. */

const Q = (over: Partial<ListQuery> = {}): ListQuery => ({ sort: 'added_desc', page: 1, perPage: 25, ...over });
const parse = (qs: string) => parseListRequest(new URLSearchParams(qs));

describe('tag filter', () => {
  it('takes one tag or several separated by commas', () => {
    expect(parse('tag=t1').tags).toEqual(['t1']);
    expect(parse('tag=t1,t2,%20t3,t1,').tags).toEqual(['t1', 't2', 't3']);
    expect(parse('').tags).toBeUndefined();
  });

  it('rejects more than 20 tags', () => {
    const many = Array.from({ length: 21 }, (_, i) => `t${i}`).join(',');
    expect(() => parse(`tag=${many}`)).toThrow(/20 tags/);
  });

  it('matches papers with any of the tags, passed as one parameter', () => {
    const b = buildListQuery('u1', Q({ tags: ['t1', 't2'] }));
    expect(b.where).toContain(`t."tagId" = any($2)`);
    expect(b.values).toEqual(['u1', ['t1', 't2']]);
  });
});

describe.skipIf(!TEST_DB_URL)('shelf page data (Postgres)', () => {
  let db: TestDb;
  let alice: string;
  let bob: string;

  beforeAll(async () => {
    db = await openTestDb();
    alice = await db.addUser();
    bob = await db.addUser();
    for (const id of ['openalex:W1', 'openalex:W2', 'openalex:W3']) await putShared(db.pool, paper(id));
  });
  afterAll(async () => db?.close());

  it('lists papers with any of the picked tags', async () => {
    const [a, b, c] = await Promise.all(['openalex:W1', 'openalex:W2', 'openalex:W3'].map(async (id) => (await addItem(db.pool, alice, id, 'search')).item));
    const methods = await createTag(db.pool, alice, 'methods');
    const important = await createTag(db.pool, alice, 'important');
    await addTags(db.pool, alice, [a.id], [methods.id]);
    await addTags(db.pool, alice, [b.id], [important.id]);
    const page = await listItems(db.pool, alice, Q({ tags: [methods.id, important.id] }));
    expect(page.items.map((i) => i.id).sort()).toEqual([a.id, b.id].sort());
    expect((await listItems(db.pool, alice, Q({ tags: [methods.id] }))).total).toBe(1);
    expect(c.id).toBeTruthy();
  });

  it('counts the view’s papers by reading status, ignoring its own status filter', async () => {
    const page = await listItems(db.pool, alice, Q());
    await setStatus(db.pool, alice, [page.items[0].id], 'reading');
    await setStatus(db.pool, alice, [page.items[1].id], 'done');
    expect(await statusCounts(db.pool, alice, Q({ status: 'done' }))).toEqual({ to_read: 1, reading: 1, done: 1 });
    expect(await statusCounts(db.pool, bob, Q())).toEqual({ to_read: 0, reading: 0, done: 0 });
    expect(await statusCounts(db.pool, alice, Q({ collection: 'uploads' }))).toEqual({ to_read: 0, reading: 0, done: 0 });
  });

  it('a project changes when a paper joins it', async () => {
    const p = await createProject(db.pool, alice, 'Thesis');
    expect(p.updatedAt).toBe(p.createdAt);
    const [item] = (await listItems(db.pool, alice, Q())).items;
    await db.pool.query(`update shelf_project set "createdAt" = now() - interval '3 days' where id = $1`, [p.id]);
    await addToProject(db.pool, alice, [item.id], p.id);
    const listed = (await listProjects(db.pool, alice)).find((x) => x.id === p.id)!;
    expect(listed.count).toBe(1);
    expect(Date.parse(listed.updatedAt) - Date.parse(listed.createdAt)).toBeGreaterThan(2 * 86_400_000);
  });

  it('older memberships fall back to when the paper was added', async () => {
    const p = await createProject(db.pool, alice, 'Old project');
    const [item] = (await listItems(db.pool, alice, Q())).items;
    await addToProject(db.pool, alice, [item.id], p.id);
    await db.pool.query(`update shelf_item_project set "addedAt" = null where "projectId" = $1`, [p.id]);
    await db.pool.query(`update shelf_project set "createdAt" = now() - interval '9 days' where id = $1`, [p.id]);
    const listed = (await listProjects(db.pool, alice)).find((x) => x.id === p.id)!;
    expect(Date.parse(listed.updatedAt)).toBe(Date.parse(item.addedAt));
  });
});
