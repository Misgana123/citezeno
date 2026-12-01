import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { JetBrains_Mono, Newsreader, Schibsted_Grotesk } from 'next/font/google';
import { LazyPalette } from '@/components/LazyPalette';
import { ConfirmHost } from '@/components/confirm';
import { Toaster } from '@/components/toast';
import { SITE } from '@/lib/seo';
import { siteURL } from '@/lib/site';
import './globals.css';
import './studio.css';
import './site.css';
/* the app's own stylesheets load only in the app: app/app-styles.ts */

/* Only the UI face is preloaded: it sets most text above the fold. The serif and mono
   (headline accents, labels) load as they're used and swap in, so they don't compete
   with the page's own files on a slow connection. */
const ui = Schibsted_Grotesk({ subsets: ['latin'], variable: '--font-ui', display: 'swap' });
const read = Newsreader({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-read', display: 'swap', preload: false });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap', preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteURL),
  title: { default: 'Citexiv: the AI research assistant that cites real sources', template: '%s · Citexiv' },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: SITE.keywords,
  authors: [{ name: SITE.name, url: siteURL }],
  creator: SITE.name,
  publisher: SITE.name,
  category: 'education',
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    title: `${SITE.name}: ${SITE.tagline}`,
    description: SITE.description,
    locale: 'en_US',
  },
  twitter: { card: 'summary_large_image', title: `${SITE.name}: ${SITE.tagline}`, description: SITE.description },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  formatDetection: { telephone: false, email: false, address: false },
  // Search Console / Bing Webmaster → ownership verification → HTML meta tag → paste the content value
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } } : {}),
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#133a63' },
    { media: '(prefers-color-scheme: dark)', color: '#0a1a2d' },
  ],
};

/* Applied before paint so the theme never flashes. */
const themeScript = `(function(){try{var t=localStorage.getItem('cz:theme');if(t&&t.charAt(0)=='"')t=JSON.parse(t);if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning className={`${ui.variable} ${read.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        {children}
        <LazyPalette />
        <Toaster />
        <ConfirmHost />
        {/* visits and real-user page speed (Vercel Web Analytics and Speed Insights; no cookies) */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
