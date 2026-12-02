import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { FEATURES } from '@/lib/features';

describe('feature pages', () => {
  it('have complete, short-enough content', () => {
    expect(FEATURES.map((f) => f.slug)).toEqual(['research-assistant', 'deep-research', 'chat-with-pdf', 'literature-review', 'paper-search']);
    for (const f of FEATURES) {
      expect(f.description.length, f.slug).toBeLessThanOrEqual(160);
      expect(f.title.length, f.slug).toBeLessThanOrEqual(60);
      expect(f.how.steps, f.slug).toHaveLength(3);
      expect(f.can.items, f.slug).toHaveLength(6);
      expect(f.faq.length, f.slug).toBeGreaterThanOrEqual(4);
      expect(f.facts.length, f.slug).toBe(4);
    }
  });

  it('each have a route and a place in the sitemap, with About', () => {
    const urls = sitemap().map((e) => e.url);
    for (const f of FEATURES) {
      expect(readFileSync(`app/${f.slug}/page.tsx`, 'utf8')).toContain(`slug="${f.slug}"`);
      expect(urls.some((u) => u.endsWith(`/${f.slug}`)), f.slug).toBe(true);
    }
    expect(urls.some((u) => u.endsWith('/about'))).toBe(true);
  });

  it('are what the footer and nav link to, instead of the signed-in app', () => {
    const nav = readFileSync('components/Nav.tsx', 'utf8');
    const product = /\['Product', \[(.*)\]\],/.exec(nav)?.[1] || '';
    expect(product).not.toContain("'/app/");
    for (const f of FEATURES) expect(product).toContain(`'/${f.slug}'`);
    expect(nav).toContain("{ href: '/deep-research', label: 'Deep research' }");
  });

  it('About has no team section', () => {
    expect(readFileSync('app/about/page.tsx', 'utf8')).not.toMatch(/who we are/i);
  });
});
