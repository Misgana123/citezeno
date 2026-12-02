import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/* The public site must not download the app's stylesheets (share designs, app
   shell, Settings): they're most of the CSS and none of it styles a public page.
   Everything that renders app parts imports app/app-styles.ts instead. */
const read = (f: string) => readFileSync(f, 'utf8');
const APP_CSS = ['share.css', 'atelier.css', 'settings.css'];

describe('stylesheet split', () => {
  it('keeps the app stylesheets out of the root layout', () => {
    const root = read('app/layout.tsx');
    for (const f of APP_CSS) expect(root).not.toContain(`./${f}'`);
    // the shared ones stay, in their order: later rules override earlier ones
    expect(root.indexOf("'./globals.css'")).toBeLessThan(root.indexOf("'./studio.css'"));
    expect(root.indexOf("'./studio.css'")).toBeLessThan(root.indexOf("'./site.css'"));
  });

  it('loads them, in their old order, wherever the app renders', () => {
    const styles = read('app/app-styles.ts');
    const at = APP_CSS.map((f) => styles.indexOf(`'./${f}'`));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(read('app/app/layout.tsx')).toContain("import '../app-styles';");
    for (const p of ['app/admin/page.tsx', 'app/billing/success/page.tsx', 'app/s/[token]/page.tsx', 'app/c/[token]/page.tsx']) expect(read(p), p).toContain("import '@/app/app-styles';");
  });
});
