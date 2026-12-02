import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { JsonLd } from '@/components/JsonLd';
import { Footer, Nav } from '@/components/Nav';
import { PaperCite, type CiteRow } from '@/components/papers/public/PaperCite';
import '@/components/papers/public/paper-page.css';
import { renderList } from '@/lib/cite/list';
import { pool } from '@/lib/db';
import { localCopyConfig } from '@/lib/papers/local/config';
import { publicPaper, relatedPublic } from '@/lib/papers/local/public';
import { TYPE_LABEL, authorLine, indexable, mergeSource, openAbstract, paperLd, paperPath, paperToSource } from '@/lib/papers/public-page';
import { subjectLabel } from '@/lib/papers/subjects';
import { abs, breadcrumbLd, pageMeta } from '@/lib/seo';
import { crossrefDOIRecord } from '@/lib/sources';
import { ORDER, STYLES } from '@/lib/styles';

/* A public page for each paper in our own copy (/papers/openalex/W2741809807):
   how to cite it in every style, its abstract when the licence allows, and
   related papers. Built on first visit and kept for a day. Visitors never
   cause calls to the paid paper providers: the record comes from our copy and
   the fuller citation details from Crossref, which is free. Only papers that
   pass the quality gate (lib/papers/public-page.ts) are offered to search engines. */

export const revalidate = 86400;
export const dynamicParams = true;
export const generateStaticParams = async () => [];

type Props = { params: Promise<{ provider: string; pid: string }> };

const load = cache(async (provider: string, pid: string) => {
  if (!localCopyConfig().enabled || !/^[a-z]{2,20}$/.test(provider) || !pid || pid.length > 200) return null;
  let id: string;
  try {
    id = `${provider}:${decodeURIComponent(pid)}`;
  } catch {
    return null;
  }
  const paper = await publicPaper(pool, id).catch(() => null);
  if (!paper) return null;
  const cr = paper.doi ? await crossrefDOIRecord(paper.doi).catch(() => null) : null;
  const source = mergeSource(paperToSource(paper), cr?.source);
  return { paper, source, retracted: paper.isRetracted || !!cr?.notices.some((n) => n.kind === 'retraction' && !/notice for another/.test(n.label)) };
});

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { provider, pid } = await params;
  const d = await load(provider, pid);
  if (!d) return {};
  const { paper, source } = d;
  const who = paper.authors[0] ? `${paper.authors[0].name}${paper.authors.length > 1 ? ' et al.' : ''}` : '';
  const meta = [who, source.year].filter(Boolean).join(', ');
  return pageMeta({
    title: `${clip(source.title, 70)}: cite in APA, MLA, Chicago`,
    description: clip(`How to cite “${source.title}”${meta ? ` (${meta})` : ''} in APA, MLA, Chicago, Harvard, IEEE and 7 more styles, with BibTeX and RIS.`, 160),
    path: paperPath(paper.id) || '/',
    ogType: 'article',
    noindex: d.retracted || !indexable(paper),
  });
}

export default async function PaperPage({ params }: Props) {
  const { provider, pid } = await params;
  const d = await load(provider, pid);
  if (!d) notFound();
  const { paper, source, retracted } = d;
  const path = paperPath(paper.id)!;
  const abstract = openAbstract(paper);
  const related = await relatedPublic(pool, paper).catch(() => []);
  const rows: CiteRow[] = ORDER.map((id) => {
    const e = renderList(id, [source]).entries[0];
    return { id, label: id === 'chicagoad' ? 'Chicago (author-date)' : id === 'chicago' ? 'Chicago (notes)' : `${STYLES[id].name}`, html: e.html, text: e.text };
  });
  const kind = [TYPE_LABEL[source.type], source.year].filter(Boolean).join(' · ');
  const subject = subjectLabel(paper.subject);
  const file = (source.doi || paper.id).replace(/[^\w.-]+/g, '-').slice(0, 60);

  return (
    <>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Papers', '/paper-search'], [clip(source.title, 80), path]])} />
      <JsonLd data={paperLd(paper, source, abs(path))} />
      <Nav />
      <main className="wrap page">
        <article className="pp">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/paper-search">Papers</Link>
            {subject && (
              <>
                <span aria-hidden="true">/</span>
                <span>{subject}</span>
              </>
            )}
          </nav>
          <span className="kicker">{kind}</span>
          <h1 className="pp-title">{source.title}</h1>
          <div className="pp-meta">
            {paper.authors.length > 0 && (
              <span>
                <b>{authorLine(paper)}</b>
              </span>
            )}
            {source.container && <span>{source.container}</span>}
            {paper.citedByCount > 0 && <span>Cited by {paper.citedByCount.toLocaleString('en-US')}</span>}
            {source.doi && (
              <a href={`https://doi.org/${source.doi}`} target="_blank" rel="noopener noreferrer">
                doi:{source.doi}
              </a>
            )}
          </div>

          {retracted && (
            <p className="pp-warn" role="note">
              <b>This paper has been retracted.</b> Check the publisher’s notice before you cite it.
            </p>
          )}

          <nav className="pp-seg" aria-label="On this page">
            <a href="#cite">Cite</a>
            {abstract && <a href="#abstract">Abstract</a>}
            {related.length > 0 && <a href="#related">Related</a>}
          </nav>

          <section id="cite" aria-labelledby="cite-h">
            <h2 className="h3" id="cite-h">
              How to cite this paper
            </h2>
            <PaperCite rows={rows} source={source} file={file} />
            <p className="pp-note">
              Generated from the publisher’s record. Check the details against the paper, and see the <Link href="/styles">style guides</Link> for the rules.
            </p>
          </section>

          {abstract && (
            <section id="abstract" className="pp-abs" aria-labelledby="abs-h">
              <h2 className="h3" id="abs-h">
                Abstract
              </h2>
              <p>{abstract}</p>
              {paper.license && <p className="pp-lic">Shared under {paper.license.toUpperCase()}.</p>}
            </section>
          )}

          <div className="hero-cta pp-cta">
            <Link className="btn btn-thread" href={`/app/read/${encodeURIComponent(paper.id)}?ask=1`}>
              Ask this paper
            </Link>
            <Link className="btn btn-ghost" href={`/app/read/${encodeURIComponent(paper.id)}`}>
              Open in the reader
            </Link>
          </div>

          {related.length > 0 && (
            <section id="related" className="pp-rel" aria-labelledby="rel-h">
              <h2 className="h3" id="rel-h">
                Related papers
              </h2>
              <ul>
                {related.map((r) => (
                  <li key={r.id}>
                    <Link href={paperPath(r.id)!}>{r.title}</Link>
                    <small>{[authorLine(r, 3), r.year, r.source].filter(Boolean).join(' · ')}</small>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
      </main>
      <Footer />
    </>
  );
}
