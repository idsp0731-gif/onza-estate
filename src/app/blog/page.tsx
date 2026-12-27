import { Suspense } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getBlogPosts } from '@/lib/notion';
import Footer from '@/components/Footer';
import BlogList, { BlogListView } from '@/components/BlogList';

// 一覧・物件情報は1日キャッシュ（新着記事は最大1日で反映）
export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'ブログ一覧｜ONZA Estate',
  description: '不動産とお金に関する最新情報をお届けします。市況ニュース・賃貸物件情報など毎日更新中。',
  alternates: { canonical: 'https://www.onza-estate.com/blog' },
  openGraph: {
    title: 'ブログ一覧｜ONZA Estate',
    description: '不動産とお金に関する最新情報をお届けします。市況ニュース・賃貸物件情報など毎日更新中。',
    url: 'https://www.onza-estate.com/blog',
    siteName: 'ONZA Estate',
    locale: 'ja_JP',
    type: 'website',
    images: [{ url: 'https://res.cloudinary.com/dh2xvp5xj/image/upload/v1776768001/ogp_final_9_vnvwji.jpg', width: 1200, height: 630, alt: 'ONZA Estate ブログ' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ブログ一覧｜ONZA Estate',
    description: '不動産とお金に関する最新情報をお届けします。市況ニュース・賃貸物件情報など毎日更新中。',
    images: ['https://res.cloudinary.com/dh2xvp5xj/image/upload/v1776768001/ogp_final_9_vnvwji.jpg'],
  },
};

// カテゴリ絞り込み（?category=）はブラウザ側の BlogList で行う。
// ページ自体は全記事を載せた状態でキャッシュ配信する。
export default async function BlogListPage() {
  // 取得に失敗したときは catch せずエラーにする（Next.js が直前の正常なページを出し続け、次のアクセスで再取得する）。
  // ここで空データに置き換えると、その状態が次の更新まで（最大1日）キャッシュされてしまう。
  const articles = await getBlogPosts();

  return (
    <div className="min-h-screen bg-[#F5F7F6] flex flex-col">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="text-[#2C5F6E] font-light text-sm hover:opacity-70 transition-opacity flex items-center gap-1">
            <span>←</span>
            <span>トップへ戻る</span>
          </Link>
          <span className="font-light text-sm text-[#1F2937]">ONZA Estate</span>
        </div>
      </header>

      <main className="flex-1 py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-2xl md:text-3xl font-light mb-4">
              不動産とお金の、ちいさな知識。
            </h1>
            <span className="inline-block bg-[#2C5F6E] text-white px-4 py-2 rounded-full text-sm font-light">
              毎日更新中
            </span>
          </div>

          <Suspense fallback={<BlogListView articles={articles} />}>
            <BlogList articles={articles} />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
