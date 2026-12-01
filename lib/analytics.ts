/* Vercel Web Analytics (enabled in the Vercel dashboard; no cookies, no keys).
   Page views and speed are counted by <Analytics /> and <SpeedInsights /> in
   app/layout.tsx; this sends the few events counted on the server. Custom events
   need a Vercel Pro plan: on Hobby they're dropped. Off the Vercel platform
   (local, tests) nothing is sent. */
export async function trackEvent(name: string, props?: Record<string, string | number | boolean | null>) {
  if (!process.env.VERCEL) return;
  try {
    const { track } = await import('@vercel/analytics/server');
    await track(name, props);
  } catch (e) {
    console.warn('[citexiv] analytics: event failed', name, (e as Error)?.message);
  }
}
