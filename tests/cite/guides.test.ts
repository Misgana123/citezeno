import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { sourceGuideDescription, styleDescription } from '@/lib/seo';
import { SOURCE_GUIDES } from '@/lib/source-guides';
import { STYLE_GUIDES } from '@/lib/style-guides';
import { ORDER, specimen } from '@/lib/styles';

describe('source-type pages', () => {
  it('format every example cleanly in every style', () => {
    for (const sg of SOURCE_GUIDES)
      for (const ex of sg.examples)
        for (const id of ORDER) {
          const s = specimen(id, ex.source);
          expect(s.entry, `${id} ${ex.source.id}`).not.toMatch(/undefined|NaN|null|\[object/);
        }
  });
  it('are all in the sitemap, with the tools', () => {
    const urls = sitemap().map((e) => e.url);
    for (const id of Object.keys(STYLE_GUIDES)) for (const sg of SOURCE_GUIDES) expect(urls.some((u) => u.endsWith(`/styles/${id}/${sg.slug}`)), `${id}/${sg.slug}`).toBe(true);
    for (const t of ['/tools', '/tools/citation-checker', '/tools/doi-to-citation', '/tools/bibtex-converter', '/tools/ris-converter']) expect(urls.some((u) => u.endsWith(t)), t).toBe(true);
  });
  it('keep their descriptions short', () => {
    for (const g of Object.values(STYLE_GUIDES)) {
      expect(styleDescription(g.label).length, g.label).toBeLessThanOrEqual(160);
      for (const sg of SOURCE_GUIDES) expect(sourceGuideDescription(g.label, sg.noun, sg.article).length, `${g.label} ${sg.noun}`).toBeLessThanOrEqual(160);
    }
    const tools = readdirSync('app/tools').filter((d) => statSync(join('app/tools', d)).isDirectory());
    for (const d of tools) {
      const m = /DESCRIPTION = '([^']+)'/.exec(readFileSync(join('app/tools', d, 'page.tsx'), 'utf8'));
      expect(m?.[1].length ?? 0, d).toBeLessThanOrEqual(160);
    }
  });
});
