import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DocBlocks } from '@/components/docs/DocBlocks';
import { JsonLd } from '@/components/JsonLd';
import { Footer, Nav } from '@/components/Nav';
import { CitePage } from '@/components/tools/CitePage';
import { CiteQuick } from '@/components/tools/CiteQuick';
import '@/components/tools/tools.css';
import '@/app/docs/docs.css';
import '@/components/guides/guides.css';
import { GUIDES, guide } from '@/lib/guides';
import { abs, articleLd, breadcrumbLd, pageMeta } from '@/lib/seo';

/* One guide (design 9B): a centred long read with its key takeaways. */

export const dynamicParams = false;
export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = guide((await params).slug);
  return g ? pageMeta({ title: g.title, description: g.summary, path: `/guides/${g.slug}`, ogType: 'article' }) : {};
}

const dateLabel = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default async function GuidePage({ params }: Props) {
  const g = guide((await params).slug);
  if (!g) notFound();
  const path = `/guides/${g.slug}`;
  const others = GUIDES.filter((x) => x.slug !== g.slug);
  return (
    <>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Guides', '/guides'], [g.title, path]])} />
      <JsonLd data={articleLd({ title: g.title, description: g.summary, path, updated: g.updated, section: g.topic })} />
      <Nav />
      <main className="wrap page">
        <article className="gd-art">
          <span className="kicker">Guide · {g.topic}</span>
          <h1>{g.title}</h1>
          <div className="gd-by">
            <i>CX</i>
            <span>
              Citexiv team · Updated {dateLabel(g.updated)} · {g.minutes} min read
            </span>
          </div>
          <section className="gd-take" aria-labelledby="take">
            <h2 id="take">Key takeaways</h2>
            <ul>
              {g.takeaways.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
          <DocBlocks blocks={g.blocks} />
          <div className="gd-tool">
            <span className="lab">Cite a source in APA</span>
            <CiteQuick styleId="apa" noun="source" placeholder="Paste a DOI, an ISBN or a title" />
          </div>
          <CitePage title={g.title} url={abs(`/guides/${g.slug}`)} updated={g.updated} />
          <nav className="gd-more" aria-label="More guides">
            <span className="kicker">More guides</span>
            <ul>
              {others.map((x) => (
                <li key={x.slug}>
                  <Link href={`/guides/${x.slug}`}>{x.title}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </article>
      </main>
      <Footer />
    </>
  );
}
