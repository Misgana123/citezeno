import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { JsonLd } from '@/components/JsonLd';
import { Footer, Nav } from '@/components/Nav';
import { breadcrumbLd, toolLd } from '@/lib/seo';
import './tools.css';

/* The frame every free tool page shares: kicker, heading, intro, the tool, and
   the pointer to the research assistant for whole drafts. */
export function ToolPage(o: { name: string; path: string; title: string; lede: string; description: string; children: ReactNode }) {
  return (
    <>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Free tools', '/tools'], [o.name, o.path]])} />
      <JsonLd data={toolLd({ name: o.name, description: o.description, path: o.path })} />
      <Nav />
      <main className="wrap page">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/tools">Free tools</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{o.name}</span>
        </nav>
        <header className="t-head">
          <span className="kicker">Free tool</span>
          <h1 className="h2">{o.title}</h1>
          <p className="lede">{o.lede}</p>
        </header>
        {o.children}
        <MoreBand />
      </main>
      <Footer />
    </>
  );
}

export function MoreBand() {
  return (
    <div className="t-more">
      <div>
        <b>Need sources for a whole draft?</b>
        <p>The research assistant finds real papers for every claim and writes the citations for you.</p>
      </div>
      <Link className="btn btn-thread" href="/research-assistant">
        See the assistant <Icon name="arrow" />
      </Link>
    </div>
  );
}
