import { publicMetadata } from "@/lib/site";
import { Featured } from "@/components/Featured";
import PuzzleShelf from "@/components/PuzzleShelf";
import { dailySelection } from "@/lib/catalog";

export const metadata = publicMetadata("/", "/art/train.webp");

export const revalidate = 3600;

export default async function Home() {
  const { all, today } = await dailySelection();
  return (
    <div className="wrap pt-5 md:pt-8">
      <Featured puzzles={today} />
      <PuzzleShelf initial={all} featuredId={today[0].id} />
    </div>
  );
}
