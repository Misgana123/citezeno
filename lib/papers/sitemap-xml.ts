/* XML for the paper sitemaps (/papers/sitemap.xml and its chunks). */
const xmlEsc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export const sitemapIndexXml = (urls: string[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<sitemap><loc>${xmlEsc(u)}</loc></sitemap>`).join('\n')}\n</sitemapindex>\n`;

export const urlsetXml = (items: { url: string; lastmod?: Date | string }[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items
    .map((i) => `<url><loc>${xmlEsc(i.url)}</loc>${i.lastmod ? `<lastmod>${new Date(i.lastmod).toISOString().slice(0, 10)}</lastmod>` : ''}</url>`)
    .join('\n')}\n</urlset>\n`;

export const XML_HEADERS = { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=3600' };
