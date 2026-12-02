/* One address for the whole site. The canonical host comes from BETTER_AUTH_URL
   (e.g. citexiv.com); visitors on its www / non-www twin, or on an old domain
   listed in REDIRECT_HOSTS (e.g. citezeno.com), are sent there with a 308.
   No imports: middleware runs on the edge. */

/* the canonical host, or null on localhost / when unset */
export function canonicalHost(authUrl: string | undefined): string | null {
  try {
    const h = new URL(authUrl || '').host;
    return h && !/^(localhost|127\.0\.0\.1)(:|$)/.test(h) ? h : null;
  } catch {
    return null;
  }
}

export const twin = (h: string) => (h.startsWith('www.') ? h.slice(4) : `www.${h}`);

/* "citezeno.com, www.citezeno.com" → ['citezeno.com', 'www.citezeno.com'] */
export const parseHosts = (raw: string | undefined) =>
  (raw || '')
    .split(/[\s,]+/)
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);

/* Search engine ownership files (Google's google*.html, Bing's BingSiteAuth.xml)
   stay reachable on every host, so the old and new Search Console properties
   both stay verified during a domain move. */
const verificationFile = (path: string) => /^\/google[\w-]+\.html$/.test(path) || path === '/BingSiteAuth.xml';

/* The host this request should be redirected to, or null to serve it here. */
export function redirectHost(o: { host: string; path: string; canon: string | null; old: string[] }): string | null {
  const host = o.host.toLowerCase();
  if (!o.canon || host === o.canon || verificationFile(o.path)) return null;
  // an old domain: everything moves, API included (there are no users to keep on it)
  if (o.old.includes(host)) return o.canon;
  // the www twin: pages move; API calls stay so webhooks set up on either host keep working
  if (host === twin(o.canon) && !o.path.startsWith('/api/')) return o.canon;
  return null;
}
