import { getSessionCookie } from 'better-auth/cookies';
import { NextResponse, type NextRequest } from 'next/server';
import { canonicalHost, parseHosts, redirectHost } from '@/lib/hosts';

/* the site's one address (see lib/hosts.ts) */
const CANON = canonicalHost(process.env.BETTER_AUTH_URL);
const OLD_HOSTS = parseHosts(process.env.REDIRECT_HOSTS);

/* The signed-in app lives under /app. */
const PROTECTED = ['/app', '/billing', '/admin'];

export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // www twin and old domains → the canonical host, same path and query
  const to = redirectHost({ host: req.headers.get('host') || '', path, canon: CANON, old: OLD_HOSTS });
  if (to) return NextResponse.redirect(new URL(path + req.nextUrl.search, `https://${to}`), 308);

  // A fast, cookie-only gate. Pages still check the session properly on the
  // server; this just saves a round trip for visitors who are clearly signed out.
  if (PROTECTED.some((p) => path === p || path.startsWith(p + '/')) && !getSessionCookie(req)) {
    const url = new URL('/sign-in', req.url);
    // the query comes along, so a link like /app/chat?settings=usage still opens Settings after signing in
    url.searchParams.set('next', path + req.nextUrl.search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg).*)'] };
