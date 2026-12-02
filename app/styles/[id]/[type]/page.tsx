import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { CSSProperties } from 'react';
import { Icon } from '@/components/Icon';
import { JsonLd } from '@/components/JsonLd';
import { Footer, Nav } from '@/components/Nav';
import { CitePage } from '@/components/tools/CitePage';
import { CiteQuick } from '@/components/tools/CiteQuick';
import '@/components/tools/tools.css';
import { FIELD_LABEL, fieldsOf, pattern, patternRules, type Field, type PatternKind } from '@/lib/cite/pattern';
import { abs, articleLd, breadcrumbLd, pageMeta, sourceGuideDescription } from '@/lib/seo';
import { SOURCE_GUIDES, sourceGuide } from '@/lib/source-guides';
import { STYLE_GUIDES, STYLE_GUIDES_UPDATED } from '@/lib/style-guides';
import { ORDER, STYLES, plain, specimen } from '@/lib/styles';

/* One page per citation style and source type (/styles/apa/journal-article),
   built at deploy time. The pattern, its rules and the examples all come from
   the style engine, so they always agree with each other and with the generator. */

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(STYLE_GUIDES).flatMap((id) => SOURCE_GUIDES.map((sg) => ({ id, type: sg.slug })));
}

type Props = { params: Promise<{ id: string; type: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, type } = await params;
  const g = STYLE_GUIDES[id];
  const sg = sourceGuide(type);
  if (!g || !sg) return {};
  return pageMeta({
    title: `How to cite ${sg.article} ${sg.noun} in ${g.label}`,
    description: sourceGuideDescription(g.label, sg.noun, sg.article),
    path: `/styles/${id}/${type}`,
    ogType: 'article',
    image: `/styles/${id}/opengraph-image`,
  });
}

const COLOR: Record<Field, string> = {
  author: '#2f6f9f', year: '#c58a12', title: '#7a5aa8', container: '#2e7d5b', volume: '#6b7686', issue: '#6b7686', pages: '#6b7686',
  doi: '#b4472f', publisher: '#2e7d5b', place: '#6b7686', site: '#2e7d5b', url: '#b4472f', institution: '#2e7d5b', number: '#6b7686', version: '#6b7686',
};

