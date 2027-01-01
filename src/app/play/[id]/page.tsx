import { publicMetadata } from "@/lib/site";
import { notFound } from "next/navigation";
import { catalog } from "@/lib/catalog";
import { localId } from "@/lib/game";
import Game from "@/components/Game";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const puzzle = await catalog.get((await params).id);
  return puzzle
    ? {
        ...publicMetadata("/play/" + puzzle.id, puzzle.image),
        title: puzzle.title,
        description: puzzle.intro,
      }
    : { title: "내가 낸 문제", robots: { index: false } };
}

export const dynamic = "force-dynamic";

export default async function Play({ params }: Props) {
  const { id } = await params;
  const puzzle = await catalog.get(id);
  if (!puzzle && !localId.safeParse(id).success) notFound();
  return <Game key={id} id={id} initial={puzzle} mock={!process.env.OPENAI_API_KEY?.trim()} />;
}
