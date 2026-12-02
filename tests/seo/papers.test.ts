import { randomUUID } from 'node:crypto';
import { Pool } from 'pg';
import { describe, expect, it } from 'vitest';
import robots from '@/app/robots';
import { renderList } from '@/lib/cite/list';
import { indexableCount, indexablePage, publicPaper, relatedPublic } from '@/lib/papers/local/public';
import { pgPaperCopy } from '@/lib/papers/local/pg';
import { PAPERS_LOCAL_SQL } from '@/lib/papers/local/schema';
import { indexable, mergeSource, openAbstract, paperLd, paperPath, paperToSource } from '@/lib/papers/public-page';
import { sitemapIndexXml, urlsetXml } from '@/lib/papers/sitemap-xml';
import { ORDER } from '@/lib/styles';
import { paper } from '../shelf/fixtures';

/* Public paper pages: which papers are offered to search engines, what the
   page may show, and the sitemaps that list them. */

const open = { license: 'cc-by', abstract: 'Cities are warmer than the countryside.' };

describe('the quality gate', () => {
  it('indexes well-cited papers with an open abstract', () => {
    expect(indexable(paper('W1', { ...open, citedByCount: 10 }))).toBe(true);
    expect(indexable(paper('W1', { ...open, citedByCount: 9 }))).toBe(false);
  });
  it('needs 100 citations when there is no abstract it may show', () => {
    expect(indexable(paper('W1', { license: null, citedByCount: 99 }))).toBe(false);
    expect(indexable(paper('W1', { license: 'publisher-specific', citedByCount: 100 }))).toBe(true);
  });
  it('never indexes a retracted paper', () => {
    expect(indexable(paper('W1', { ...open, citedByCount: 5000, isRetracted: true }))).toBe(false);
  });
  it('shows an abstract only under an open licence', () => {
    expect(openAbstract(paper('W1', open))).toBe(open.abstract);
    expect(openAbstract(paper('W1', { license: 'public-domain' }))).toBe('An abstract.');
    expect(openAbstract(paper('W1', { license: 'other-oa' }))).toBeNull();
    expect(openAbstract(paper('W1', { license: undefined }))).toBeNull();
  });
});

describe('the page', () => {
  it('has a stable address for each paper', () => {
    expect(paperPath('openalex:W2741809807')).toBe('/papers/openalex/W2741809807');
    expect(paperPath('arxiv:1706.03762')).toBe('/papers/arxiv/1706.03762');
    expect(paperPath('nonsense')).toBeNull();
  });

  it('cites the paper in every style', () => {
    const s = paperToSource(paper('W1', { title: 'The energetic basis of the urban heat island', authors: [{ name: 'T. R. Oke', orcid: null }], year: 1982 }));
    for (const id of ORDER) {
      const e = renderList(id, [s]).entries[0];
      expect(e.text, id).toMatch(/energetic basis/i);
      expect(e.text, id).toMatch(/Oke/);
    }
    expect(renderList('apa', [s]).entries[0].text).toBe('Oke, T. R. (1982). The energetic basis of the urban heat island. Journal of Tests. https://doi.org/10.1000/w1');
  });

  it('fills in the Crossref details without letting empty fields wipe ours', () => {
    const base = paperToSource(paper('W1'));
    const merged = mergeSource(base, { provider: 'Crossref', type: 'article', title: 'Paper W1', authors: [], year: null, volume: '108', issue: '455', pages: '1–24', container: '' });
    expect(merged).toMatchObject({ id: 'openalex:W1', provider: 'openalex', volume: '108', issue: '455', pages: '1–24', container: 'Journal of Tests', year: 2020 });
    expect(merged.authors).toHaveLength(1);
  });

  it('describes the paper as a ScholarlyArticle', () => {
    const p = paper('W1', open);
    const ld = paperLd(p, paperToSource(p), 'https://citexiv.com/papers/openalex/W1');
    expect(ld).toMatchObject({ '@type': 'ScholarlyArticle', name: 'Paper W1', sameAs: 'https://doi.org/10.1000/w1', abstract: open.abstract, isPartOf: { name: 'Journal of Tests' } });
    expect(paperLd(paper('W1'), paperToSource(paper('W1')), 'x')).not.toHaveProperty('abstract');
  });
});

describe('the sitemaps', () => {
  it('writes valid, escaped XML', () => {
    expect(urlsetXml([{ url: 'https://citexiv.com/papers/x/a&b', lastmod: new Date('2026-11-30T10:00:00Z') }])).toContain('<url><loc>https://citexiv.com/papers/x/a&amp;b</loc><lastmod>2026-11-30</lastmod></url>');
    expect(sitemapIndexXml(['https://citexiv.com/papers/sitemap/0.xml'])).toContain('<sitemap><loc>https://citexiv.com/papers/sitemap/0.xml</loc></sitemap>');
  });
  it('are listed in robots.txt', () => {
    expect(robots().sitemap).toEqual(expect.arrayContaining([expect.stringMatching(/\/papers\/sitemap\.xml$/)]));
  });
});

const TEST_DB_URL = process.env.TEST_DATABASE_URL?.trim() || '';

describe.skipIf(!TEST_DB_URL)('postgres', () => {
  it('reads pages and the sitemap with the same gate as the code', async () => {
    const schema = `papers_public_test_${randomUUID().replace(/-/g, '').slice(0, 12)}`;
    const admin = new Pool({ connectionString: TEST_DB_URL, max: 1 });
    await admin.query(`create schema ${schema}`);
    await admin.end();
    const pool = new Pool({ connectionString: TEST_DB_URL, max: 2, options: `-c search_path=${schema}` });
    try {
      await pool.query(PAPERS_LOCAL_SQL);
      const papers = [
        paper('W1', { ...open, citedByCount: 50, subject: 'Medicine' }), // open abstract: in
        paper('W2', { license: null, citedByCount: 500, subject: 'Medicine' }), // well cited: in
        paper('W3', { license: null, citedByCount: 50, subject: 'Medicine' }), // neither: out
        paper('W4', { ...open, citedByCount: 900, isRetracted: true, subject: 'Medicine' }), // retracted: out
        paper('W5', { ...open, citedByCount: 3, subject: 'Medicine' }), // too few: out
        paper('W6', { ...open, citedByCount: 70, subject: 'Physics' }), // in, other subject
      ];
      await pgPaperCopy(pool).save(papers, { detail: true, origin: 'live' });
      const expected = papers.filter(indexable).map((p) => p.id).sort();
      expect(expected).toEqual(['openalex:W1', 'openalex:W2', 'openalex:W6']);
      expect(await indexableCount(pool)).toBe(3);
      expect((await indexablePage(pool, 0, 10)).map((r) => r.id).sort()).toEqual(expected);
      expect((await indexablePage(pool, 2, 10)).length).toBe(1);
      expect((await publicPaper(pool, 'openalex:W3'))?.title).toBe('Paper W3');
      expect(await publicPaper(pool, 'openalex:W404')).toBeNull();
      const rel = await relatedPublic(pool, papers[0]);
      expect(rel.map((p) => p.id)).toEqual(['openalex:W2']);
    } finally {
      await pool.query(`drop schema ${schema} cascade`);
      await pool.end();
    }
  }, 60_000);
});
