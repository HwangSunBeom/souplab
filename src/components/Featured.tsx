"use client";

import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import type { Puzzle } from "@/lib/game";

export function Featured({ puzzles }: { puzzles: Puzzle[] }) {
  const [index, setIndex] = useState(0);
  const puzzle = puzzles[index];
  const move = (step: number) => setIndex((index + puzzles.length + step) % puzzles.length);

  return (
    <>
      <section
        aria-label="오늘의 추천 문제"
        aria-roledescription="슬라이드"
        className="relative isolate flex min-h-[364px] items-end overflow-hidden rounded-[18px] bg-[#13171b] text-white md:min-h-[320px] md:items-center"
      >
        <div className="absolute inset-x-0 top-0 -z-20 h-[74%] md:left-[27%] md:h-full">
          <Image
            alt=""
            src={puzzle.image}
            preload
            fill
            className="object-cover"
            style={{ objectPosition: puzzle.id === "train" ? "55% center" : "center" }}
          />
        </div>
        <div className="banner absolute inset-0 -z-10" />
        <div className="pointer-events-none absolute inset-0 rounded-[inherit] border border-white/10" />
        <div className="w-full px-6 py-6 sm:px-9 md:py-10 lg:px-12">
          <div className="flex items-center gap-2 text-[13px] font-bold text-gold md:text-sm">
            <Sparkles size={17} fill="currentColor" />
            오늘의 추천 문제
          </div>
          <div aria-live="polite" aria-atomic="true">
            <h1 className="mt-2.5 text-[29px] font-bold leading-tight tracking-[-0.05em] md:mt-3 md:text-[40px] lg:text-[44px]">
              {puzzle.title}
            </h1>
            <p className="mt-2.5 min-h-[3.4em] max-w-[23em] whitespace-pre-line text-[14px] leading-[1.7] text-[#dedfe2] md:mt-3 md:text-[15px] lg:text-base">
              {puzzle.intro}
            </p>
          </div>
          <Link
            href={"/play/" + puzzle.id}
            className="primary mt-5 gap-2.5 px-4 md:mt-7 md:min-h-12 md:gap-4 md:px-6 md:text-[15px]"
          >
            추리 시작하기 <ArrowRight size={18} strokeWidth={2.3} />
          </Link>
        </div>
        <div className="absolute bottom-7 right-5 flex items-center gap-2 md:bottom-6 md:right-7">
          <span className="mr-2 hidden items-center gap-2 text-[13px] font-semibold tabular-nums tracking-wide text-white min-[380px]:flex">
            {String(index + 1).padStart(2, "0")} <span className="font-normal text-white/55">/</span>{" "}
            <span className="text-white/70">{String(puzzles.length).padStart(2, "0")}</span>
          </span>
          {[-1, 1].map((step) => (
            <button
              key={step}
              onClick={() => move(step)}
              aria-label={step < 0 ? "이전 추천 문제" : "다음 추천 문제"}
              className="circle h-9 w-9 border border-white/25 bg-black/40 text-white backdrop-blur-sm hover:bg-black/70 hover:text-white md:h-10 md:w-10"
            >
              {step < 0 ? <ChevronLeft size={19} /> : <ChevronRight size={19} />}
            </button>
          ))}
        </div>
      </section>
      <Link
        href="/about"
        className="mt-4 flex items-center gap-3 rounded-xl border bg-panel px-4 py-3.5 text-sm text-muted transition-colors hover:bg-raised sm:gap-5 md:px-6 md:py-[17px]"
      >
        <div className="flex flex-1 flex-col gap-1.5 md:flex-row md:items-center md:gap-5">
          <span className="flex shrink-0 items-center gap-2.5 font-bold text-ink">
            <BookOpen className="text-accent" size={19} />
            게임 방법
          </span>
          <span className="hidden h-4 w-px bg-line md:block" />
          <span className="text-[13px] leading-relaxed md:text-sm">
            AI 사회자에게 <strong className="font-semibold text-ink">‘예’</strong> 또는{" "}
            <strong className="font-semibold text-ink">‘아니오’</strong>로 답할 수 있는 질문을 하며 숨겨진
            진실을 밝혀보세요.
          </span>
        </div>
        <span className="flex shrink-0 items-center gap-1 text-[13px]">
          <span className="hidden lg:inline">자세히 보기</span>
          <ChevronRight size={16} />
        </span>
      </Link>
    </>
  );
}
