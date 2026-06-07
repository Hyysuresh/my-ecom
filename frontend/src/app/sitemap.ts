import type { MetadataRoute } from 'next';
import { allInfoPages, categorySeoPages, SITE_URL } from '@/lib/siteContent';
import type { Product } from '@/types';

async function getProductRoutes(now: Date): Promise<MetadataRoute.Sitemap> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  try {
    const response = await fetch(`${apiUrl}/api/products?limit=200&page=1`, { next: { revalidate: 3600 } });
    if (!response.ok) return [];
    const payload = (await response.json()) as { data?: Product[] };
    return (payload.data || []).map((product) => ({
      url: `${SITE_URL}/product/${product.id}`,
      lastModified: product.updated_at ? new Date(product.updated_at) : now,
      changeFrequency: 'weekly',
      priority: 0.8,
      images: product.image ? [`${SITE_URL}${product.image}`] : undefined,
    }));
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes = ['/', '/shop', '/login', '/signup'].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === '/' || path === '/shop' ? 'daily' : 'monthly',
    priority: path === '/' ? 1 : path === '/shop' ? 0.9 : 0.5,
  })) satisfies MetadataRoute.Sitemap;

  const infoRoutes = allInfoPages.map((page) => ({
    url: `${SITE_URL}${page.href}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: page.group === 'support' ? 0.65 : 0.55,
  })) satisfies MetadataRoute.Sitemap;

  const categoryRoutes = categorySeoPages.map((page) => ({
    url: `${SITE_URL}/categories/${page.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.82,
  })) satisfies MetadataRoute.Sitemap;

  const productRoutes = await getProductRoutes(now);

  return [...staticRoutes, ...categoryRoutes, ...infoRoutes, ...productRoutes];
}
