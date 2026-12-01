import { describe, expect, it } from 'vitest';
import { canonicalHost, parseHosts, redirectHost, twin } from '@/lib/hosts';

const canon = 'citexiv.com';
const old = parseHosts('citezeno.com, www.citezeno.com');
const go = (host: string, path = '/pricing') => redirectHost({ host, path, canon, old });

describe('site address', () => {
  it('reads the canonical host from BETTER_AUTH_URL, ignoring localhost', () => {
    expect(canonicalHost('https://citexiv.com')).toBe('citexiv.com');
    expect(canonicalHost('http://localhost:3000')).toBeNull();
    expect(canonicalHost(undefined)).toBeNull();
    expect(canonicalHost('not a url')).toBeNull();
    expect(twin('citexiv.com')).toBe('www.citexiv.com');
    expect(twin('www.citexiv.com')).toBe('citexiv.com');
  });

  it('parses REDIRECT_HOSTS', () => {
    expect(parseHosts(' Citezeno.com,www.citezeno.com  other.org ')).toEqual(['citezeno.com', 'www.citezeno.com', 'other.org']);
    expect(parseHosts(undefined)).toEqual([]);
  });

  it('serves the canonical host as is', () => {
    expect(go('citexiv.com')).toBeNull();
    expect(go('CITEXIV.com')).toBeNull();
  });

  it('sends the www twin to the canonical host, but not API calls', () => {
    expect(go('www.citexiv.com')).toBe(canon);
    expect(go('www.citexiv.com', '/api/auth/callback/google')).toBeNull();
  });

  it('moves old domains entirely, API included', () => {
    expect(go('citezeno.com')).toBe(canon);
    expect(go('www.citezeno.com', '/styles/apa')).toBe(canon);
    expect(go('citezeno.com', '/api/auth/polar/webhooks')).toBe(canon);
  });

  it('keeps search engine verification files on every host', () => {
    expect(go('citezeno.com', '/googlee411decaea51c7b1.html')).toBeNull();
    expect(go('citezeno.com', '/BingSiteAuth.xml')).toBeNull();
  });

  it('leaves unknown hosts and local development alone', () => {
    expect(go('citexiv-git-branch.vercel.app')).toBeNull();
    expect(redirectHost({ host: 'citezeno.com', path: '/', canon: null, old })).toBeNull();
  });
});
