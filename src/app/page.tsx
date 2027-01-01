import { publicMetadata } from "@/lib/site";
import { resolveAdSense } from "@/lib/adsense";
import AdSlot from "@/components/AdSlot";
import { Featured } from "@/components/Featured";
import PuzzleShelf from "@/components/PuzzleShelf";
import { dailySelection } from "@/lib/catalog";

export const metadata = publicMetadata("/", "/art/train.webp");

export const revalidate = 3600;

export default async function Home() {
  const { all, today } = await dailySelection();
  const ads = resolveAdSense();
  return (
    <div className="wrap pt-5 md:pt-8">
      <Featured puzzles={today} />
      <PuzzleShelf initial={all} featuredId={today[0].id} />
      <section className="mt-10 border-t pt-7">
        <h2 className="text-lg font-bold">어떤 질문으로 시작할까요?</h2>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-muted">
          “가게 주인은 매일 정오에 문을 닫았다”는 말만으로는 영업을 멈췄는지 알 수 없습니다.
          먼저 “문을 닫은 뒤에도 손님이 있었나요?”라고 물어보세요. ‘예’라면 점심시간이라고 단정하는 대신
          문밖의 소리나 냄새를 막으려 했는지 하나씩 확인해 볼 수 있습니다.
        </p>
      </section>
      {(ads?.homeSlot || process.env.NODE_ENV === "development") && (
        <AdSlot client={ads?.client} slot={ads?.homeSlot} origin={metadata.alternates.canonical.origin} />
      )}
    </div>
  );
}
