import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { Footer, Nav } from '@/components/Nav';
import '@/components/guides/guides.css';
import { GUIDES } from '@/lib/guides';
import { breadcrumbLd, pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Guides: research, reading and citing, explained',
  description: 'Practical guides for students and researchers: literature reviews, reading papers fast, citing AI tools and checking that references are real.',
  path: '/guides',
});

/* The guides index (design 8B): a numbered editorial list with a sidebar. */
export default function GuidesPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Guides', '/guides']])} />
      <Nav />
      <main className="wrap page">
        <header className="gd-head">
          <span className="kicker">Guides</span>
          <h1 className="h2">
            Research, reading and citing, <em className="h2-em">explained.</em>
          </h1>
          <p className="lede">Practical guides for students and researchers, checked against the sources they cite.</p>
        </header>
        <div className="gd-index">
          <ol className="gd-list">
            {GUIDES.map((g, i) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`}>
                  <span className="gd-n">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h2>{g.title}</h2>
                    <p>{g.summary}</p>
                  </div>
                  <span className="gd-meta">{g.minutes} min</span>
                </Link>
              </li>
            ))}
          </ol>
          <aside className="gd-side">
            <Link href="/tools">
              <b>Free tools</b>
              <span>Citation generator, checker and converters. No account.</span>
            </Link>
            <Link href="/styles">
              <b>Citation styles</b>
              <span>APA, MLA, Chicago and 9 more, with examples for every source type.</span>
            </Link>
            <Link href="/compare">
              <b>Compare</b>
              <span>How Citexiv fits next to the tools you already use.</span>
            </Link>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
