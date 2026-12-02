/* The public feature pages (/research-assistant, /deep-research, /chat-with-pdf,
   /literature-review, /paper-search): one design (components/features/FeaturePage.tsx)
   filled from this data. Every claim here is checked against the docs (lib/docs.ts)
   and the app; change them together. */
import type { IconName } from '@/components/Icon';

export type FeatureKey = 'research-assistant' | 'deep-research' | 'chat-with-pdf' | 'literature-review' | 'paper-search';

export type Feature = {
  slug: FeatureKey;
  name: string; // in links and breadcrumbs
  title: string; // <title>
  description: string; // meta description, 160 characters at most
  kicker: string;
  h1: [string, string]; // plain part, italic part
  lede: string;
  cta: string;
  facts: string[];
  how: { lead: string; tail: string; text: string; steps: [string, string][] };
  can: { lead: string; tail: string; items: [IconName, string, string][] };
  faq: [string, string][];
  band: [string, string];
};

export const FEATURES: Feature[] = [
  {
    slug: 'research-assistant',
    name: 'Research assistant',
    title: 'AI research assistant that cites real sources',
    description: 'Citexiv’s AI research assistant searches papers and the web and answers with every claim linked to a real source you can open. Plans from $7 a month.',
    kicker: 'Research assistant',
    h1: ['Ask a research question.', 'Get an answer you can check.'],
    lede: 'The assistant searches scholarly databases and the open web, reads what it finds, and answers with every claim linked to a numbered source you can open.',
    cta: 'Start researching',
    facts: ['Every claim linked to a source', 'Papers and the web', 'Full text when there is one', 'Models from Google, Anthropic, OpenAI and others'],
    how: {
      lead: 'Three steps,',
      tail: 'every one shown.',
      text: 'Each step appears as it happens, so you can see what was searched and what was read.',
      steps: [
        ['Ask', 'Ask in plain words. Name the topic, the field and the years if they matter, and follow up in the same chat.'],
        ['It searches and reads', 'It searches papers, led by OpenAlex, and the web. It reads the full text when there is one, and otherwise the abstract.'],
        ['Check the sources', 'Numbers in the answer link to the sources underneath. Open, read or save any of them.'],
      ],
    },
    can: {
      lead: 'More than',
      tail: 'a chatbot.',
      items: [
        ['quote', 'Cited answers', 'Numbers in the text link to each source, and retracted papers are flagged.'],
        ['globe', 'Papers and the web', 'It can follow a paper’s references, find papers that cite it and find similar ones.'],
        ['book', 'Your shelf', 'Ask about papers you’ve saved, find duplicates and retraction notices, or have it tag and sort them.'],
        ['file', 'Files in, files out', 'Attach PDFs to a question, and get Word documents, PDFs, slides, spreadsheets and charts back.'],
        ['sliders', 'Choose the model', 'Economy and Standard models on every plan, Premium models with Pro and Lab.'],
        ['link', 'Share a chat', 'A read-only public link. Your files, notes and the details of each step stay private.'],
      ],
    },
    faq: [
      ['Does the assistant make up sources?', 'It cites the papers its searches return, the web pages it opened and the PDFs you gave it, and every citation links out so you can check it. It can still misread a source, so open the ones you rely on.'],
      ['Which AI models does it use?', 'Models from Google, Anthropic, OpenAI and others. Economy and Standard models come with every plan, Premium models with Pro and Lab, and you can switch model in any chat.'],
      ['Does it search the web?', 'Yes. Web search is on for new chats, and you can switch it off for a chat from the + menu. Papers are searched either way.'],
      ['How much does it cost?', 'Answers use credits from your plan, and every answer shows what it cost. Plans start at $7 a month.'],
    ],
    band: ['Bring a question. Leave with sources.', 'Every claim linked to a paper or page you can open. Plans from $7 a month.'],
  },
  {
    slug: 'deep-research',
    name: 'Deep research',
    title: 'Deep research: AI research reports with real sources',
    description: 'Deep research turns a big question into a structured report with numbered, real sources from papers and the web, in a few minutes. Plans from $7 a month.',
    kicker: 'Deep research',
    h1: ['Big questions,', 'answered as a report.'],
    lede: 'Deep research splits your question into sub-questions, searches papers and the web for each, looks for what’s missing and writes a structured report with numbered sources. You watch every step.',
    cta: 'Run deep research',
    facts: ['3 to 5 sub-questions', 'Up to 30 sources', 'A few minutes', 'Save as Word or PDF'],
    how: {
      lead: 'Plan, research,',
      tail: 'then write.',
      text: 'You confirm before it starts, and you can see every step while it runs.',
      steps: [
        ['Plan', 'It splits your question into 3 to 5 sub-questions and shows them as a plan. You choose Start research to begin.'],
        ['Research', 'It searches papers, and the web when web search is on, for each sub-question, then adds up to 2 follow-up questions for gaps.'],
        ['Report', 'You get a summary, sections with numbered citations, a Limits section and a numbered list of sources.'],
      ],
    },
    can: {
      lead: 'A report you',
      tail: 'can stand behind.',
      items: [
        ['layers', 'Watch it work', 'The plan, each search and each source appear as the run goes, not just at the end.'],
        ['alert', 'Limits included', 'Every report says what the evidence can’t tell you.'],
        ['shield', 'Retractions marked', 'Retracted sources are marked “(retracted)” in the list of sources.'],
        ['download', 'Word or PDF', 'Save the report as a Word document or a PDF, with its sources.'],
        ['chat', 'Follow up', 'Ask follow-up questions about the report in the same chat.'],
        ['check', 'On every plan', 'Deep research is included in every plan. It doesn’t take file attachments.'],
      ],
    },
    faq: [
      ['How long does a report take?', 'A few minutes. You can watch each step while it runs.'],
      ['How many sources does a report use?', 'At most 30. The line above the report counts the searches it ran and the sources it read and cited.'],
      ['Can I attach files to deep research?', 'No. Deep research works from papers and the web. To ask about your own PDFs, attach them to an ordinary chat or open them in the reader.'],
      ['What does it cost?', 'Deep research is included in every plan. You see an estimate and confirm before it starts, and plans start at $7 a month.'],
    ],
    band: ['Hours of searching, done while you wait.', 'A structured report with numbered, real sources. Plans from $7 a month.'],
  },
  {
    slug: 'chat-with-pdf',
    name: 'Chat with PDF',
    title: 'Chat with PDF: ask any paper, get the page it came from',
    description: 'Ask questions of any research paper or your own PDF, and every answer links to the passage it used. Summaries, highlights and notes included.',
    kicker: 'Chat with PDF',
    h1: ['Ask any paper a question.', 'Get the page it came from.'],
    lede: 'Open a paper from your search or your shelf, or upload your own PDF. Ask about it, and every answer points to the passage it used, so you can check it in a second.',
    cta: 'Start reading',
    facts: ['Answers link to the passage', 'One-click summaries', 'Highlights and notes', 'Your own PDFs'],
    how: {
      lead: 'Three steps,',
      tail: 'no guessing.',
      text: 'The reader works on the paper’s own text, so an answer can only say what the paper says.',
      steps: [
        ['Open or upload', 'Choose Read on any paper in Explore, on your shelf or in a chat answer, or upload a PDF.'],
        ['Ask', 'Ask in plain words. Keep the scope on This paper, or switch to the full assistant.'],
        ['Check the passage', 'Each answer links to the passages it used. One click takes you to the page.'],
      ],
    },
    can: {
      lead: 'Read faster,',
      tail: 'miss less.',
      items: [
        ['chat', 'Ask this paper', 'Answers from the paper only, with links to the passages used.'],
        ['doc', 'Summarise', 'The question, method, findings, limits and key terms, each linked to its passage.'],
        ['pencil', 'Highlight and explain', 'Five colours. Select a sentence to ask about it or have it explained.'],
        ['list', 'Notes', 'Notes up to 5,000 characters and page notes, exported as Markdown or text.'],
        ['upload', 'Your own PDFs', 'Upload a PDF and confirm the paper; if it isn’t published, keep it as your document.'],
        ['spark', 'The full assistant', 'Switch the scope to bring in other papers and the web, clearly labelled.'],
      ],
    },
    faq: [
      ['Does it answer from the paper or from the internet?', 'With the scope set to This paper, only from the paper, and every answer links to the passages it used. Switch to Assistant to bring in other sources; anything not from the paper is labelled.'],
      ['Can I use my own PDFs?', 'Yes. Upload them to your shelf and open them in the reader. Files up to 15 MB on Starter, 30 MB on Scholar and 50 MB on Pro and Lab.'],
      ['What about scanned PDFs?', 'You can read them and add page notes, but asking, highlighting and summaries need text, so they’re off for PDFs made of page images.'],
      ['Is it free?', 'Reading, highlighting and notes never cost anything. Questions and summaries use credits, which come with a plan; plans start at $7 a month.'],
    ],
    band: ['Open a paper and ask it something.', 'Read, highlight and ask in one place. Plans from $7 a month.'],
  },
  {
    slug: 'literature-review',
    name: 'Literature review',
    title: 'Literature review tool: organise papers, notes and exports',
    description: 'Organise a literature review: save papers into projects and folders, tag them, track your reading, get retraction notices and export to Zotero or EndNote.',
    kicker: 'Literature review',
    h1: ['Keep your literature review', 'in one place.'],
    lede: 'Save papers from search, chat and the reader to your shelf. Sort them into projects and folders, tag them, track what you’ve read, and export to Zotero, Mendeley or EndNote.',
    cta: 'Start your shelf',
    facts: ['Projects, folders and tags', 'To read, Reading, Done', 'Retraction notices', 'BibTeX, RIS and CSV exports'],
    how: {
      lead: 'Save, sort,',
      tail: 'then use it.',
      text: 'Everything you keep sits on one shelf, ready for the assistant, the reader and your reference manager.',
      steps: [
        ['Save', 'Save papers from Explore, a chat answer or the reader, upload PDFs, or import a .bib or .ris file.'],
        ['Organise', 'Projects for a thesis, a review or a course, folders for its chapters, and tags that cut across them.'],
        ['Use it', 'Ask the assistant about your shelf, read and annotate in the reader, or export for your reference manager.'],
      ],
    },
    can: {
      lead: 'A shelf that',
      tail: 'keeps up.',
      items: [
        ['folder', 'Projects and folders', 'A project for each thesis, review or course, with folders for themes or chapters.'],
        ['pencil', 'Status and notes', 'Mark papers To read, Reading or Done, and write private notes of up to 20,000 characters.'],
        ['filter', 'Quick filters', 'Open access, Has your PDF, Since 2020 and Retracted, plus sorting by year or citations.'],
        ['layers', 'Duplicates found', 'Possible duplicates appear when two entries look like the same paper.'],
        ['alert', 'Kept up to date', 'Citation counts and details are refreshed, and you get a notice if a saved paper is retracted.'],
        ['download', 'Export anywhere', 'BibTeX for LaTeX and Overleaf, RIS for Zotero, Mendeley and EndNote, CSV for spreadsheets.'],
      ],
    },
    faq: [
      ['Can I bring my papers from Zotero or Mendeley?', 'Yes. Import a .bib or .ris file from Zotero, Mendeley, EndNote or JabRef, with hundreds of papers at once.'],
      ['Does exporting cost credits?', 'No. Exports never cost anything, on any plan.'],
      ['What happens if a paper I saved is retracted?', 'Your shelf is checked against its sources, monthly on Starter, weekly on Scholar and daily on Pro and Lab, and you get a notice if a saved paper is retracted.'],
      ['Can my group share a shelf?', 'Yes, with the Lab plan: a shared lab with projects, papers and chats for the whole group.'],
    ],
    band: ['Every paper for your review, in one place.', 'Projects, notes, retraction notices and exports. Plans from $7 a month.'],
  },
  {
    slug: 'paper-search',
    name: 'Paper search',
    title: 'Research paper search: 250M+ scholarly works',
    description: 'Search 250 million scholarly works by keywords, exact phrases or meaning. Filter by year, type, access and citations, then read, save or cite.',
    kicker: 'Paper search',
    h1: ['Search 250 million papers.', 'Keep the good ones.'],
    lede: 'Explore searches scholarly works by keywords, exact phrases or meaning. Filter by type, year, access and citations, preview a paper’s references and citing papers, then read, save or cite it.',
    cta: 'Start searching',
    facts: ['250M+ scholarly works', 'Keywords, phrases or meaning', 'Free PDFs flagged', 'Read, save or cite'],
    how: {
      lead: 'Search, narrow,',
      tail: 'keep.',
      text: 'With nothing typed, Explore shows what’s trending, most cited, newest and free to read.',
      steps: [
        ['Search', 'Type keywords, a question or your project aim. Use “phrases”, AND, OR and NOT for precise searches, or search by meaning.'],
        ['Narrow it', 'Filter by type, a year range, access (open access, free PDF, has an abstract), citations and language.'],
        ['Preview and keep', 'See the abstract, topics, the papers it cites and the papers that cite it, then Read, Save or Cite.'],
      ],
    },
    can: {
      lead: 'Find it,',
      tail: 'then follow it.',
      items: [
        ['search', 'Three ways to search', 'Keywords and meaning together, precise searches with operators, or ideas in different words.'],
        ['filter', 'Filters that matter', 'Type, year, open access, free PDF, abstract, citations of 10+, 100+ or 1,000+, and language.'],
        ['pulse', 'Trending and newest', 'Trending shows what Citexiv readers viewed most in the last 7 days, next to most cited, newest and free to read.'],
        ['link', 'Follow the citations', 'Open a paper’s references, the papers that cite it, and more like it.'],
        ['reader', 'Read in the reader', 'Free PDFs open in the reader, where you can ask the paper questions.'],
        ['quote', 'Cite in one click', 'Cite on a card copies an APA reference; save into a project with the arrow beside Save.'],
      ],
    },
    faq: [
      ['Where do the papers come from?', 'From OpenAlex, an open index of more than 250 million scholarly works, and other scholarly databases.'],
      ['Can I find papers with a free PDF?', 'Yes. Under Access, choose open access only or has a free PDF. Free PDFs open in the reader.'],
      ['Can I save straight into a project?', 'Yes. Save puts a paper in Unsorted on your shelf; use the arrow beside it to save straight into a project.'],
      ['Can I search by meaning, not just keywords?', 'Yes. Search by meaning finds papers about an idea even when they use different words.'],
    ],
    band: ['Find the papers that matter.', 'Search, filter, preview and save in one place. Plans from $7 a month.'],
  },
];

export const feature = (slug: FeatureKey) => FEATURES.find((f) => f.slug === slug)!;
