import { describe, expect, it } from 'vitest';
import robots, { AI_CRAWLERS, PRIVATE_PATHS } from '@/app/robots';
import { FEATURES } from '@/lib/features';
import { llmsText } from '@/lib/llms';
import { SOURCE_GUIDES } from '@/lib/source-guides';
import { STYLE_GUIDES } from '@/lib/style-guides';

describe('AI search', () => {
  it('lets AI crawlers in, but not into the app', () => {
    const rules = [robots().rules].flat();
    const ai = rules.find((r) => Array.isArray(r.userAgent) && r.userAgent.includes('GPTBot'))!;
    expect(ai.userAgent).toEqual(AI_CRAWLERS);
    expect(ai.disallow).toEqual(PRIVATE_PATHS);
    expect(rules.find((r) => r.userAgent === '*')?.disallow).toEqual(PRIVATE_PATHS);
    for (const bot of ['OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) expect(AI_CRAWLERS).toContain(bot);
  });

  it('summarises every public page in llms.txt', () => {
    const t = llmsText();
    expect(t.startsWith('# Citexiv\n\n> ')).toBe(true);
    for (const f of FEATURES) expect(t).toContain(`/${f.slug})`);
    for (const id of Object.keys(STYLE_GUIDES)) for (const sg of SOURCE_GUIDES) expect(t).toContain(`/styles/${id}/${sg.slug})`);
    expect(t).toContain('/tools/citation-checker)');
    expect(t).toMatch(/Starter \$7 a month \(700 credits\)/);
    expect(t).not.toMatch(/undefined|NaN|\[object/);
  });
});
