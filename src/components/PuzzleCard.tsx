import Image from "next/image";
import Link from "next/link";
import { Bookmark, CheckCircle2, MessageCircle, Users } from "lucide-react";
import { solution, type Puzzle, type Session } from "@/lib/game";

export function Level({ level }: Pick<Puzzle, "level">) {
  return (
    <span className="badge" data-level={level}>
      {level}
    </span>
  );
}

export default function PuzzleCard({
  puzzle,
  saved,
  session,
  toggle,
}: {
  puzzle: Puzzle;
  saved: boolean;
  session?: Session;
  toggle: () => void;
}) {
  const solved = session && solution(session);
  const started = session && (session.turns.length > 0 || session.hints > 0);
  return (
    <article className="surface group relative flex min-w-0 flex-col overflow-hidden transition-colors hover:border-soft">
      <Link href={"/play/" + puzzle.id} className="flex h-full flex-col focus-visible:-outline-offset-4">
        <div className="relative aspect-[2.42] overflow-hidden bg-raised">
          <Image
            src={puzzle.image.replace(".webp", "-thumb.webp")}
            fill
            alt=""
            className="object-cover transition-transform duration-500 group-hover:scale-[1.045]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
          <div className="absolute left-4 top-4 flex gap-2">
            <Level level={puzzle.level} />
            {started && (
              <span className="badge bg-black/75 text-white">
                {solved ? (
                  <>
                    <CheckCircle2 size={13} /> 해결 완료
                  </>
                ) : (
                  "추리 중"
                )}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="line-clamp-2 text-[20px] font-bold leading-snug tracking-[-0.04em]">
              {puzzle.title}
            </h3>
            <span className="shrink-0 text-[13px] text-soft">{puzzle.category}</span>
          </div>
          <p className="mb-5 mt-2 line-clamp-2 min-h-[3.25em] text-[14px] leading-relaxed text-muted">
            {puzzle.intro}
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 border-t pt-4 text-[13px] text-soft">
            <span className="flex items-center gap-1.5">
              <MessageCircle size={15} />
              평균 질문 {puzzle.average === null ? "—" : puzzle.average + "회"}
            </span>
            <span className="h-3 w-px bg-line" />
            <span className="flex items-center gap-1.5">
              <Users size={16} />
              {puzzle.solvers.toLocaleString("ko-KR")}명 해결
            </span>
          </div>
        </div>
      </Link>
      <button
        type="button"
        onClick={toggle}
        aria-label={puzzle.title + " 북마크"}
        aria-pressed={saved}
        className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/80 aria-pressed:text-gold"
      >
        <Bookmark size={18} strokeWidth={1.8} fill={saved ? "currentColor" : "none"} />
      </button>
    </article>
  );
}
