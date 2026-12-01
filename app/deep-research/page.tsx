// the live deep research run from the landing page brings its own styles
import '@/app/landing.css';
import { FeaturePage, featureMeta } from '@/components/features/FeaturePage';

export const metadata = featureMeta('deep-research');

export default function DeepResearchPage() {
  return <FeaturePage slug="deep-research" />;
}
