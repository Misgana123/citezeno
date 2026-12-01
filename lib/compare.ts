/* Comparison pages (/compare/[slug]). They describe what Citexiv does, in depth,
   and say only one neutral line about the other tool: no claims about it that
   could go out of date. */

export type Comparison = {
  slug: string;
  other: string;
  title: string;
  description: string; // 160 characters at most
  about: string; // the one neutral line about the other tool
  bestFor: string; // what the other tool is the better fit for
  rows: [string, string][]; // Citexiv capability, what it means for you
};

/* what Citexiv brings to every comparison */
const CORE: [string, string][] = [
  ['Every claim linked to a source', 'Answers carry numbered sources, each a paper or page you can open and check before you rely on it.'],
  ['Live search across papers and the web', 'Each question searches 250M+ scholarly works and the open web at that moment, not a model’s memory.'],
  ['Deep research reports', 'A big question becomes a structured report with up to 30 numbered sources and a section on its limits.'],
  ['Ask any PDF', 'The reader answers from the paper’s own text and links each answer to the passage it used.'],
  ['A shelf for your review', 'Projects, folders, tags, reading status and retraction notices, with exports to Zotero, Mendeley and EndNote.'],
  ['Citations in 12 styles', 'APA, MLA, Chicago, Harvard, IEEE and more, with Word, BibTeX and RIS downloads and free citation tools.'],
  ['Simple pricing', 'Plans from $7 a month, one credit balance for every tool, and every answer shows what it cost.'],
];

const c = (slug: string, other: string, about: string, bestFor: string, description: string): Comparison => ({
  slug,
  other,
  title: `Citexiv vs ${other}`,
  description,
  about,
  bestFor,
  rows: CORE,
});

export const COMPARISONS: Comparison[] = [
  c('citexiv-vs-elicit', 'Elicit', 'Elicit is an AI research assistant known for systematic reviews and extracting data from papers.', 'extracting data from many papers into tables for a systematic review', 'Citexiv vs Elicit: cited answers, deep research reports, a PDF reader, a shelf and citations in 12 styles, in one research platform.'),
  c('citexiv-vs-consensus', 'Consensus', 'Consensus is an AI search engine that answers questions from research papers.', 'a quick read on what the research says about a yes-or-no question', 'Citexiv vs Consensus: answers with every claim linked to a paper or page, plus deep research, a PDF reader and 12 citation styles.'),
  c('citexiv-vs-perplexity', 'Perplexity', 'Perplexity is an AI answer engine for questions about the open web.', 'everyday questions about news, products and the open web', 'Citexiv vs Perplexity: research answers built on scholarly papers as well as the web, with a PDF reader, a shelf and citations in 12 styles.'),
  c('citexiv-vs-scispace', 'SciSpace', 'SciSpace is an AI research platform known for its chat-with-PDF reader.', 'its own set of writing and paraphrasing tools', 'Citexiv vs SciSpace: a reader that links answers to the passage, cited research answers, deep research reports and 12 citation styles.'),
  c('citexiv-vs-zotero', 'Zotero', 'Zotero is a free, open-source reference manager.', 'managing a large personal library for free, with word processor plugins', 'Citexiv vs Zotero: a research assistant that finds, reads and cites papers for you, and exports to Zotero when you want both.'),
];

export const comparison = (slug: string) => COMPARISONS.find((x) => x.slug === slug);
