import { Converter } from '@/components/tools/Converter';
import { ToolPage } from '@/components/tools/ToolPage';
import { pageMeta } from '@/lib/seo';

const DESCRIPTION = 'Free RIS converter: paste RIS records from EndNote, Zotero or a database and get references in APA, MLA, Chicago or 9 more styles.';

export const metadata = pageMeta({ title: 'RIS converter', description: DESCRIPTION, path: '/tools/ris-converter' });

export default function RisConverterPage() {
  return (
    <ToolPage name="RIS converter" path="/tools/ris-converter" title="RIS converter" lede="Paste RIS records from EndNote, Zotero or a database export and get a formatted reference list in any of 12 styles." description={DESCRIPTION}>
      <Converter mode="ris" />
    </ToolPage>
  );
}
