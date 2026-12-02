import Link from 'next/link';
import { Icon, type IconName } from '@/components/Icon';
import { JsonLd } from '@/components/JsonLd';
import { Footer, Nav } from '@/components/Nav';
import { MoreBand } from '@/components/tools/ToolPage';
import '@/components/tools/tools.css';
import { breadcrumbLd, pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Free citation tools: generator, checker and converters',
  description: 'Free citation tools that check before they cite: a generator for 12 styles, a citation checker, DOI to citation and a BibTeX converter. No account.',
  path: '/tools',
});

const TOOLS: { href: string; name: string; text: string; icon: IconName }[] = [
  { href: '/styles/apa#cite', name: 'Citation generator', text: 'A DOI, ISBN, Wikipedia link or title in; a reference and in-text citation out, in any of 12 styles.', icon: 'quote' },
  { href: '/tools/citation-checker', name: 'Citation checker', text: 'Paste a reference list and see which sources are real, which details are off, and which were retracted.', icon: 'shield' },
  { href: '/tools/doi-to-citation', name: 'DOI to citation', text: 'Turn a list of DOIs into a formatted reference list in one go.', icon: 'link' },
  { href: '/tools/bibtex-converter', name: 'BibTeX converter', text: 'Paste BibTeX from Zotero, Mendeley or Google Scholar and get APA, MLA, Chicago or another style.', icon: 'swap' },
];

export default function ToolsPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Free tools', '/tools']])} />
      <Nav />
      <main className="wrap page">
        <header className="t-head">
          <span className="kicker">Free tools</span>
          <h1 className="h2">Citation tools that check before they cite</h1>
          <p className="lede">Every reference comes from a real record in Crossref, OpenAlex, Open Library or Wikipedia. No account, nothing to install.</p>
        </header>
        <div className="th-grid">
          {TOOLS.map((t) => (
            <Link key={t.href} href={t.href}>
              <span className="th-ic">
                <Icon name={t.icon} />
              </span>
              <h2>{t.name}</h2>
              <p>{t.text}</p>
              <span className="th-go">
                <span className="t-free">
                  <i /> Free · no account
                </span>
                <Icon name="arrow" />
              </span>
            </Link>
          ))}
        </div>
        <MoreBand />
      </main>
      <Footer />
    </>
  );
}
