import { cheatSheetPdf } from '@/lib/cite/cheatsheet';
import { STYLE_GUIDES } from '@/lib/style-guides';

/* The printable cheat sheet for a style (/styles/apa/cheat-sheet.pdf), built at deploy time. */
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(STYLE_GUIDES).map((id) => ({ id }));

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const g = STYLE_GUIDES[id];
  if (!g) return new Response('Not found', { status: 404 });
  const bytes = await cheatSheetPdf(id, g);
  return new Response(bytes as unknown as BodyInit, {
    headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="citexiv-${id}-cheat-sheet.pdf"`, 'Cache-Control': 'public, max-age=86400' },
  });
}
