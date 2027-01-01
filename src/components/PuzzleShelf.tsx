"use client";

import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { categories, levels, solution, type Puzzle, type Session } from "@/lib/game";
import { library, publicPuzzle } from "@/lib/repository";
import PuzzleCard from "./PuzzleCard";
import AdSlot from "./AdSlot";
import Link from "next/link";

const tabs = ["추리 중", "해결 완료", "북마크", "내가 낸 문제"];

function Select({
  label,
  value,
  options,
  change,
  filter = false,
}: {
  label: string;
  value: string;
  options: string[];
  change: (value: string) => void;
  filter?: boolean;
}) {
  return (
    <label className="relative flex h-9 cursor-pointer items-center gap-2 text-[13px] font-medium text-muted hover:text-ink md:text-sm">
      {filter && <SlidersHorizontal size={15} />}
      <span>{value}</span>
      <ChevronDown size={15} />
      <select
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        aria-label={label}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

export default function PuzzleShelf({
  initial,
  personal = false,
  featuredId,
}: {
  initial: Puzzle[];
  personal?: boolean;
  featuredId?: string;
}) {
  const [stories, setStories] = useState(initial);
  const [saved, setSaved] = useState<string[]>([]);
  const [progress, setProgress] = useState<Record<string, Session>>({});
  const [error, setError] = useState("");
  const [tab, setTab] = useState(personal ? tabs[0] : "전체");
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("모든 난이도");
  const [sort, setSort] = useState(personal ? "최신순" : "추천순");

  useEffect(() => {
    function refresh() {
      const items = [...library.list().map(publicPuzzle), ...initial];
      setStories(items);
      setSaved(library.bookmarks());
      setProgress(Object.fromEntries(items.map((p) => [p.id, library.progress(p.id)])));
    }
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [initial]);

  const filtered = stories.filter((p) => {
    if (!p.title.toLowerCase().includes(query.toLowerCase().trim())) return false;
    if (level !== "모든 난이도" && p.level !== level) return false;
    const session = progress[p.id];
    switch (tab) {
      case "추리 중":
        return session && (session.turns.length > 0 || session.hints > 0) && !solution(session);
      case "해결 완료":
        return session && solution(session);
      case "북마크":
        return saved.includes(p.id);
      case "내가 낸 문제":
        return p.id.startsWith("local-");
      default:
        return tab === "전체" || tab === p.category;
    }
  });
  if (sort === "추천순") filtered.sort((a, b) => Number(a.id === featuredId) - Number(b.id === featuredId));
  if (sort === "인기순") filtered.sort((a, b) => b.solvers - a.solvers);
  if (sort === "쉬운 순") filtered.sort((a, b) => levels.indexOf(a.level) - levels.indexOf(b.level));

  function toggle(id: string) {
    try {
      setSaved(library.toggle(id));
      setError("");
    } catch {
      setError("북마크를 저장할 수 없습니다. 브라우저의 저장 공간을 확인해 주세요.");
    }
  }
  const card = (p: Puzzle) => (
    <PuzzleCard
      key={p.id}
      puzzle={p}
      saved={saved.includes(p.id)}
      session={progress[p.id]}
      toggle={() => toggle(p.id)}
    />
  );

  return (
    <section className="mt-9 md:mt-11" aria-label={personal ? "내 기록" : "문제 목록"}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex shrink-0 items-baseline gap-2 text-[23px] font-bold tracking-[-0.045em] md:text-[26px]">
          {personal ? "내 기록" : "문제 목록"}{" "}
          <span className="text-base font-semibold text-soft" aria-live="polite">
            {filtered.length}
          </span>
        </h2>
        <label className="flex h-10 w-40 items-center gap-2.5 rounded-[10px] border bg-panel px-3.5 text-soft focus-within:border-accent md:w-[230px]">
          <Search size={17} />
          <input
            type="search"
            aria-label="문제 제목 검색"
            placeholder="문제 검색"
            maxLength={48}
            className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none md:text-sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <div className="mb-5 mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 md:mt-5">
        <div className="flex flex-wrap items-center gap-2" aria-label={personal ? "기록 종류" : "카테고리"}>
          {(personal ? tabs : ["전체", ...categories]).map((name) => (
            <button
              type="button"
              key={name}
              aria-pressed={name === tab}
              onClick={() => setTab(name)}
              className="chip px-3 text-[13px] sm:px-[18px] sm:text-sm"
            >
              {name}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-4 [&_label:focus-within]:text-accent">
          <Select
            label="난이도"
            value={level}
            options={["모든 난이도", ...levels]}
            change={setLevel}
            filter
          />
          <span className="h-3.5 w-px bg-line" />
          <Select
            label="정렬"
            value={sort}
            options={personal ? ["최신순", "인기순", "쉬운 순"] : ["추천순", "최신순", "인기순", "쉬운 순"]}
            change={setSort}
          />
        </div>
      </div>
      {error && (
        <p role="alert" className="mb-3 text-sm text-[var(--bad)]">
          {error}
        </p>
      )}
      {filtered.length === 0 ? (
        <div className="surface px-5 py-14 text-center">
          <p className="mb-4 text-muted">
            {personal && !query && level === "모든 난이도"
              ? "아직 이곳에 기록이 없어요."
              : "조건에 맞는 문제가 없어요."}
          </p>
          {personal && !query && level === "모든 난이도" ? (
            <Link className="secondary" href={tab === "내가 낸 문제" ? "/submit" : "/"}>
              {tab === "내가 낸 문제" ? "문제 출제하기" : "문제 탐색하기"}
            </Link>
          ) : (
            <button
              className="secondary"
              onClick={() => {
                setQuery("");
                setLevel("모든 난이도");
                if (!personal) setTab("전체");
              }}
            >
              검색 조건 초기화
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {filtered.slice(0, 3).map(card)}
          {!personal && filtered.length > 3 && process.env.NODE_ENV === "development" && (
            <div className="col-span-full">
              <AdSlot />
            </div>
          )}
          {filtered.slice(3).map(card)}
        </div>
      )}
    </section>
  );
}