/* "the author, the year, the article title, …" in the style's own order */
function partsPhrase(fields: Field[], titleNoun: string, type: string) {
  const word: Record<Field, string> = {
    author: 'the authors', year: 'the year', title: `the ${titleNoun}`, container: CONTAINER_WORD[type] || 'the journal name', volume: 'the volume', issue: 'the issue', pages: 'the pages',
    doi: 'the DOI', publisher: 'the publisher', place: 'the city', site: 'the site name', url: 'the link', institution: 'the university', number: 'the number', version: 'the version',
  };
  const w = fields.map((f) => word[f]);
  return w.length > 1 ? `${w.slice(0, -1).join(', ')} and ${w.at(-1)}` : w[0] || '';
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/* what the container is called for each type */
const CONTAINER: Partial<Record<string, string>> = { article: 'Journal', chapter: 'Book title', proceedings: 'Proceedings', preprint: 'Server' };
const CONTAINER_WORD: Partial<Record<string, string>> = { chapter: 'the book title', proceedings: 'the proceedings', preprint: 'the server' };

export default async function SourceTypePage({ params }: Props) {
  const { id, type } = await params;
  const g = STYLE_GUIDES[id];
  const st = STYLES[id];
  const sg = sourceGuide(type);
  if (!g || !st || !sg) notFound();

  // a Wikipedia entry and any other web page are both 'web' sources, but follow different patterns
  const kind: PatternKind = sg.slug === 'website' ? 'webpage' : sg.type;
  const parts = pattern(id, kind);
  const fields = fieldsOf(parts);
  const rules = patternRules(id, kind, sg.titleNoun);
  const caseRule = sg.type === 'article' || sg.type === 'book' ? g.rules.find((r) => /sentence case|title case|headline/i.test(r)) : undefined;
  const examples = sg.examples.map((e) => ({ label: e.label, ...specimen(id, e.source) }));
  const path = `/styles/${id}/${type}`;
  const others = ORDER.filter((x) => x !== id && STYLE_GUIDES[x]);

  const inTextIntro =
    st.family === 'author-date'
      ? kind === 'web'
        ? `Wikipedia articles have no author, so the in-text citation uses the title instead: ${plain(examples[0].inText)}.`
        : `In your text, ${sg.article} ${sg.noun} looks like this: ${plain(examples[0].inText)}.` +
          (examples[1] ? ` With two authors: ${plain(examples[1].inText)}.` : '') +
          (examples[2] ? ` With three or more: ${plain(examples[2].inText)}.` : '')
      : st.family === 'numeric'
        ? `In your text, mark each source with its number, like ${plain(examples[0].inText)} for the first one you cite. The reference list is numbered in the same order.`
        : `${cap(sg.plural)} are cited in footnotes. The first note gives the full details, like this: ${plain(examples[0].inText)} Later notes can use a short form with the surname and a short title.`;

  return (
    <>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Citation styles', '/styles'], [g.label, `/styles/${id}`], [cap(sg.noun), path]])} />
      <JsonLd data={articleLd({ title: `How to cite ${sg.article} ${sg.noun} in ${g.label}`, description: sourceGuideDescription(g.label, sg.noun, sg.article), path, updated: STYLE_GUIDES_UPDATED, section: g.label })} />
      <Nav />
      <main className="wrap page sg">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/styles">Citation styles</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/styles/${id}`}>{g.label}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{cap(sg.noun)}</span>
        </nav>

        <header className="sg-head">
          <h1 className="h2">
            How to cite {sg.article} {sg.noun} in {g.label}
          </h1>
          <p className="lede">
            {cap(sg.article)} {sg.noun} reference in {g.label} gives {partsPhrase(fields, sg.titleNoun, sg.type)}
            {kind === 'web' ? ', plus the dates' : ''}. {sg.tip}
          </p>
        </header>

        <section className="tp-formula" aria-label="The pattern">
          <span className="kicker">The pattern</span>
          <p className="tp-f">
            {parts.map((p, i) =>
              p.field ? (
                <span key={i} className="tp-t" style={{ '--c': COLOR[p.field] } as CSSProperties} dangerouslySetInnerHTML={{ __html: p.html }} />
              ) : (
                <span key={i} dangerouslySetInnerHTML={{ __html: p.html }} />
              ),
            )}
          </p>
          <div className="tp-legend">
            {fields.map((f) => (
              <span key={f} style={{ '--c': COLOR[f] } as CSSProperties}>
                {f === 'container' ? CONTAINER[sg.type] || FIELD_LABEL[f] : f === 'publisher' && sg.type === 'dataset' ? 'Repository' : f === 'number' && sg.type === 'preprint' ? 'Identifier' : FIELD_LABEL[f]}
              </span>
            ))}
          </div>
          {kind !== 'webpage' && <CiteQuick styleId={id} noun={kind === 'web' ? 'article' : sg.noun} placeholder={sg.type === 'book' ? 'Paste an ISBN or a book title' : kind === 'web' ? 'Paste a Wikipedia link' : `Paste a DOI or the ${sg.noun}’s title`} />}
        </section>

        <section className="sg-sec" style={{ marginTop: 44 }}>
          <h2 className="h3">
            {cap(sg.noun)} examples in {g.label}
          </h2>
          <div className="tp-ex">
            {examples.map((ex) => (
              <article key={ex.label} className="gcard">
                <header>
                  <b>{ex.label}</b>
                </header>
                <p className="gcard-ref" dangerouslySetInnerHTML={{ __html: ex.entry }} />
                <p className="gcard-in">
                  <span>{ex.inTextLabel}</span>
                  <span dangerouslySetInnerHTML={{ __html: st.marker === 'sup' && st.family === 'numeric' ? `claim<sup>${ex.inText}</sup>` : ex.inText }} />
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="sg-grid" style={{ marginTop: 44 }}>
          <div className="sg-sec">
            <h2 className="h3">
              Citing {sg.article} {sg.noun} in your text
            </h2>
            <p className="sg-p">{inTextIntro}</p>
            <h2 className="h3" style={{ marginTop: 28 }}>
              Rules for {sg.plural}
            </h2>
            <ul className="sg-rules">
              {rules.map((r) => (
                <li key={r}>
                  <Icon name="check" /> {r}
                </li>
              ))}
              {caseRule && (
                <li>
                  <Icon name="check" /> {caseRule} The generator keeps titles as the publisher wrote them, so check the capitals.
                </li>
              )}
            </ul>
          </div>
          <aside className="sg-cta">
            <h2 className="h3">Other source types in {g.label}</h2>
            <div className="tp-types">
              {SOURCE_GUIDES.map((x) => (
                <Link key={x.slug} href={`/styles/${id}/${x.slug}`} aria-current={x.slug === sg.slug ? 'page' : undefined}>
                  {cap(x.noun)}
                </Link>
              ))}
            </div>
            <h2 className="h3">
              {cap(sg.article)} {sg.noun} in other styles
            </h2>
            <div className="tp-types">
              {others.map((x) => (
                <Link key={x} href={`/styles/${x}/${sg.slug}`}>
                  {STYLE_GUIDES[x].label}
                </Link>
              ))}
            </div>
          </aside>
        </section>
        <div style={{ maxWidth: 760 }}>
          <CitePage title={`How to cite ${sg.article} ${sg.noun} in ${g.label}`} url={abs(path)} updated={STYLE_GUIDES_UPDATED} />
        </div>
      </main>
      <Footer />
    </>
  );
}
