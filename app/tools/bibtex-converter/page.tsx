import { Converter } from '@/components/tools/Converter';
import { ToolPage } from '@/components/tools/ToolPage';
import { pageMeta } from '@/lib/seo';

const DESCRIPTION = 'Free BibTeX converter: paste BibTeX entries and get references in APA, MLA, Chicago, Harvard, IEEE or 7 more styles, ready to copy or download.';

export const metadata = pageMeta({ title: 'BibTeX converter', description: DESCRIPTION, path: '/tools/bibtex-converter' });

export default function BibtexConverterPage() {
  return (
    <ToolPage name="BibTeX converter" path="/tools/bibtex-converter" title="BibTeX converter" lede="Paste BibTeX from Zotero, Mendeley or Google Scholar and get a formatted reference list in any of 12 styles." description={DESCRIPTION}>
      <Converter mode="bibtex" />
    </ToolPage>
  );
}
