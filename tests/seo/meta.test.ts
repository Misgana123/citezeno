import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { DOC_ARTICLES } from '@/lib/docs';
import * as seo from '@/lib/seo';
import { STYLE_GUIDES } from '@/lib/style-guides';

/* Google shows about 155 characters of a description; a little over is cut, not penalised */
const MAX = 160;

function pages(dir: string, out: string[] = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) {
      if (f !== 'api' && f !== 'app') pages(p, out);
    } else if (f === 'page.tsx') out.push(p);
  }
  return out;
}

describe('search metadata', () => {
  it('keeps descriptions short enough to show in full', () => {
    expect(seo.SITE.description.length).toBeLessThanOrEqual(155);
    for (const g of Object.values(STYLE_GUIDES)) expect(seo.styleDescription(g.label).length, g.label).toBeLessThanOrEqual(MAX);
    for (const d of DOC_ARTICLES) expect(d.summary.length, d.slug).toBeLessThanOrEqual(MAX);
    // literal descriptions on the public pages
    const long = pages('app').flatMap((p) => [...readFileSync(p, 'utf8').matchAll(/description:\s*'([^']+)'/g)].map((m) => m[1]).filter((s) => s.length > MAX).map((s) => `${p}: ${s.length}`));
    expect(long).toEqual([]);
  });

  it('says free only where the tool is free', () => {
    // the style pages carry the free generator; the account itself needs a plan to do anything
    for (const g of Object.values(STYLE_GUIDES)) expect(seo.styleDescription(g.label)).toMatch(/^Free /);
    expect(readFileSync('app/(auth)/sign-up/page.tsx', 'utf8')).not.toMatch(/\bfree\b/i);
  });

  it('does not repeat the brand in titles that already name it', () => {
    expect(seo.pageMeta({ title: 'Welcome to Citexiv · Docs', path: '/docs/welcome' }).title).toEqual({ absolute: 'Welcome to Citexiv · Docs' });
    expect(seo.pageMeta({ title: 'Pricing', path: '/pricing' }).title).toBe('Pricing');
  });

  it('describes the organisation with a raster logo', () => {
    const org = seo.organizationLd() as { logo: { url: string }; sameAs?: string[] };
    expect(org.logo.url).toMatch(/\/brand\/citexiv-mark-512\.png$/);
    expect(org.sameAs).toBeUndefined();
    expect('howToLd' in seo).toBe(false);
  });

  it('marks docs guides up as articles', () => {
    const a = seo.articleLd({ title: 'Plans', description: 'x', path: '/docs/plans', updated: '2026-12-01', section: 'Account' });
    expect(a).toMatchObject({ '@type': 'TechArticle', headline: 'Plans', dateModified: '2026-12-01', articleSection: 'Account' });
    expect(a.url).toMatch(/\/docs\/plans$/);
  });

  it('dates sitemap entries by content, not by build time', () => {
    const a = sitemap();
    expect(sitemap()).toEqual(a);
    const today = new Date().toISOString().slice(0, 10);
    for (const e of a) {
      expect(String(e.lastModified), e.url).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(String(e.lastModified) <= today, e.url).toBe(true);
    }
    const doc = a.find((e) => e.url.endsWith(`/docs/${DOC_ARTICLES[0].slug}`));
    expect(doc?.lastModified).toBe(DOC_ARTICLES[0].updated);
  });
});
