import { json } from '@/lib/http';
import { saveBody } from '@/lib/shelf/api/bodies';
import { savedResponse } from '@/lib/shelf/api/saved-response';
import { parseListRequest } from '@/lib/shelf/api/list-request';
import { shelfRoute } from '@/lib/shelf/route';
import { saveManualPaper } from '@/lib/shelf/service/save-manual';
import { saveFoundPaper } from '@/lib/shelf/service/save-found';
import { listItems } from '@/lib/shelf/store/items';
import { statusCounts } from '@/lib/shelf/store/counts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/* The user's shelf: filters, sorting and pages from the query string. The
   first page also counts the view's papers by reading status. */
export const GET = shelfRoute(async ({ req, db, userId }) => {
  const query = parseListRequest(new URL(req.url).searchParams);
  const [page, counts] = await Promise.all([listItems(db, userId, query), query.page === 1 && !query.ids ? statusCounts(db, userId, query) : null]);
  return json(counts ? { ...page, statusCounts: counts } : page);
});

/* Save a paper: from Find Papers, after a DOI / link / title lookup, or typed
   in by hand. Already saved → 409 with the existing item's ID. */
export const POST = shelfRoute(async (ctx) => {
  const body = await ctx.body(saveBody);
  if (body.via === 'manual') {
    const item = await saveManualPaper(ctx.db, ctx.userId, body.details, body.projectId, 'manual', ctx.config.maxItems);
    return json(await savedResponse(ctx.db, ctx.userId, item), 201);
  }
  const { item, pending } = await saveFoundPaper({ db: ctx.db, sources: ctx.sources(), maxItems: ctx.config.maxItems }, ctx.userId, body);
  return json(await savedResponse(ctx.db, ctx.userId, item, pending), 201);
});
