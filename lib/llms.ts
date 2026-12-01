import { COMPARISONS } from './compare';
import { DOC_ARTICLES, docHref } from './docs';
import { GUIDES } from './guides';
import { FEATURES } from './features';
import { previewPlanViews } from './plans';
import { SITE } from './seo';
import { siteURL } from './site';
import { SOURCE_GUIDES } from './source-guides';
import { STYLE_GUIDES } from './style-guides';

/* The text of /llms.txt (https://llmstxt.org): a plain summary of the site for AI
   assistants, built from the same data as the pages, so it can't drift from them. */
export function llmsText() {
  const u = (p: string) => `${siteURL}${p}`;
  const plans = previewPlanViews()
    .map((p) => `${p.name} $${p.month!.price / 100} a month (${p.monthlyCredits.toLocaleString('en-US')} credits)`)
    .join('; ');
  return `# ${SITE.name}

> ${SITE.summary}

Key facts:
- Every claim in an answer links to a real source: a DOI, an ISBN or a URL that can be opened.
- Sources are searched live each time: OpenAlex (250M+ scholarly works), Crossref, Open Library, Wikipedia, the open web and the user's own PDFs. Retracted works are left out of searches.
- Deep research splits a question into 3 to 5 sub-questions and writes a report with at most 30 numbered sources in a few minutes.
- The reader answers questions about a PDF from the paper's own text and links each answer to the passage used.
- 12 citation styles: APA 7, MLA 9, Chicago 17 (notes and author–date), Turabian 9, Harvard, ASA 7, IEEE, Vancouver, AMA 11, ACS and CSE 9.
- Plans: ${plans}. 20% less billed yearly. There is no free plan; the citation tools below are free without an account.
- No advertising or tracking cookies; user data is never sold.

## Product
${FEATURES.map((f) => `- [${f.name}](${u(`/${f.slug}`)}): ${f.description}`).join('\n')}
- [Pricing](${u('/pricing')}): plans and how credits work
- [About](${u('/about')}): why Citexiv exists and how an answer is made

## Free citation tools
- [Citation checker](${u('/tools/citation-checker')}): checks whether the references in a list are real, have wrong details or were retracted
- [DOI to citation](${u('/tools/doi-to-citation')}): DOIs to a formatted reference list in any of 12 styles
- [BibTeX converter](${u('/tools/bibtex-converter')}) and [RIS converter](${u('/tools/ris-converter')})
${Object.entries(STYLE_GUIDES)
  .map(([id, g]) => `- [${g.label} citation generator](${u(`/styles/${id}`)}), with guides for ${SOURCE_GUIDES.map((sg) => `[${sg.plural}](${u(`/styles/${id}/${sg.slug}`)})`).join(', ')}`)
  .join('\n')}

## Guides
${GUIDES.map((g) => `- [${g.title}](${u(`/guides/${g.slug}`)}): ${g.summary}`).join('\n')}

## Compare
${COMPARISONS.map((x) => `- [${x.title}](${u(`/compare/${x.slug}`)}): ${x.description}`).join('\n')}

## Docs
${DOC_ARTICLES.map((d) => `- [${d.title}](${u(docHref(d.slug))}): ${d.summary}`).join('\n')}
`;
}
