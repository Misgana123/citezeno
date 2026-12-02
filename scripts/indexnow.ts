/* Tells IndexNow search engines (Bing and others) which pages changed.
     npm run seo:indexnow            pages changed in the last 7 days
     npm run seo:indexnow -- --days 2
     npm run seo:indexnow -- --all   every page in the sitemap
   Needs INDEXNOW_KEY (and the live site serving it at /indexnow.txt) and
   BETTER_AUTH_URL set to the live address. Without a key it does nothing. */
import { changedSince, parseSitemap, submissions, validKey } from '../lib/indexnow';
import { siteURL } from '../lib/site';

/* the shared IndexNow endpoint: it passes each submission on to every participating engine */
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

async function main() {
  const key = process.env.INDEXNOW_KEY?.trim();
  if (!validKey(key)) return console.log('INDEXNOW_KEY is not set (8–128 letters, digits or dashes); nothing sent.');
  if (siteURL.startsWith('http://localhost')) return console.log('BETTER_AUTH_URL points at localhost; nothing sent.');
  const args = process.argv.slice(2);
  const all = args.includes('--all');
  const at = args.indexOf('--days');
  const days = (at >= 0 && Number(args[at + 1])) || 7;

  const res = await fetch(`${siteURL}/sitemap.xml`);
  if (!res.ok) throw new Error(`Could not read ${siteURL}/sitemap.xml (${res.status})`);
  const entries = parseSitemap(await res.text());
  const urls = all ? entries.map((e) => e.loc) : changedSince(entries, new Date(Date.now() - days * 86_400_000));
  if (!urls.length) return console.log(`No pages changed in the last ${days} days.`);

  for (const body of submissions({ siteURL, key, urls })) {
    const r = await fetch(INDEXNOW_ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) });
    // 200 and 202 both mean accepted; 403 means the key file isn't live yet
    console.log(`IndexNow: ${body.urlList.length} URL(s) → ${r.status} ${r.statusText}`);
    if (!r.ok) process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
