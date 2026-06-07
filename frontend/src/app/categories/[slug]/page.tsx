import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { categorySeoPages, SITE_URL } from '@/lib/siteContent';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return categorySeoPages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = categorySeoPages.find((item) => item.slug === slug);
  if (!page) return {};

  return {
    title: page.title,
    description: page.description,
    keywords: page.keywords,
    alternates: { canonical: `${SITE_URL}/categories/${page.slug}` },
    openGraph: {
      title: page.title,
      description: page.description,
      url: `${SITE_URL}/categories/${page.slug}`,
      siteName: 'Surmuk',
      type: 'website',
      locale: 'en_IN',
    },
    twitter: {
      card: 'summary_large_image',
      title: page.title,
      description: page.description,
    },
  };
}

export default async function CategorySeoPage({ params }: PageProps) {
  const { slug } = await params;
  const page = categorySeoPages.find((item) => item.slug === slug);
  if (!page) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: page.heading,
    description: page.description,
    url: `${SITE_URL}/categories/${page.slug}`,
    isPartOf: {
      '@type': 'WebSite',
      name: 'Surmuk',
      url: SITE_URL,
    },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: page.sections.map((section, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: section.title,
        description: section.text,
      })),
    },
  };

  return (
    <main style={{ minHeight: '72vh', background: '#F8F3EC', padding: '42px 16px 74px' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article style={{ maxWidth: 1080, margin: '0 auto' }}>
        <nav aria-label="Breadcrumb" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', color: '#8A7C70', fontSize: 13, marginBottom: 20 }}>
          <Link href="/" style={{ color: '#8A1024', textDecoration: 'none', fontWeight: 800 }}>Home</Link>
          <span>/</span>
          <Link href="/shop" style={{ color: '#8A1024', textDecoration: 'none', fontWeight: 800 }}>Shop</Link>
          <span>/</span>
          <span>{page.heading}</span>
        </nav>

        <section style={{ borderRadius: 16, background: '#FFFFFF', border: '1px solid #E6D8C8', boxShadow: '0 18px 45px rgba(42, 30, 20, 0.08)', padding: 'clamp(26px, 5vw, 58px)' }}>
          <p style={{ margin: '0 0 10px', color: '#B78045', fontSize: 12, fontWeight: 950, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
            Surmuk shopping guide
          </p>
          <h1 style={{ margin: 0, color: '#17120F', fontSize: 'clamp(34px, 5vw, 58px)', lineHeight: 1.05, fontWeight: 950, letterSpacing: 0 }}>
            {page.heading}
          </h1>
          <p style={{ margin: '18px 0 0', maxWidth: 790, color: '#635A52', fontSize: 17, lineHeight: 1.75 }}>
            {page.description}
          </p>
          <div style={{ marginTop: 26, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link href={page.shopHref} style={{ display: 'inline-flex', borderRadius: 999, background: '#8A1024', color: '#FFFFFF', padding: '13px 22px', textDecoration: 'none', fontSize: 13, fontWeight: 950, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Shop this category
            </Link>
            <Link href="/support/customer-service" style={{ display: 'inline-flex', borderRadius: 999, border: '1px solid #8A1024', background: '#FFFFFF', color: '#8A1024', padding: '12px 22px', textDecoration: 'none', fontSize: 13, fontWeight: 950, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Need help?
            </Link>
          </div>
        </section>

        <section style={{ marginTop: 18, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          {page.sections.map((section) => (
            <div key={section.title} style={{ borderRadius: 14, background: '#FFFFFF', border: '1px solid #E6D8C8', padding: 22 }}>
              <h2 style={{ margin: 0, color: '#17120F', fontSize: 19, fontWeight: 950 }}>{section.title}</h2>
              <p style={{ margin: '10px 0 0', color: '#6F665E', fontSize: 14, lineHeight: 1.7 }}>{section.text}</p>
            </div>
          ))}
        </section>

        <section style={{ marginTop: 18, borderRadius: 14, background: '#FFF7ED', border: '1px solid #FED7AA', padding: 22 }}>
          <h2 style={{ margin: 0, color: '#17120F', fontSize: 20, fontWeight: 950 }}>Popular searches</h2>
          <p style={{ margin: '10px 0 0', color: '#7C2D12', fontSize: 14, lineHeight: 1.7 }}>
            {page.keywords.join(', ')}
          </p>
        </section>
      </article>
    </main>
  );
}
