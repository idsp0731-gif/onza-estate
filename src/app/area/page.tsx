import Link from 'next/link';
import type { Metadata } from 'next';
import Footer from '@/components/Footer';
import { getAreaList } from '@/lib/notion';

// 一覧・物件情報は1日キャッシュ（新着記事は最大1日で反映）
export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'エリア別 不動産・住まい情報｜ONZA Estate',
  description: '滋賀・京都のエリアに特化した不動産情報一覧です。',
  alternates: { canonical: 'https://www.onza-estate.com/area' },
  openGraph: {
    title: 'エリア別 不動産・住まい情報｜ONZA Estate',
    description: '滋賀・京都のエリアに特化した不動産情報一覧です。',
    url: 'https://www.onza-estate.com/area',
    siteName: 'ONZA Estate',
    locale: 'ja_JP',
    type: 'website',
  },
};

// 記事が無くても一覧に必ず表示するエリア（新規エリアの立ち上げ用）
const ALWAYS_SHOW_AREAS = [{ slug: 'kyoto', name: '京都市' }];

// 「毎日更新中」ラベルを付けるエリア（空文字ならどのエリアにも付けない）
const DAILY_UPDATE_SLUG = '';

export default async function AreaIndexPage() {
  // 取得に失敗したときは catch せずエラーにする（Next.js が直前の正常なページを出し続け、次のアクセスで再取得する）。
  // ここで空データに置き換えると、その状態が次の更新まで（最大1日）キャッシュされてしまう。
  const fetched = await getAreaList();
  const areas = [
    ...fetched,
    ...ALWAYS_SHOW_AREAS
      .filter((a) => !fetched.some((f) => f.slug === a.slug))
      .map((a) => ({ ...a, count: 0 })),
  ];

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
              エリア別 不動産・住まい情報
            </h1>
            <p className="font-light text-[#6B7280] text-sm">
              滋賀・京都のエリアに特化した不動産情報一覧です。
            </p>
          </div>

          {areas.length === 0 ? (
            <p className="text-center font-light text-[#6B7280]">エリア記事がありません。</p>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {areas.map((area) => (
                <Link
                  key={area.slug}
                  href={`/area/${area.slug}`}
                  className="relative bg-white rounded-2xl shadow-sm p-8 block hover:shadow-md transition-shadow text-center"
                >
                  {area.slug === DAILY_UPDATE_SLUG && (
                    <span className="absolute top-3 right-3 bg-red-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm">毎日更新中</span>
                  )}
                  <h2 className="text-xl font-light text-[#1F2937] mb-2">{area.name}</h2>
                  <p className="font-light text-[#6B7280] text-sm">
                    {area.name}の不動産・住まい情報
                  </p>
                  <span className="inline-block mt-4 text-[#2C5F6E] font-light text-sm">
                    {area.count > 0 ? `記事を見る（${area.count}件）→` : '記事を見る →'}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
