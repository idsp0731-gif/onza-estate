import { MetadataRoute } from 'next';
import { getBlogPosts, getInvestmentProperties } from '@/lib/notion';

// 一覧・物件情報は1日キャッシュ（新着記事は最大1日で反映）
export const revalidate = 86400;

const SITE_URL = 'https://www.onza-estate.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getBlogPosts().catch(() => []);
  const investmentProperties = await getInvestmentProperties().catch(() => []);

  const blogEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: post.publishedAt ? new Date(post.publishedAt) : new Date(),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const investmentEntries: MetadataRoute.Sitemap = investmentProperties.map((property) => ({
    url: `${SITE_URL}/investment/${property.slug || property.id}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/investment`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/investment-simulation`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    ...blogEntries,
    ...investmentEntries,
  ];
}
