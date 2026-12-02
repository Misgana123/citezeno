import { Checker } from '@/components/tools/Checker';
import { ToolPage } from '@/components/tools/ToolPage';
import { pageMeta } from '@/lib/seo';

const DESCRIPTION = 'Free citation checker: paste a reference list and see which sources are real, which details are wrong and which were retracted. No account.';

export const metadata = pageMeta({ title: 'Citation checker: are these references real?', description: DESCRIPTION, path: '/tools/citation-checker' });

export default function CitationCheckerPage() {
  return (
    <ToolPage
      name="Citation checker"
      path="/tools/citation-checker"
      title="Citation checker: are these references real?"
      lede="Paste a reference list in any style. Each source is looked up in Crossref, OpenAlex and Open Library, so you can see which ones exist, which details are off, and which were retracted."
      description={DESCRIPTION}
    >
      <Checker />
    </ToolPage>
  );
}
