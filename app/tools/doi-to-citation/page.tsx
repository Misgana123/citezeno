import { Converter } from '@/components/tools/Converter';
import { ToolPage } from '@/components/tools/ToolPage';
import { pageMeta } from '@/lib/seo';

const DESCRIPTION = 'Free DOI to citation converter: paste DOIs and get a formatted reference list in APA, MLA, Chicago, Harvard, IEEE and 7 more styles.';

export const metadata = pageMeta({ title: 'DOI to citation', description: DESCRIPTION, path: '/tools/doi-to-citation' });

export default function DoiToCitationPage() {
  return (
    <ToolPage name="DOI to citation" path="/tools/doi-to-citation" title="DOI to citation" lede="Paste DOIs, one per line, and get a formatted reference list in any of 12 styles. Each DOI is looked up in Crossref." description={DESCRIPTION}>
      <Converter mode="doi" />
    </ToolPage>
  );
}
