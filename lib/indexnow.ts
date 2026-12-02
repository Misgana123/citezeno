/* IndexNow (https://www.indexnow.org): tells Bing, Yandex, Seznam and others
   which pages changed, so they're re-crawled within hours instead of weeks.
   The key is public by design: it's served at /indexnow.txt to prove the site
   owns the submissions. Pure helpers: the app never calls IndexNow itself;
   scripts/indexnow.ts does the sending after a deploy. */

/* the protocol's limit per request */
export const INDEXNOW_BATCH = 10_000;

/* 8–128 letters, digits or dashes */
export const validKey = (key: string | undefined): key is string => !!key && /^[a-zA-Z0-9-]{8,128}$/.test(key);

export type SitemapEntry = { loc: string; lastmod?: Date };

/* the <url> entries of a sitemap.xml (a plain urlset, as app/sitemap.ts writes) */
export function parseSitemap(xml: string): SitemapEntry[] {
  const out: SitemapEntry[] = [];
  for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = /<loc>\s*([^<\s]+)\s*<\/loc>/.exec(m[1])?.[1];
    if (!loc) continue;
    const raw = /<lastmod>\s*([^<\s]+)\s*<\/lastmod>/.exec(m[1])?.[1];
    const d = raw ? new Date(raw) : undefined;
    out.push({ loc: loc.replace(/&amp;/g, '&'), lastmod: d && !Number.isNaN(d.getTime()) ? d : undefined });
  }
  return out;
}

/* pages changed since a date; entries without a date count as changed */
export const changedSince = (entries: SitemapEntry[], since: Date) => entries.filter((e) => !e.lastmod || e.lastmod >= since).map((e) => e.loc);

/* the request bodies for a list of URLs on one host, in batches */
export function submissions(o: { siteURL: string; key: string; urls: string[] }) {
  const host = new URL(o.siteURL).host;
  const urls = o.urls.filter((u) => {
    try {
      return new URL(u).host === host;
    } catch {
      return false;
    }
  });
  const out: { host: string; key: string; keyLocation: string; urlList: string[] }[] = [];
  for (let i = 0; i < urls.length; i += INDEXNOW_BATCH) out.push({ host, key: o.key, keyLocation: `${o.siteURL}/indexnow.txt`, urlList: urls.slice(i, i + INDEXNOW_BATCH) });
  return out;
}
