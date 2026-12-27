import { MetadataRoute } from 'next';
import {
  getAkiyaArticles,
  getAreaArticles,
  getBlogPosts,
  getCompareArticles,
  getInvestmentArticles,
  getInvestmentProperties,
} from '@/lib/notion';

// 一覧・物件情報は1日キャッシュ（新着記事は最大1日で反映）
export const revalidate = 86400;

const SITE_URL = 'https://www.onza-estate.com';

// 記事ページ1件分。投稿日が分からない記事は lastModified を付けない（不正確な更新日をGoogleに伝えないため）。
function articleEntry(path: string, date?: string): MetadataRoute.Sitemap[number] {
  return {
    url: `${SITE_URL}${path}`,
    ...(date ? { lastModified: new Date(date) } : {}),
    changeFrequency: 'monthly',
    priority: 0.7,
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // 取得に失敗したときは catch せずエラーにする（Next.js が直前の正常なページを出し続け、次のアクセスで再取得する）。
  // ここで空データに置き換えると、その状態が次の更新まで（最大1日）キャッシュされてしまう。
  const posts = await getBlogPosts();
  const investmentProperties = await getInvestmentProperties();
  // エリアのslugが取れない記事はURLを作れないため除外する（一覧ページと同じ扱い）
  const areaArticles = (await getAreaArticles()).filter((article) => article.areaSlug);
  const compareArticles = await getCompareArticles();
  const investmentArticles = await getInvestmentArticles();
  const akiyaArticles = await getAkiyaArticles();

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

  const areaSlugs = [...new Set(areaArticles.map((article) => article.areaSlug))];
  const listEntries: MetadataRoute.Sitemap = [
    '/rental',
    '/area',
    ...areaSlugs.map((slug) => `/area/${slug}`),
    '/compare',
    '/investment-articles',
    '/akiya-articles',
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: 'daily',
    priority: 0.8,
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
    ...listEntries,
    ...blogEntries,
    ...investmentEntries,
    ...areaArticles.map((article) => articleEntry(`/area/${article.areaSlug}/${article.slug}`)),
    ...compareArticles.map((article) => articleEntry(`/compare/${article.slug}`)),
    ...investmentArticles.map((article) => articleEntry(`/investment-articles/${article.slug}`, article.date)),
    ...akiyaArticles.map((article) => articleEntry(`/akiya-articles/${article.slug}`, article.date)),
  ];
}
