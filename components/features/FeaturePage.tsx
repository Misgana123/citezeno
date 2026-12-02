import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { JsonLd } from '@/components/JsonLd';
import { Footer, Nav } from '@/components/Nav';
import { FEATURES, feature, type FeatureKey } from '@/lib/features';
import { breadcrumbLd, faqLd, pageMeta } from '@/lib/seo';
import { FeatureMock } from './mocks';
import './features.css';

/* One public feature page (design 6A): hero, the product, how it works, what
   you can do, questions, the other features and a call to action. */

export const featureMeta = (slug: FeatureKey) => {
  const f = feature(slug);
  return pageMeta({ title: f.title, description: f.description, path: `/${slug}` });
};

export function FeaturePage({ slug }: { slug: FeatureKey }) {
  const f = feature(slug);
  const others = FEATURES.filter((x) => x.slug !== slug);
  return (
    <>
      <JsonLd data={breadcrumbLd([['Home', '/'], [f.name, `/${slug}`]])} />
      <JsonLd data={faqLd(f.faq)} />
      <Nav />
      <main className="wrap page">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{f.name}</span>
        </nav>

        <header className="fa-hero">
          <span className="kicker">{f.kicker}</span>
          <h1>
            {f.h1[0]} <em>{f.h1[1]}</em>
          </h1>
          <p className="lede">{f.lede}</p>
          <div className="fa-cta">
            <Link className="btn btn-thread" href="/sign-up">
              {f.cta} <Icon name="arrow" />
            </Link>
            <a className="btn btn-ghost" href="#how">
              See how it works
            </a>
          </div>
          <ul className="fa-facts">
            {f.facts.map((x) => (
              <li key={x}>
                <Icon name="check" /> {x}
              </li>
            ))}
          </ul>
        </header>

        <div className="fa-stage">
          <FeatureMock slug={slug} />
        </div>

        <section className="fa-sec" id="how" aria-labelledby="how-title">
          <div className="fa-head">
            <div>
              <span className="kicker">How it works</span>
              <h2 className="h2" id="how-title">
                {f.how.lead} <em className="h2-em">{f.how.tail}</em>
              </h2>
            </div>
            <p>{f.how.text}</p>
          </div>
          <ol className="fa-steps">
            {f.how.steps.map(([t, x], i) => (
              <li key={t}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <h3>{t}</h3>
                <p>{x}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="fa-sec" aria-labelledby="can-title">
          <div className="fa-head">
            <div>
              <span className="kicker">What you can do</span>
              <h2 className="h2" id="can-title">
                {f.can.lead} <em className="h2-em">{f.can.tail}</em>
              </h2>
            </div>
          </div>
          <div className="fa-grid">
            {f.can.items.map(([icon, t, x]) => (
              <div key={t}>
                <span className="ic">
                  <Icon name={icon} />
                </span>
                <h3>{t}</h3>
                <p>{x}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="fa-sec" aria-labelledby="faq-title">
          <h2 className="h2" id="faq-title" style={{ textAlign: 'center', marginBottom: 24 }}>
            Questions, answered
          </h2>
          <div className="faq fa-faq">
            {f.faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
          <p className="small" style={{ textAlign: 'center', marginTop: 28 }}>
            More from Citexiv
          </p>
          <nav className="fa-rel" aria-label="More from Citexiv">
            {others.map((x) => (
              <Link key={x.slug} href={`/${x.slug}`}>
                {x.name}
              </Link>
            ))}
          </nav>
        </section>

        <div className="fa-band">
          <div>
            <h2>{f.band[0]}</h2>
            <p>{f.band[1]}</p>
          </div>
          <Link className="btn btn-thread" href="/sign-up">
            Get started <Icon name="arrow" />
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
