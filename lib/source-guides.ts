/* The source types that get their own page per citation style
   (/styles/[id]/[type]). Every example is a real work, checked against
   Crossref, DataCite, Open Library or Wikipedia; the formatted text comes from
   the style engine (lib/styles.ts) at build time. */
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
  {
    slug: 'book-chapter',
    type: 'chapter',
    noun: 'book chapter',
    plural: 'book chapters',
    article: 'a',
    titleNoun: 'chapter title',
    tip: 'Cite the chapter you used, not the whole book: its author and title, then the book’s editors, title and page range.',
    examples: [
      { label: 'A chapter in an edited handbook', source: s('ex-ericsson', { type: 'chapter', title: 'The influence of experience and deliberate practice on the development of superior expert performance', authors: [{ family: 'Ericsson', given: 'K. Anders' }], editors: [{ family: 'Ericsson', given: 'K. Anders' }, { family: 'Charness', given: 'Neil' }, { family: 'Feltovich', given: 'Paul J.' }, { family: 'Hoffman', given: 'Robert R.' }], year: 2006, container: 'The Cambridge handbook of expertise and expert performance', pages: '683–704', publisher: 'Cambridge University Press', place: 'Cambridge', doi: '10.1017/CBO9780511816796.038', url: 'https://doi.org/10.1017/CBO9780511816796.038' }) },
    ],
  },
  {
    slug: 'website',
    type: 'web',
    noun: 'web page',
    plural: 'web pages',
    article: 'a',
    titleNoun: 'page title',
    tip: 'Use the person or organisation responsible as the author, and the date the page was published or updated if it shows one.',
    examples: [
      { label: 'An organisation’s page with no date', source: s('ex-epa', { type: 'web', title: 'Using trees and vegetation to reduce heat islands', authors: [{ family: 'U.S. Environmental Protection Agency', literal: true }], site: 'U.S. Environmental Protection Agency', year: null, accessed: '2026-12-01', url: 'https://www.epa.gov/heatislands/using-trees-and-vegetation-reduce-heat-islands' }) },
    ],
  },
  {
    slug: 'thesis',
    type: 'thesis',
    noun: 'thesis',
    plural: 'theses',
    article: 'a',
    titleNoun: 'thesis title',
    tip: 'Say what kind of thesis it is and which university awarded the degree; add the repository link if you read it online.',
    examples: [
      { label: 'A master’s thesis', source: s('ex-shannon', { type: 'thesis', title: 'A symbolic analysis of relay and switching circuits', authors: [{ family: 'Shannon', given: 'Claude Elwood' }], year: 1940, genre: 'Master’s thesis', institution: 'Massachusetts Institute of Technology', place: 'Cambridge, MA', url: 'https://dspace.mit.edu/handle/1721.1/11173' }) },
    ],
  },
  {
    slug: 'report',
    type: 'report',
    noun: 'report',
    plural: 'reports',
    article: 'a',
    titleNoun: 'report title',
    tip: 'Include the report or working-paper number if it has one: it’s how readers find the exact version.',
    examples: [
      { label: 'A working paper', source: s('ex-card', { type: 'report', title: 'Minimum wages and employment: A case study of the fast food industry in New Jersey and Pennsylvania', authors: [{ family: 'Card', given: 'David' }, { family: 'Krueger', given: 'Alan B.' }], year: 1993, number: 'w4509', publisher: 'National Bureau of Economic Research', place: 'Cambridge, MA', doi: '10.3386/w4509', url: 'https://doi.org/10.3386/w4509' }) },
    ],
  },
  {
    slug: 'dataset',
    type: 'dataset',
    noun: 'dataset',
    plural: 'datasets',
    article: 'a',
    titleNoun: 'dataset title',
    tip: 'Cite the dataset as its publisher asks, with its DOI, and give the version you used if it has one.',
    examples: [
      { label: 'A dataset with a DOI', source: s('ex-era5', { type: 'dataset', title: 'ERA5 hourly data on single levels from 1940 to present', authors: [{ family: 'Copernicus Climate Change Service', literal: true }], year: 2018, publisher: 'Copernicus Climate Change Service (C3S) Climate Data Store (CDS)', doi: '10.24381/cds.adbb2d47', url: 'https://doi.org/10.24381/cds.adbb2d47' }) },
    ],
  },
  {
    slug: 'conference-paper',
    type: 'proceedings',
    noun: 'conference paper',
    plural: 'conference papers',
    article: 'a',
    titleNoun: 'paper title',
    tip: 'Name the published proceedings the paper appears in, with its page range and DOI.',
    examples: [
      { label: 'A paper in published proceedings', source: s('ex-he', { type: 'proceedings', title: 'Deep residual learning for image recognition', authors: [{ family: 'He', given: 'Kaiming' }, { family: 'Zhang', given: 'Xiangyu' }, { family: 'Ren', given: 'Shaoqing' }, { family: 'Sun', given: 'Jian' }], year: 2016, container: '2016 IEEE Conference on Computer Vision and Pattern Recognition (CVPR)', pages: '770–778', publisher: 'IEEE', doi: '10.1109/CVPR.2016.90', url: 'https://doi.org/10.1109/CVPR.2016.90' }) },
    ],
  },
  {
    slug: 'preprint',
    type: 'preprint',
    noun: 'preprint',
    plural: 'preprints',
    article: 'a',
    titleNoun: 'preprint title',
    tip: 'Name the server, such as arXiv, and its identifier. If the paper has since been published, cite the published version instead.',
    examples: [
      { label: 'An arXiv preprint', source: s('ex-vaswani', { type: 'preprint', title: 'Attention is all you need', authors: [{ family: 'Vaswani', given: 'Ashish' }, { family: 'Shazeer', given: 'Noam' }, { family: 'Parmar', given: 'Niki' }, { family: 'Uszkoreit', given: 'Jakob' }, { family: 'Jones', given: 'Llion' }, { family: 'Gomez', given: 'Aidan N.' }, { family: 'Kaiser', given: 'Łukasz' }, { family: 'Polosukhin', given: 'Illia' }], year: 2017, container: 'arXiv', number: 'arXiv:1706.03762', doi: '10.48550/arXiv.1706.03762', url: 'https://doi.org/10.48550/arXiv.1706.03762' }) },
    ],
  },
];

export const sourceGuide = (slug: string) => SOURCE_GUIDES.find((g) => g.slug === slug);
