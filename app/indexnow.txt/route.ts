import { validKey } from '@/lib/indexnow';

/* The IndexNow key file (see lib/indexnow.ts). Built at deploy time from INDEXNOW_KEY. */
export const dynamic = 'force-static';

export function GET() {
  const key = process.env.INDEXNOW_KEY?.trim();
  if (!validKey(key)) return new Response('Not found', { status: 404 });
  return new Response(key, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
