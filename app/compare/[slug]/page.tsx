import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/Icon';
import { JsonLd } from '@/components/JsonLd';
import { Footer, Nav } from '@/components/Nav';
import { CitePage } from '@/components/tools/CitePage';
import '@/components/guides/guides.css';
import { COMPARISONS, comparison } from '@/lib/compare';
import { PAGE_UPDATED, abs, breadcrumbLd, pageMeta } from '@/lib/seo';

/* One comparison (design 10A): what Citexiv does, in a table, then a verdict.
   The other tool gets one neutral line, never claims that could go stale. */

export const dynamicParams = false;
export function generateStaticParams() {
  return COMPARISONS.map((x) => ({ slug: x.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const x = comparison((await params).slug);
  return x ? pageMeta({ title: x.title, description: x.description, path: `/compare/${x.slug}` }) : {};
}

export default async function ComparisonPage({ params }: Props) {
  const x = comparison((await params).slug);
  if (!x) notFound();
  const others = COMPARISONS.filter((o) => o.slug !== x.slug);
  return (
    <>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Compare', '/compare'], [x.title, `/compare/${x.slug}`]])} />
      <Nav />
      <main className="wrap page">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/compare">Compare</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{x.title}</span>
        </nav>
        <header className="gd-head">
          <span className="kicker">Compare</span>
          <h1 className="h2">{x.title}</h1>
          <p className="lede">
            {x.about} Citexiv is a research platform where every claim links to a real source: it searches, reads, answers and cites in one place.
          </p>
        </header>
        <table className="cp-table">
          <thead>
            <tr>
              <th scope="col">What Citexiv does</th>
              <th scope="col">What it means for you</th>
            </tr>
          </thead>
          <tbody>
            {x.rows.map(([what, why]) => (
              <tr key={what}>
                <td>
                  <span className="cp-what">
                    <Icon name="check" />
                    {what}
                  </span>
                </td>
                <td>{why}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <section className="cp-verdict" aria-labelledby="verdict">
          <div>
            <h2 id="verdict">Which should you choose?</h2>
            <p>
              Choose Citexiv if you want answers you can check, a reader that shows its passages and citations in any style, all in one place. If you mainly need {x.bestFor}, {x.other} is built for that, and the two can work side by side.
            </p>
          </div>
          <Link className="btn btn-thread" href="/sign-up">
            Try Citexiv <Icon name="arrow" />
          </Link>
        </section>
        <CitePage title={x.title} url={abs(`/compare/${x.slug}`)} updated={PAGE_UPDATED.guides} />
        <p className="small cp-other">
          More comparisons:{' '}
          {others.map((o) => (
            <Link key={o.slug} href={`/compare/${o.slug}`}>
              {o.title}
            </Link>
          ))}
        </p>
      </main>
      <Footer />
    </>
  );
}
