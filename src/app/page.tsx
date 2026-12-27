import Hero from '@/components/Hero';
import NavigationButtons from '@/components/NavigationButtons';
import StickyNav from '@/components/StickyNav';
import About from '@/components/About';
import InvestmentService from '@/components/InvestmentService';
import SalesResidentialService from '@/components/SalesResidentialService';
import RentalService from '@/components/RentalService';
import JutakuService from '@/components/JutakuService';
import TenantService from '@/components/TenantService';
import LineCtaBanner1 from '@/components/LineCtaBanner1';
import CmsArticles from '@/components/CmsArticles';
import SnsLinks from '@/components/SnsLinks';
import Achievements from '@/components/Achievements';
import LineCtaBanner2 from '@/components/LineCtaBanner2';
import Footer from '@/components/Footer';
import FloatingCta from '@/components/FloatingCta';
import { getRentalProperties, getBlogPosts, getInvestmentProperties } from '@/lib/notion';

// 一覧・物件情報は1日キャッシュ（新着記事は最大1日で反映）
export const revalidate = 86400;

export default async function Home() {
  // 取得に失敗したときは catch せずエラーにする（Next.js が直前の正常なページを出し続け、次のアクセスで再取得する）。
  // ここで空データに置き換えると、その状態が次の更新まで（最大1日）キャッシュされてしまう。
  const rentals = await getRentalProperties();
  const articles = await getBlogPosts();
  const investments = await getInvestmentProperties();

  return (
    <div className="min-h-screen">
      <Hero />
      <NavigationButtons />
      <StickyNav />
      <About />
      <CmsArticles initialArticles={articles} />
      <InvestmentService initialProperties={investments} />
      <SalesResidentialService />
      <RentalService initialRentals={rentals} />
      <JutakuService />
      <TenantService />
      <LineCtaBanner1 />
      <SnsLinks />
      <Achievements />
      <LineCtaBanner2 />
      <Footer />
      <FloatingCta />
    </div>
  );
}
