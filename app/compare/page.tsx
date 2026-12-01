import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { Footer, Nav } from '@/components/Nav';
import '@/components/guides/guides.css';
import { COMPARISONS } from '@/lib/compare';
import { breadcrumbLd, pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Compare Citexiv with other research tools',
  description: 'How Citexiv compares with Elicit, Consensus, Perplexity, SciSpace and Zotero, and what its cited answers, reader and citation tools add.',
  path: '/compare',
});

/* The comparisons index, in the guides' list design. */
export default function ComparePage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Compare', '/compare']])} />
      <Nav />
      <main className="wrap page">
        <header className="gd-head">
          <span className="kicker">Compare</span>
          <h1 className="h2">
            Citexiv next to <em className="h2-em">the tools you know.</em>
          </h1>
          <p className="lede">What Citexiv does, and where it fits alongside other research tools.</p>
        </header>
        <div className="gd-index">
          <ol className="gd-list">
            {COMPARISONS.map((x, i) => (
              <li key={x.slug}>
                <Link href={`/compare/${x.slug}`}>
                  <span className="gd-n">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h2>{x.title}</h2>
                    <p>{x.description}</p>
                  </div>
                  <span className="gd-meta">Compare</span>
                </Link>
              </li>
            ))}
          </ol>
          <aside className="gd-side">
            <Link href="/research-assistant">
              <b>Research assistant</b>
              <span>Answers with every claim linked to a real source.</span>
            </Link>
            <Link href="/guides">
              <b>Guides</b>
              <span>Literature reviews, reading papers and citing AI tools.</span>
            </Link>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
