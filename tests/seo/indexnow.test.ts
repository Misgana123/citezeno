import { describe, expect, it } from 'vitest';
import { INDEXNOW_BATCH, changedSince, parseSitemap, submissions, validKey } from '@/lib/indexnow';

const XML = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url>
<loc>https://citexiv.com</loc>
<lastmod>2026-11-28T14:35:07.862Z</lastmod>
<changefreq>weekly</changefreq>
</url>
<url><loc>https://citexiv.com/styles/apa?a=1&amp;b=2</loc><lastmod>2026-10-01</lastmod></url>
<url><loc>https://citexiv.com/terms</loc></url>
<url><lastmod>2026-10-01</lastmod></url>
</urlset>`;

describe('IndexNow', () => {
  it('checks the key format', () => {
    expect(validKey('0123456789abcdef')).toBe(true);
    expect(validKey('short')).toBe(false);
    expect(validKey('has spaces in it!')).toBe(false);
    expect(validKey(undefined)).toBe(false);
  });

  it('reads locations and dates from a sitemap', () => {
    const e = parseSitemap(XML);
    expect(e.map((x) => x.loc)).toEqual(['https://citexiv.com', 'https://citexiv.com/styles/apa?a=1&b=2', 'https://citexiv.com/terms']);
    expect(e[0].lastmod?.toISOString()).toBe('2026-11-28T14:35:07.862Z');
    expect(e[2].lastmod).toBeUndefined();
  });

  it('picks pages changed since a date, and undated ones', () => {
    expect(changedSince(parseSitemap(XML), new Date('2026-11-01'))).toEqual(['https://citexiv.com', 'https://citexiv.com/terms']);
  });

  it('builds batches for the site host only', () => {
    const urls = [...Array.from({ length: INDEXNOW_BATCH + 5 }, (_, i) => `https://citexiv.com/p/${i}`), 'https://elsewhere.org/x', 'nonsense'];
    const s = submissions({ siteURL: 'https://citexiv.com', key: 'k'.repeat(16), urls });
    expect(s).toHaveLength(2);
    expect(s[0]).toMatchObject({ host: 'citexiv.com', key: 'k'.repeat(16), keyLocation: 'https://citexiv.com/indexnow.txt' });
    expect(s[0].urlList).toHaveLength(INDEXNOW_BATCH);
    expect(s[1].urlList).toHaveLength(5);
  });
});
