import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { Footer, Nav } from '@/components/Nav';
import '@/components/features/features.css';
import { abs, breadcrumbLd, organizationLd, pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'About Citexiv',
  description: 'Why Citexiv exists: research answers where every claim links to a real paper or page you can open, written from live records, not from memory.',
  path: '/about',
});

const PRINCIPLES: [string, string][] = [
  ['Every claim has a source you can open', 'A DOI, an ISBN or a link, every time. If we can’t find a source, we say so.'],
  ['Records, not memory', 'Answers are written from what the searches returned in that moment.'],
  ['Show the work', 'You see the searches, the papers read and what each answer cost.'],
  ['Your work is yours', 'No ads, no tracking cookies, and we never sell your data.'],
];

const FLOW: [string, string][] = [
  ['Your question', 'Plain words, or a draft or PDF.'],
  ['Live searches', 'Papers, books and the web.'],
  ['Reading', 'Full text where available, abstracts otherwise.'],
  ['Cited answer', 'Each claim linked to its record.'],
];

const SOURCES: [string, string][] = [
  ['OpenAlex', 'var(--c-openalex, #2f6f9f)'],
  ['Crossref', 'var(--c-crossref, #c58a12)'],
  ['Open Library', 'var(--c-openlibrary, #7a5aa8)'],
  ['Wikipedia', 'var(--c-wikipedia, #6b7686)'],
  ['The open web', '#2e7d5b'],
  ['Your PDFs', '#b4472f'],
];

/* About (design 7A): why Citexiv exists, what it holds itself to and how an answer is made. */
export default function AboutPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['About', '/about']])} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'AboutPage', name: 'About Citexiv', url: abs('/about'), mainEntity: organizationLd() }} />
      <Nav />
      <main className="wrap page">
        <article className="aa">
          <span className="kicker">About Citexiv</span>
          <h1>
            Research tools should <em>show their sources.</em>
          </h1>
          <p className="lead">
            AI chatbots are good at sounding sure. Ask them for references and many will invent papers that look right but don’t exist. We built Citexiv so that every claim in
            an answer links to a real paper or page you can open.
          </p>
          <p>
            Citexiv searches scholarly databases and the web each time you ask, reads what it finds, and writes its answer from those records, not from memory. It can still
            misread a source, so it always shows you the source, and the passage, to check.
          </p>

          <h2>What we hold ourselves to</h2>
          <ol className="aa-pr">
            {PRINCIPLES.map(([t, x], i) => (
              <li key={t}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{t}</h3>
                  <p>{x}</p>
                </div>
              </li>
            ))}
          </ol>

          <h2>How an answer is made</h2>
          <ol className="aa-flow">
            {FLOW.map(([t, x]) => (
              <li key={t}>
                <b>{t}</b>
                {x}
              </li>
            ))}
          </ol>

          <h2>Where the records come from</h2>
          <ul className="aa-src">
            {SOURCES.map(([name, color]) => (
              <li key={name}>
                <i style={{ background: color }} />
                {name}
              </li>
            ))}
          </ul>
          <p style={{ marginTop: 14 }}>We’re grateful to OpenAlex, Crossref, Open Library and Wikipedia for keeping scholarly records open.</p>

          <p className="aa-sign">— The Citexiv team</p>
          <p>
            Questions or ideas? <Link href="/contact">Write to us</Link>; a person reads every message.
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}
