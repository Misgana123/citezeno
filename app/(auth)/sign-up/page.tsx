import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SignUpForm } from '@/components/auth/SignUpForm';
import { enabledProviders } from '@/lib/auth';
import { safeNext } from '@/lib/safe-next';
import { getSession } from '@/lib/session';
import { pageMeta } from '@/lib/seo';

export const metadata: Metadata = pageMeta({
  title: 'Create your account',
  description: 'Create your Citexiv account: answers that cite real sources, deep research reports, chat with PDFs and citations in 12 styles. Plans from $7 a month.',
  path: '/sign-up',
});

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function SignUpPage({ searchParams }: Props) {
  const next = safeNext((await searchParams).next);
  if (await getSession()) redirect(next);
  return (
    <div className="auth-card">
      <h1>Create your account</h1>
      <p className="sub">Every answer links to real sources. Choose a plan when you’re ready to start researching.</p>
      <SignUpForm providers={enabledProviders} next={next} />
    </div>
  );
}
