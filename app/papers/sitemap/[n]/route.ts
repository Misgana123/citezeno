import { pool } from '@/lib/db';
import { localCopyConfig } from '@/lib/papers/local/config';
import { indexablePage } from '@/lib/papers/local/public';
import { PER_SITEMAP, paperPath } from '@/lib/papers/public-page';
import { XML_HEADERS, urlsetXml } from '@/lib/papers/sitemap-xml';
import { siteURL } from '@/lib/site';

/* One chunk of paper pages (/papers/sitemap/0.xml), at most 50,000 URLs. */
export const revalidate = 86400;

export async function GET(_req: Request, { params }: { params: Promise<{ n: string }> }) {
  const m = /^(\d{1,4})\.xml$/.exec((await params).n);
  if (!m || !localCopyConfig().enabled) return new Response('Not found', { status: 404 });
  const rows = await indexablePage(pool, Number(m[1]) * PER_SITEMAP, PER_SITEMAP).catch(() => null);
  if (!rows) return new Response('Unavailable', { status: 503, headers: { 'Retry-After': '3600' } });
  if (!rows.length && m[1] !== '0') return new Response('Not found', { status: 404 });
  const items = rows.flatMap((r) => {
    const p = paperPath(r.id);
    return p ? [{ url: `${siteURL}${p}`, lastmod: r.fetchedAt }] : [];
  });
  return new Response(urlsetXml(items), { headers: XML_HEADERS });
}
