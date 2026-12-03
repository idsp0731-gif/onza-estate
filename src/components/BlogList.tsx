'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { BlogPost } from '@/lib/notion';

export const BLOG_CATEGORIES = ['市況ニュース', '賃貸物件情報'] as const;

type ViewProps = { articles: BlogPost[]; activeCategory?: string };

// カテゴリタブ。同じページ内でURLの ?category= だけを書き換えて絞り込みを切り替える。
// （next/link だと /blog?category=… → /blog への遷移でURLが更新されないため、
//   Next.js が対応している history.pushState を使う）
function TabLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <a
      href={href}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        window.history.pushState(null, '', href);
      }}
      className={`px-6 py-3 rounded-xl font-light text-sm transition-colors ${
        active ? 'bg-[#2C5F6E] text-white' : 'text-[#6B7280] hover:text-[#1F2937]'
      }`}
    >
      {children}
    </a>
  );
}

// カテゴリタブと記事一覧の表示部分
export function BlogListView({ articles: allArticles, activeCategory }: ViewProps) {
  const articles = activeCategory
    ? allArticles.filter((a) => a.category === activeCategory)
    : allArticles;
  const CATEGORIES = BLOG_CATEGORIES;

  return (
    <>
      <div className="flex justify-center mb-8">
        <div className="flex bg-white rounded-2xl shadow-sm p-1">
          <TabLink href="/blog" active={!activeCategory}>
            すべて
          </TabLink>
          {CATEGORIES.map((cat) => (
            <TabLink key={cat} href={`/blog?category=${cat}`} active={activeCategory === cat}>
              {cat}
            </TabLink>
          ))}
        </div>
      </div>

      {articles.length === 0 ? (
        <p className="text-center font-light text-[#6B7280]">記事がありません。</p>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {articles.map((article) => (
            <Link
              key={article.id}
              href={`/blog/${article.slug}`}
              className="bg-white rounded-2xl shadow-sm overflow-hidden block hover:shadow-md transition-shadow"
            >
              <div className="relative aspect-[4/3] bg-gray-200">
                {article.thumbnail ? (
                  <Image
                    src={article.thumbnail}
                    alt={article.title}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-gray-500">記事画像</span>
                  </div>
                )}
              </div>
              <div className="p-6">
                <span className="inline-block bg-[#F5F7F6] text-[#2C5F6E] px-3 py-1 rounded-full text-sm font-light mb-3">
                  {article.category}
                </span>
                <h2 className="font-light mb-2">{article.title}</h2>
                <p className="font-light text-[#6B7280] text-sm">{article.publishedAt}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

// ?category= をブラウザ側で読んで絞り込む。
// サーバー側で searchParams を読むとページ全体が毎回サーバー生成（ƒ Dynamic）になるため、こちらで処理する。
export default function BlogList({ articles }: { articles: BlogPost[] }) {
  const category = useSearchParams().get('category') ?? undefined;
  const activeCategory =
    category && (BLOG_CATEGORIES as readonly string[]).includes(category) ? category : undefined;
  return <BlogListView articles={articles} activeCategory={activeCategory} />;
}
