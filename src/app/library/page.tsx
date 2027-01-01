import PuzzleShelf from "@/components/PuzzleShelf";
import { catalog } from "@/lib/catalog";

export const metadata = { title: "내 기록", robots: { index: false } };

export default async function LibraryPage() {
  return (
    <div className="wrap">
      <PuzzleShelf initial={await catalog.list()} personal />
    </div>
  );
}
