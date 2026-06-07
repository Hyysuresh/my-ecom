import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import InfoPage from '@/components/content/InfoPage';
import { allInfoPages, getInfoPage, SITE_URL } from '@/lib/siteContent';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return allInfoPages
    .filter((page) => page.group === 'support')
    .map((page) => ({ slug: page.href.split('/').pop() || '' }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getInfoPage('support', slug);
  if (!page) return {};

  return {
    title: `${page.label} | Surmuk Support`,
    description: page.description,
    alternates: { canonical: `${SITE_URL}${page.href}` },
    openGraph: {
      title: `${page.label} | Surmuk`,
      description: page.description,
      url: `${SITE_URL}${page.href}`,
      siteName: 'Surmuk',
      type: 'website',
      locale: 'en_IN',
    },
  };
}

export default async function SupportPage({ params }: PageProps) {
  const { slug } = await params;
  const page = getInfoPage('support', slug);
  if (!page) notFound();

  return <InfoPage page={page} />;
}
