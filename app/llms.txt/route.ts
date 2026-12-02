import { llmsText } from '@/lib/llms';

/* /llms.txt for AI assistants (see lib/llms.ts). */
export const dynamic = 'force-static';

export function GET() {
  return new Response(llmsText(), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
