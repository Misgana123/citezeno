import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { COMPARISONS } from '@/lib/compare';
import { GUIDES } from '@/lib/guides';
import { llmsText } from '@/lib/llms';

describe('guides and comparisons', () => {
  it('have short descriptions and full content', () => {
    for (const g of GUIDES) {
      expect(g.summary.length, g.slug).toBeLessThanOrEqual(160);
      expect(g.takeaways.length, g.slug).toBeGreaterThanOrEqual(3);
      expect(g.blocks.filter((b) => b.type === 'h2').length, g.slug).toBeGreaterThanOrEqual(3);
      expect(g.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    for (const x of COMPARISONS) expect(x.description.length, x.slug).toBeLessThanOrEqual(160);
  });

  it('keep comparisons about Citexiv: one neutral line about the other tool', () => {
    for (const x of COMPARISONS) {
      expect(x.about.startsWith(`${x.other} is `), x.slug).toBe(true);
      expect(x.rows.every(([what]) => !what.includes(x.other)), x.slug).toBe(true);
    }
  });

  it('are in the sitemap and llms.txt', () => {
    const urls = sitemap().map((e) => e.url);
    const t = llmsText();
    for (const p of [...GUIDES.map((g) => `/guides/${g.slug}`), ...COMPARISONS.map((x) => `/compare/${x.slug}`), '/guides', '/compare']) {
      expect(urls.some((u) => u.endsWith(p)), p).toBe(true);
      if (p !== '/guides' && p !== '/compare') expect(t).toContain(`${p})`);
    }
  });
});
