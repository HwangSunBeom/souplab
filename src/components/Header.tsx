"use client";

import { Menu, Moon, PenLine, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { library } from "@/lib/repository";
import { useHydrated } from "@/lib/useHydrated";
import { Brand } from "./Brand";

const links = [
  ["/", "문제 탐색"],
  ["/library", "내 기록"],
  ["/about", "게임 가이드"],
];

export default function Header() {
  const path = usePathname();
  const ready = useHydrated();
  const [selected, setPaper] = useState<boolean>();
  const paper = selected ?? (ready && library.theme() === "paper");

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = paper ? "paper" : "dark";
  }, [paper]);

  function toggleTheme() {
    const next = paper ? "dark" : "paper";
    setPaper(!paper);
    try {
      library.setTheme(next);
    } catch {
      /* The current tab still has the selected theme. */
    }
  }

  return <Navigation key={path} path={path} paper={paper} toggleTheme={toggleTheme} />;
}

function Navigation({ path, paper, toggleTheme }: { path: string; paper: boolean; toggleTheme: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="border-b">
      <div className="wrap flex h-16 items-center justify-between md:h-[74px]">
        <Brand />
        <nav aria-label="주 메뉴" className="ml-14 hidden h-full gap-9 md:flex">
          {links.map(([href, label]) => {
            const active = path === href || (href === "/" && path.startsWith("/play/"));
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center border-b-2 pt-0.5 text-[15px] font-semibold transition-colors ${
                  active ? "border-accent text-accent" : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1 md:gap-5">
          <button
            type="button"
            className="circle"
            onClick={toggleTheme}
            aria-label={paper ? "다크 테마로 변경" : "페이퍼 테마로 변경"}
          >
            {paper ? <Moon size={21} /> : <Sun size={21} />}
          </button>
          <Link
            href="/submit"
            className="secondary min-h-9 gap-1.5 px-2.5 text-[13px] sm:min-h-10 sm:gap-2 sm:px-4 sm:text-sm"
          >
            <PenLine size={16} />
            <span>
              <span className="hidden min-[390px]:inline">문제 </span>출제
            </span>
          </Link>
          <button
            type="button"
            className="circle -mr-2 md:hidden"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      <nav id="menu" hidden={!open} className="wrap pb-3 md:hidden" aria-label="모바일 메뉴">
        {links.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className="block rounded-lg p-3 font-semibold hover:bg-panel"
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
