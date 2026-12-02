import type { Metadata } from 'next';
import { siteURL } from './site';

/* Search-engine metadata in one place: titles, descriptions, canonical URLs,
   Open Graph / Twitter cards and schema.org structured data (JSON-LD). */

export const SITE = {
  name: 'Citexiv',
  tagline: 'AI research with real sources',
  /* for search results: Google shows about 155 characters */
  description: 'Citexiv is an AI research assistant that cites real sources: answers linked to papers, deep research reports, chat with PDFs and citations in 12 styles.',
  /* the longer version, for structured data and the app manifest */
  summary:
    'Citexiv is an AI research platform. Ask a question and get an answer where every claim links to a real paper or page, run deep research reports, search 250M+ scholarly works, ask questions of any PDF, keep a shelf of papers and cite them in APA, MLA, Chicago and 9 more styles.',
  keywords: [
    'AI research assistant',
    'AI for academic research',
    'deep research',
    'literature review AI',
    'chat with PDF',
    'research paper search',
    'citation generator',
    'AI citation finder',
    'find sources for essay',
    'reference generator',
    'APA citation generator',
    'MLA citation generator',
    'Chicago citation generator',
    'Harvard referencing generator',
    'IEEE citation generator',
    'fake citations ChatGPT',
    'verify AI citations',
    'bibliography generator',
    'footnote generator',
    'academic sources finder',
  ],
};

export const abs = (path = '/') => `${siteURL}${path === '/' ? '' : path}`;

/* The brand's public profiles (X, LinkedIn, GitHub…), listed as sameAs in the
   Organization data so search engines connect them to the site. */
export const SOCIAL_PROFILES: string[] = [];

/* When each page's content last changed (YYYY-MM-DD), for the sitemap. Change the
   date when you change what a page says; search engines trust lastmod only when it's honest.
   Docs use their own dates (lib/docs.ts), style guides STYLE_GUIDES_UPDATED. */
export const PAGE_UPDATED = {
  home: '2026-12-01',
  pricing: '2026-12-01',
  styles: '2026-12-01',
  docs: '2026-12-01',
  signUp: '2026-12-01',
  contact: '2026-12-01',
  privacy: '2026-12-01',
  terms: '2026-12-01',
  tools: '2026-12-01',
  features: '2026-12-01',
  about: '2026-12-01',
  guides: '2026-12-01',
};

/* The description of a citation style's page (/styles/[id]). */
export const styleDescription = (label: string) =>
  `Free ${label} citation generator: paste a DOI, ISBN or title for the reference and in-text citation. With examples and the key rules.`;

/* The description of a source-type page (/styles/[id]/[type]). */
export const sourceGuideDescription = (label: string, noun: string, a: string) => `How to cite ${a} ${noun} in ${label}: the pattern, real examples, in-text citations and the rules, with a free generator.`;

/* Metadata for one page: canonical URL plus matching Open Graph and Twitter tags. */
export function pageMeta(o: { title?: string; description?: string; path: string; noindex?: boolean; ogType?: 'website' | 'article'; image?: string }): Metadata {
  const description = o.description ?? SITE.description;
  const title = o.title;
  // titles that already name the brand aren't suffixed with it again
  const named = !!title && title.includes(SITE.name);
  const social = title ? (named ? title : `${title} · ${SITE.name}`) : `${SITE.name}: ${SITE.tagline}`;
  // pages that define their own Open Graph tags would otherwise lose the site-wide card;
  // a route's own opengraph-image file still takes precedence over this
  const images = [{ url: o.image ?? '/opengraph-image', width: 1200, height: 630, alt: `${SITE.name}: ${SITE.tagline}` }];
  return {
    ...(title ? { title: named ? { absolute: title } : title } : {}),
    description,
    alternates: { canonical: o.path },
    openGraph: {
      type: o.ogType ?? 'website',
      url: o.path,
      siteName: SITE.name,
      title: social,
      description,
      locale: 'en_US',
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title: social,
      description,
      images: images.map((i) => i.url),
    },
    ...(o.noindex ? { robots: { index: false, follow: false } } : {}),
  };
}

/* ---------- JSON-LD builders ---------- */

export const organizationLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': abs('/#organization'),
  name: SITE.name,
  url: abs('/'),
  logo: { '@type': 'ImageObject', url: abs('/brand/citexiv-mark-512.png'), width: 512, height: 512 },
  ...(SOCIAL_PROFILES.length ? { sameAs: SOCIAL_PROFILES } : {}),
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', url: abs('/contact') },
});

export const websiteLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': abs('/#website'),
  name: SITE.name,
  url: abs('/'),
  description: SITE.summary,
  publisher: { '@id': abs('/#organization') },
  inLanguage: 'en',
});

export const appLd = (o: { lowPrice?: number; highPrice?: number; currency?: string } = {}) => ({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  '@id': abs('/#app'),
  name: SITE.name,
  url: abs('/'),
  description: SITE.summary,
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'Any (web browser)',
  browserRequirements: 'Requires JavaScript',
  featureList: [
    'Research assistant whose answers link every claim to a real source',
    'Deep research reports with numbered sources',
    'Search 250M+ scholarly works and save them to a shelf',
    'Ask questions of any PDF, answered with the page it came from',
    'Finds real sources for a draft in OpenAlex, Crossref, Open Library and Wikipedia',
    '12 citation styles including APA 7, MLA 9, Chicago 17, Harvard, IEEE and Vancouver',
    'In-text citations, footnotes, endnotes and annotated bibliographies',
    'Word (.docx), PDF, BibTeX, RIS and CSL-JSON export',
    'Retracted works are skipped automatically',
  ],
  offers:
    o.highPrice != null
      ? { '@type': 'AggregateOffer', priceCurrency: (o.currency || 'usd').toUpperCase(), lowPrice: o.lowPrice ?? 7, highPrice: o.highPrice, offerCount: 3 }
      : { '@type': 'Offer', price: 7, priceCurrency: 'USD', description: 'Starter plan, 700 credits a month' },
  publisher: { '@id': abs('/#organization') },
});

export const faqLd = (items: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

export const breadcrumbLd = (trail: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
});

/* A docs guide (Article data). The organisation is repeated in full because docs
   pages don't carry the Organization node that the home page does. */
export const articleLd = (o: { title: string; description: string; path: string; updated: string; section?: string }) => {
  const org = { '@type': 'Organization', name: SITE.name, url: abs('/'), logo: { '@type': 'ImageObject', url: abs('/brand/citexiv-mark-512.png') } };
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: o.title,
    description: o.description,
    url: abs(o.path),
    mainEntityOfPage: abs(o.path),
    dateModified: o.updated,
    ...(o.section ? { articleSection: o.section } : {}),
    image: abs('/opengraph-image'),
    inLanguage: 'en',
    author: org,
    publisher: org,
  };
};

/* A free tool (generator, checker, converter): a web app with a price of 0. */
export const toolLd = (o: { name: string; description: string; path: string }) => ({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: o.name,
  url: abs(o.path),
  description: o.description,
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'Any (web browser)',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
  publisher: { '@type': 'Organization', name: SITE.name, url: abs('/') },
});
