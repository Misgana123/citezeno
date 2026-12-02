import type { MetadataRoute } from 'next';
import { siteURL } from '@/lib/site';
import { DOC_ARTICLES } from '@/lib/docs';
import { FEATURES } from '@/lib/features';
import { COMPARISONS } from '@/lib/compare';
import { GUIDES } from '@/lib/guides';
import { PAGE_UPDATED } from '@/lib/seo';
import { SOURCE_GUIDES } from '@/lib/source-guides';
import { STYLE_GUIDES, STYLE_GUIDES_UPDATED } from '@/lib/style-guides';

/* Public, indexable pages only. Private pages (studio, account, library, history,
   admin, shared traces) are left out and blocked in robots.txt. Each page carries
   the date its content last changed, never the build time: search engines only
   use lastmod when it's accurate. */
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, updated: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']) => ({
    url: `${siteURL}${path}`,
    lastModified: updated,
    changeFrequency,
    priority,
  });
  const docsUpdated = DOC_ARTICLES.reduce((max, d) => (d.updated > max ? d.updated : max), PAGE_UPDATED.docs);
  return [
    page('', PAGE_UPDATED.home, 1, 'weekly'),
    ...FEATURES.map((f) => page(`/${f.slug}`, PAGE_UPDATED.features, 0.9, 'monthly')),
    page('/styles', PAGE_UPDATED.styles, 0.9, 'monthly'),
    ...Object.keys(STYLE_GUIDES).map((id) => page(`/styles/${id}`, STYLE_GUIDES_UPDATED, 0.8, 'monthly')),
    ...Object.keys(STYLE_GUIDES).map((id) => page(`/styles/${id}/cheat-sheet.pdf`, STYLE_GUIDES_UPDATED, 0.6, 'yearly')),
    ...Object.keys(STYLE_GUIDES).flatMap((id) => SOURCE_GUIDES.map((sg) => page(`/styles/${id}/${sg.slug}`, STYLE_GUIDES_UPDATED, 0.7, 'monthly'))),
    page('/tools', PAGE_UPDATED.tools, 0.8, 'monthly'),
    ...['citation-checker', 'doi-to-citation', 'bibtex-converter', 'ris-converter'].map((t) => page(`/tools/${t}`, PAGE_UPDATED.tools, 0.8, 'monthly')),
    page('/pricing', PAGE_UPDATED.pricing, 0.7, 'monthly'),
    page('/docs', docsUpdated, 0.6, 'monthly'),
    ...DOC_ARTICLES.map((d) => page(`/docs/${d.slug}`, d.updated, 0.5, 'monthly')),
    page('/sign-up', PAGE_UPDATED.signUp, 0.6, 'yearly'),
    page('/guides', GUIDES.reduce((m, g) => (g.updated > m ? g.updated : m), PAGE_UPDATED.guides), 0.7, 'weekly'),
    ...GUIDES.map((g) => page(`/guides/${g.slug}`, g.updated, 0.7, 'monthly')),
    page('/compare', PAGE_UPDATED.guides, 0.6, 'monthly'),
    ...COMPARISONS.map((x) => page(`/compare/${x.slug}`, PAGE_UPDATED.guides, 0.6, 'monthly')),
    page('/about', PAGE_UPDATED.about, 0.5, 'yearly'),
    page('/contact', PAGE_UPDATED.contact, 0.4, 'yearly'),
    page('/privacy', PAGE_UPDATED.privacy, 0.2, 'yearly'),
    page('/terms', PAGE_UPDATED.terms, 0.2, 'yearly'),
  ];
}
