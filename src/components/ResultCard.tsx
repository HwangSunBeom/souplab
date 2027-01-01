"use client";

import { ArrowRight, Check, Copy, Trophy } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { countQuestions, type Puzzle, type Session, solution } from "@/lib/game";
import AdSlot from "./AdSlot";

export default function ResultCard({
  puzzle,
  session,
  reset,
}: {
  puzzle: Puzzle;
  session: Session;
  reset: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState("");
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    panel.current?.scrollIntoView?.({ block: "nearest" });
  }, []);
  const end = solution(session);
  if (!end) return null;
  const stats = `${end.score}점 · 질문 ${countQuestions(session)}회 · 힌트 ${session.hints}개`;
  async function copy() {
    const path = "/play/" + puzzle.id;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const permalink = canonical?.href.endsWith(path) ? canonical.href : window.location.origin + path;
    const address = puzzle.id.startsWith("local-") ? "" : "\n" + permalink;
    const value = `🍲 수프연구소 | ${puzzle.title} (${puzzle.level})\n해결 완료! ${stats}${address}`;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setManual(value);
    }
  }

  return (
    <>
      <section ref={panel} className="surface mt-5 scroll-m-4 p-5 sm:p-8" aria-live="polite">
        <div className="flex items-center gap-3 text-accent">
          <Trophy size={26} />
          <h2 className="text-2xl font-bold">해결 완료</h2>
        </div>
        <h3 className="mb-2 mt-6 text-lg font-bold">숨겨진 진실</h3>
        <p className="whitespace-pre-line leading-[1.85] text-muted">{end.truth}</p>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-canvas p-5">
          <div>
            <p className="font-bold">{puzzle.title}</p>
            <p className="mt-1 text-sm text-muted">{stats}</p>
          </div>
          <button type="button" className="primary" onClick={copy}>
            {copied ? (
              <>
                <Check size={16} />
                복사 완료
              </>
            ) : (
              <>
                <Copy size={16} />
                결과 복사
              </>
            )}
          </button>
          {manual && (
            <label className="w-full text-sm text-muted">
              아래 내용을 선택해 복사해 주세요.
              <textarea
                className="field"
                readOnly
                value={manual}
                rows={3}
                onFocus={(e) => e.target.select()}
              />
            </label>
          )}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <button type="button" onClick={reset} className="secondary">
            다시 풀기
          </button>
          <Link className="inline-flex items-center gap-2 text-sm font-semibold text-accent" href="/">
            다른 문제 풀기 <ArrowRight size={16} />
          </Link>
        </div>
      </section>
      <AdSlot />
    </>
  );
}
