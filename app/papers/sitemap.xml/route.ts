import { pool } from '@/lib/db';
import { localCopyConfig } from '@/lib/papers/local/config';
import { indexableCount } from '@/lib/papers/local/public';
import { PER_SITEMAP } from '@/lib/papers/public-page';
import { XML_HEADERS, sitemapIndexXml } from '@/lib/papers/sitemap-xml';
import { siteURL } from '@/lib/site';

/* The index of the paper sitemaps: one chunk per 50,000 indexable papers. */
export const revalidate = 86400;

export async function GET() {
  const n = localCopyConfig().enabled ? await indexableCount(pool).catch(() => 0) : 0;
  const chunks = Math.ceil(n / PER_SITEMAP);
  return new Response(sitemapIndexXml(Array.from({ length: chunks }, (_, i) => `${siteURL}/papers/sitemap/${i}.xml`)), { headers: XML_HEADERS });
}
