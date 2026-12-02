/* The guides (/guides, /guides/[slug]): long reads for students and researchers,
   rendered with the docs' blocks (components/docs/DocBlocks.tsx). Studies and
   rules quoted here are checked against their sources; keep them that way. */
import type { DocBlock } from './docs';

export type Guide = {
  slug: string;
  title: string;
  summary: string; // meta description and list text, 160 characters at most
  topic: string;
  minutes: number;
  updated: string; // YYYY-MM-DD
  takeaways: string[];
  blocks: DocBlock[];
};

export const GUIDES: Guide[] = [
  {
    slug: 'how-to-write-a-literature-review',
    title: 'How to write a literature review',
    summary: 'From search to synthesis: define the question, search more than one database, group papers by theme and write a review that argues, not lists.',
    topic: 'Literature reviews',
    minutes: 9,
    updated: '2026-12-01',
    takeaways: ['Define one question and a tight scope before you search.', 'Search at least two databases, and follow citations both backwards and forwards.', 'Group papers by theme, not by author or date.', 'Check that every reference is real before you submit.'],
    blocks: [
      { type: 'p', text: 'A literature review isn’t a list of summaries. It maps what is known about a question: where studies agree, where they disagree, and what nobody has tested yet. Written well, it tells the reader why your own work is needed.' },
      { type: 'h2', text: 'Define the question and the scope' },
      { type: 'p', text: 'Write your question in one sentence, then decide what is in and what is out: the years, the fields, the populations and the kinds of study. A tight scope makes every later step faster, and it tells your reader why some papers are missing.' },
      { type: 'h2', text: 'Search more than one database' },
      { type: 'p', text: 'Start broad in an index that covers every field, such as OpenAlex, then go deep in the database for your discipline. Search with the words authors in your field actually use, and note each search so you can repeat it. [Paper search](/paper-search) searches over 250 million works by keywords, exact phrases or meaning.' },
      { type: 'p', text: 'Then follow the citations. A key paper’s reference list shows the work it builds on; the papers that cite it show what came after. This finds studies that keyword searches miss.' },
      { type: 'h2', text: 'Keep everything in one place' },
      { type: 'p', text: 'Save every paper you might use, with a note on why. Sort them into a project for the review and a folder for each theme, and mark what you’ve read. A [literature review shelf](/literature-review) does this and exports to Zotero, Mendeley or EndNote when you’re ready to write.' },
      { type: 'h2', text: 'Read for themes, not summaries' },
      { type: 'p', text: 'For each paper, write down its question, method, main finding and limits in a line or two. Patterns appear quickly: groups of studies that agree, results that conflict, methods that keep recurring. Those patterns become your sections.' },
      { type: 'steps', items: [
        { title: 'Group', text: 'Cluster papers by the question they answer or the approach they take.' },
        { title: 'Compare', text: 'Within each group, say where findings agree and why they might differ.' },
        { title: 'Judge', text: 'Weigh the evidence: bigger, better-designed studies count for more.' },
        { title: 'Find the gap', text: 'Say what the literature hasn’t answered. That is where your work comes in.' },
      ] },
      { type: 'h2', text: 'Write it, then check every reference' },
      { type: 'p', text: 'Open with the question and why it matters, take the themes in a logical order, and close with the gap. Before you submit, check that every source exists and that its details are right: the [citation checker](/tools/citation-checker) does this for a whole reference list in seconds.' },
    ],
  },
  {
    slug: 'how-to-cite-chatgpt',
    title: 'How to cite ChatGPT in APA, MLA and Chicago',
    summary: 'What APA, MLA and Chicago say about citing text from ChatGPT and other AI tools, with examples, and why you still need real sources.',
    topic: 'AI and research',
    minutes: 6,
    updated: '2026-12-01',
    takeaways: ['APA treats the AI company as the author and the model as the work.', 'MLA starts with a description of your prompt.', 'Chicago prefers a footnote and usually no bibliography entry.', 'Citing ChatGPT says where text came from; it doesn’t make its claims true.'],
    blocks: [
      { type: 'p', text: 'All three major styles published guidance on citing generative AI in 2023. The examples below follow that guidance; check your style’s latest advice and your course rules, since many courses limit or forbid AI-written text.' },
      { type: 'h2', text: 'APA' },
      { type: 'p', text: 'APA treats the company as the author and the model as the work, with the version and a description in square brackets. Explain in your text what you asked and quote what it said.' },
      { type: 'callout', tone: 'note', title: 'APA reference', text: 'OpenAI. (2023). ChatGPT (Mar 14 version) [Large language model]. https://chat.openai.com/chat' },
      { type: 'p', text: 'In text: (OpenAI, 2023), or OpenAI (2023) in the sentence.' },
      { type: 'h2', text: 'MLA' },
      { type: 'p', text: 'MLA doesn’t treat the AI as an author. The entry starts with a description of the prompt, then the tool, its version, the company and the date you used it.' },
      { type: 'callout', tone: 'note', title: 'MLA Works Cited entry', text: '“Describe the symbolism of the green light in The Great Gatsby” prompt. ChatGPT, 13 Feb. version, OpenAI, 8 Mar. 2023, chat.openai.com/chat.' },
      { type: 'h2', text: 'Chicago' },
      { type: 'p', text: 'Chicago suggests citing AI text in a footnote or in the text, and usually leaving it out of the bibliography, because others can’t retrieve the same conversation.' },
      { type: 'callout', tone: 'note', title: 'Chicago footnote', text: '1. Text generated by ChatGPT, OpenAI, March 7, 2023, https://chat.openai.com/chat.' },
      { type: 'h2', text: 'Citing ChatGPT isn’t citing evidence' },
      { type: 'p', text: 'A citation to ChatGPT records where words came from. It doesn’t support a factual claim, and the references chatbots suggest are often wrong (see [are ChatGPT citations reliable?](/guides/are-chatgpt-citations-reliable)). For a claim, cite the paper or source it rests on. The [research assistant](/research-assistant) answers with every claim linked to a real source you can cite directly.' },
    ],
  },
  {
    slug: 'are-chatgpt-citations-reliable',
    title: 'Are ChatGPT citations reliable?',
    summary: 'A 2023 study found 55% of GPT-3.5’s references and 18% of GPT-4’s were fabricated. Why chatbots invent sources, and how to check every one.',
    topic: 'AI and research',
    minutes: 6,
    updated: '2026-12-01',
    takeaways: ['In a 2023 study, 55% of GPT-3.5’s references and 18% of GPT-4’s were fabricated.', 'Many of the real ones still had errors in their details.', 'A reference can look perfect and still not exist.', 'Check every reference against a database before you use it.'],
    blocks: [
      { type: 'p', text: 'Ask a chatbot for sources and you’ll get a tidy reference list: real-sounding authors, plausible journals, a year and page numbers. Some of those papers don’t exist.' },
      { type: 'h2', text: 'What the research found' },
      { type: 'p', text: 'Walters and Wilder (2023) had ChatGPT write short literature reviews on 42 topics and checked all 636 references. **55% of the GPT-3.5 references and 18% of the GPT-4 references were fabricated.** Of the real ones, 43% from GPT-3.5 and 24% from GPT-4 had substantive errors, such as a wrong year, volume or page range.' },
      { type: 'callout', tone: 'note', title: 'The study', text: 'Walters, W. H., & Wilder, E. I. (2023). Fabrication and errors in the bibliographic citations generated by ChatGPT. Scientific Reports, 13, 14045. https://doi.org/10.1038/s41598-023-41032-5' },
      { type: 'h2', text: 'Why chatbots invent references' },
      { type: 'p', text: 'A language model writes the most likely next words. A reference is a very predictable shape (authors, year, title, journal), so the model can produce one that looks right without retrieving any real record. Unless the tool actually searches a database and quotes what it found, nothing ties the reference to a real paper.' },
      { type: 'h2', text: 'How to check a reference in seconds' },
      { type: 'steps', items: [
        { title: 'Look for a DOI', text: 'If it has one, open https://doi.org/ followed by the DOI. A wrong or missing DOI is a warning sign.' },
        { title: 'Search the title', text: 'Search the exact title in a scholarly database. A real paper shows up with the same authors and year.' },
        { title: 'Check the details', text: 'Compare the journal, year, volume and pages. Real papers cited with wrong details are common too.' },
        { title: 'Check a whole list at once', text: 'Paste the list into the [citation checker](/tools/citation-checker), which looks each one up in Crossref, OpenAlex and Open Library.' },
      ] },
      { type: 'h2', text: 'Use tools that cite what they found' },
      { type: 'p', text: 'The safest AI answers cite only the records their searches returned, with a link you can open. That is how the [research assistant](/research-assistant) works: every claim links to a real paper or page, and you can check it before you rely on it.' },
    ],
  },
  {
    slug: 'how-to-read-a-research-paper',
    title: 'How to read a research paper fast',
    summary: 'The three-pass method for reading research papers: skim for the shape, read for the content, then go deep only on the papers that matter.',
    topic: 'Reading papers',
    minutes: 6,
    updated: '2026-12-01',
    takeaways: ['Read in three passes, and stop as soon as you know enough.', 'The first pass takes minutes: title, abstract, headings, conclusions.', 'The second pass is for the argument and the figures.', 'Save the full third pass for the few papers your work depends on.'],
    blocks: [
      { type: 'p', text: 'You don’t need to read every paper from start to finish. Keshav’s widely used three-pass method has you decide, pass by pass, how much a paper deserves.' },
      { type: 'callout', tone: 'note', title: 'The method', text: 'Keshav, S. (2007). How to read a paper. ACM SIGCOMM Computer Communication Review, 37(3), 83–84. https://doi.org/10.1145/1273445.1273458' },
      { type: 'h2', text: 'First pass: the shape (5–10 minutes)' },
      { type: 'p', text: 'Read the title, abstract and introduction, then only the section headings, then the conclusions, and glance at the references. You should be able to say what kind of paper it is, what it claims and whether it is relevant to you.' },
      { type: 'h2', text: 'Second pass: the content (up to an hour)' },
      { type: 'p', text: 'Read with care but skip the proofs and fine details. Look closely at the figures, tables and graphs, and mark references you might follow up. Afterwards, you should be able to summarise the main argument and its evidence to someone else.' },
      { type: 'h2', text: 'Third pass: the details' },
      { type: 'p', text: 'For the papers your work rests on, re-create the work in your head: question every assumption, and think how you would have done it. This is where you find the paper’s strengths, its hidden weaknesses and ideas for your own work.' },
      { type: 'h2', text: 'Make the passes faster' },
      { type: 'list', items: [
        'Keep a one-line note per paper: question, method, finding, limits.',
        'Highlight as you read so the second pass has a trail to follow.',
        'Ask the paper directly: [chat with PDF](/chat-with-pdf) answers from the paper’s own text and links to the passage, so you can check it.',
      ] },
    ],
  },
];

export const guide = (slug: string) => GUIDES.find((g) => g.slug === slug);
