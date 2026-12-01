/* The source types that get their own page per citation style
   (/styles/[id]/[type]). Only types the style engine formats completely in all
   12 styles are listed: journal articles, books and Wikipedia articles. (Its
   chapter format leaves out editors, its web format is Wikipedia's, and theses,
   reports, datasets, conference papers and preprints are formatted as books or
   articles, so pages for those would teach the wrong pattern.)
   Every example is a real work, checked against Crossref, Open Library or
   Wikipedia; the formatted text comes from the engine at build time. */
import type { Source, SourceType } from './types';

export type SourceGuide = {
  slug: string;
  type: SourceType;
  noun: string; // "journal article"
  plural: string; // "journal articles"
  article: 'a' | 'an';
  titleNoun: string; // what its title is called in rules
  tip: string;
  examples: { label: string; source: Source }[];
};

const s = (id: string, rest: Omit<Source, 'id' | 'provider'>): Source => ({ id, provider: 'Example', ...rest });

export const SOURCE_GUIDES: SourceGuide[] = [
  {
    slug: 'journal-article',
    type: 'article',
    noun: 'journal article',
    plural: 'journal articles',
    article: 'a',
    titleNoun: 'article title',
    tip: 'Take the details from the article itself or its DOI record, not from a search result snippet.',
    examples: [
      { label: 'One author', source: s('ex-oke', { type: 'article', title: 'The energetic basis of the urban heat island', authors: [{ family: 'Oke', given: 'T. R.' }], year: 1982, container: 'Quarterly Journal of the Royal Meteorological Society', volume: '108', issue: '455', pages: '1–24', doi: '10.1002/qj.49710845502', url: 'https://doi.org/10.1002/qj.49710845502' }) },
      { label: 'Two authors', source: s('ex-tversky', { type: 'article', title: 'Judgment under uncertainty: Heuristics and biases', authors: [{ family: 'Tversky', given: 'Amos' }, { family: 'Kahneman', given: 'Daniel' }], year: 1974, container: 'Science', volume: '185', issue: '4157', pages: '1124–1131', doi: '10.1126/science.185.4157.1124', url: 'https://doi.org/10.1126/science.185.4157.1124' }) },
      { label: 'Three authors', source: s('ex-lecun', { type: 'article', title: 'Deep learning', authors: [{ family: 'LeCun', given: 'Yann' }, { family: 'Bengio', given: 'Yoshua' }, { family: 'Hinton', given: 'Geoffrey' }], year: 2015, container: 'Nature', volume: '521', issue: '7553', pages: '436–444', doi: '10.1038/nature14539', url: 'https://doi.org/10.1038/nature14539' }) },
      { label: 'Seven authors', source: s('ex-esteva', { type: 'article', title: 'Dermatologist-level classification of skin cancer with deep neural networks', authors: [{ family: 'Esteva', given: 'Andre' }, { family: 'Kuprel', given: 'Brett' }, { family: 'Novoa', given: 'Roberto A.' }, { family: 'Ko', given: 'Justin' }, { family: 'Swetter', given: 'Susan M.' }, { family: 'Blau', given: 'Helen M.' }, { family: 'Thrun', given: 'Sebastian' }], year: 2017, container: 'Nature', volume: '542', issue: '7639', pages: '115–118', doi: '10.1038/nature21056', url: 'https://doi.org/10.1038/nature21056' }) },
    ],
  },
  {
    slug: 'book',
    type: 'book',
    noun: 'book',
    plural: 'books',
    article: 'a',
    titleNoun: 'book title',
    tip: 'Take the details from the title page and the page behind it, not from the cover.',
    examples: [
      { label: 'One author', source: s('ex-kahneman', { type: 'book', title: 'Thinking, fast and slow', authors: [{ family: 'Kahneman', given: 'Daniel' }], year: 2011, publisher: 'Farrar, Straus and Giroux', place: 'New York', isbn: '9780374275631' }) },
      { label: 'Two authors', source: s('ex-nudge', { type: 'book', title: 'Nudge: Improving decisions about health, wealth, and happiness', authors: [{ family: 'Thaler', given: 'Richard H.' }, { family: 'Sunstein', given: 'Cass R.' }], year: 2008, publisher: 'Yale University Press', place: 'New Haven', isbn: '9780300122237' }) },
      { label: 'Three authors', source: s('ex-noise', { type: 'book', title: 'Noise: A flaw in human judgment', authors: [{ family: 'Kahneman', given: 'Daniel' }, { family: 'Sibony', given: 'Olivier' }, { family: 'Sunstein', given: 'Cass R.' }], year: 2021, publisher: 'Little, Brown Spark', place: 'New York', isbn: '9780316451406' }) },
    ],
  },
  {
    slug: 'wikipedia',
    type: 'web',
    noun: 'Wikipedia article',
    plural: 'Wikipedia articles',
    article: 'a',
    titleNoun: 'article title',
    tip: 'Wikipedia changes all the time, so the reference records the version you read: when it was last edited or when you read it.',
    examples: [
      { label: 'An article', source: s('ex-photosynthesis', { type: 'web', title: 'Photosynthesis', authors: [], site: 'Wikipedia', publisher: 'Wikimedia Foundation', year: 2026, date: '2026-11-14', accessed: '2026-12-01', url: 'https://en.wikipedia.org/wiki/Photosynthesis' }) },
      { label: 'Another article', source: s('ex-uhi', { type: 'web', title: 'Urban heat island', authors: [], site: 'Wikipedia', publisher: 'Wikimedia Foundation', year: 2026, date: '2026-11-30', accessed: '2026-12-01', url: 'https://en.wikipedia.org/wiki/Urban_heat_island' }) },
    ],
  },
];

export const sourceGuide = (slug: string) => SOURCE_GUIDES.find((g) => g.slug === slug);
