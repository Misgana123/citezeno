import type { MetadataRoute } from 'next';
import { siteURL } from '@/lib/site';

/* the signed-in app, accounts and private share links stay out of every index */
export const PRIVATE_PATHS = ['/api/', '/app/', '/admin', '/billing/', '/s/', '/sign-in', '/forgot-password', '/reset-password', '/verify-email', '/two-factor'];

/* AI search and assistant crawlers are welcome on the public site, so Citexiv
   can be found and cited in ChatGPT, Claude, Perplexity, Gemini and Copilot
   answers. They're named so the choice is explicit; a crawler with its own
   group ignores the * group, so each gets the same private paths. */
export const AI_CRAWLERS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot', 'meta-externalagent',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE_PATHS },
      { userAgent: AI_CRAWLERS, allow: '/', disallow: PRIVATE_PATHS },
    ],
    sitemap: [`${siteURL}/sitemap.xml`, `${siteURL}/papers/sitemap.xml`],
    host: siteURL,
  };
}
