"use client";

import {
  ArrowLeft,
  Check,
  Lightbulb,
  LoaderCircle,
  MessageCircle,
  RotateCcw,
  SendHorizontal,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  countQuestions,
  newSession,
  passScore,
  replySchema,
  solution,
  type Puzzle,
  type Reply,
  type SavedPuzzle,
  type Session,
} from "@/lib/game";
import { library, publicPuzzle } from "@/lib/repository";
import { useHydrated } from "@/lib/useHydrated";
import { Mark } from "./Brand";
import { Level } from "./PuzzleCard";
import ResultCard from "./ResultCard";

function Host({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-tint">
        <Mark size={22} />
      </div>
      <div className="min-w-0">
        <p className="mb-1.5 text-xs font-bold text-soft">AI 사회자</p>
        <div className="rounded-2xl rounded-tl-sm bg-raised px-4 py-3 text-[15px] leading-relaxed">
          {children}
        </div>
      </div>
    </div>
  );
}

function HostAnswer({ reply }: { reply: Reply }) {
  if (reply.mode === "answer")
    return (
      <Host>
        <strong className="mr-2 text-accent">{reply.score}점</strong>
        {reply.solved ? "핵심 진실을 밝혀냈어요!" : `조금 더 추리해 보세요. ${passScore}점부터 해결입니다.`}
      </Host>
    );
  const color =
    reply.verdict === "예"
      ? "text-[var(--good)]"
      : reply.verdict === "아니오"
      ? "text-[var(--bad)]"
      : "text-accent";
  return (
    <Host>
      <span className={`mb-1 mr-2 inline-block rounded-md bg-panel px-2 py-0.5 text-sm font-bold ${color}`}>
        {reply.verdict}
      </span>
      {reply.comment}
    </Host>
  );
}

function Conversation({ puzzle, custom, mock }: { puzzle: Puzzle; custom?: SavedPuzzle; mock: boolean }) {
  const ready = useHydrated();
  const restored = useMemo(() => ready ? library.progress(puzzle.id) : newSession(), [ready, puzzle.id]);
  const [updated, setSession] = useState<Session>();
  const session = updated ?? restored;
  const [answering, setAnswering] = useState(false);
  const [drafts, setDrafts] = useState({ question: "", answer: "" });
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState(false);
  const [restart, setRestart] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const mode = answering ? "answer" : "question";
  const draft = drafts[mode];
  const solved = solution(session);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [pending, session]);
  function save(next: Session) {
    setSession(next);
    try {
      library.save(puzzle.id, next);
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }
  function reset() {
    save(newSession());
    setDrafts({ answer: "", question: "" });
    setAnswering(false);
    setError("");
    setRestart(false);
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || pending || !ready || solved) return;
    setError("");
    setPending(message);
    setRestart(false);
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: puzzle.id, mode, message, custom }),
        signal: AbortSignal.timeout(25000),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "요청을 처리하지 못했습니다.");
        return;
      }
      const reply = replySchema.parse(data);
      if (reply.mode !== mode) throw new Error("Invalid mode");
      save({
        ...session,
        turns: [
          ...session.turns,
          { message, reply, mock: response.headers.get("X-SoupLab-Mode") === "mock" },
        ],
      });
      setDrafts((old) => ({ ...old, [mode]: "" }));
      setAnswering(false);
    } catch {
      setError("사회자와 연결할 수 없습니다. 입력한 내용은 그대로 있으니 다시 전송해 주세요.");
    } finally {
      setPending("");
    }
  }

  return (
    <>
      <div className="mb-4 flex items-center justify-between text-[13px] text-muted">
        <Link href="/" className="flex items-center gap-2 hover:text-ink">
          <ArrowLeft size={16} />
          문제 목록
        </Link>
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {mock ? "모의 사회자 · 키워드 판정" : "AI 사회자"}
        </span>
      </div>
      <section className="surface overflow-hidden">
        <div className="relative isolate bg-[#12161a] p-5 text-white sm:p-7">
          <Image alt="" src={puzzle.image} fill preload className="-z-20 object-cover object-center" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/90 via-black/65 to-black/10" />
          <div className="flex items-center gap-3 text-sm">
            <Level level={puzzle.level} />
            {puzzle.category}
          </div>
          <h1 className="mt-3 text-[26px] font-extrabold tracking-tight sm:text-3xl">{puzzle.title}</h1>
        </div>
        <div className="p-5 sm:p-7">
          <p className="whitespace-pre-line leading-[1.85] sm:text-[17px]">{puzzle.scenario}</p>
          {puzzle.hints.slice(0, session.hints).map((hint, i) => (
            <div key={i} className="mt-3 rounded-lg bg-tint px-4 py-3 text-sm leading-relaxed">
              <strong className="mr-2 text-accent">힌트 {i + 1}</strong>
              {hint}
            </div>
          ))}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-4">
            <span className="flex items-center gap-2 text-sm text-muted">
              <MessageCircle size={16} />
              질문 <b className="text-ink">{countQuestions(session)}회</b>
            </span>
            {!solved && (
              <button
                type="button"
                disabled={!ready || !!pending || session.hints >= 2}
                className="secondary gap-1.5 px-3 text-accent"
                onClick={() => save({ ...session, hints: Math.min(2, session.hints + 1) })}
              >
                <Lightbulb size={16} />
                힌트 보기 <span className="ml-1 text-xs tabular-nums">{session.hints}/2</span>
              </button>
            )}
          </div>
        </div>
      </section>
      {saveError && (
        <p role="alert" className="mt-3 text-sm text-[var(--bad)]">
          기기에 저장할 수 없어 이 화면을 나가면 새 기록이 사라질 수 있습니다.
        </p>
      )}
      {solved && <ResultCard puzzle={puzzle} session={session} reset={() => setRestart(true)} />}
      {restart && (
        <div className="surface my-4 flex flex-wrap items-center gap-3 p-4 text-sm" role="alert">
          <span className="mr-auto">이 문제의 대화와 힌트, 결과를 지우고 다시 시작할까요?</span>
          <button className="secondary" onClick={() => setRestart(false)}>
            취소
          </button>
          <button className="primary" onClick={reset}>
            다시 시작
          </button>
        </div>
      )}
      <section className="surface mt-5 overflow-hidden" aria-label="추리 대화">
        <div
          ref={log}
          role="log"
          aria-live="polite"
          aria-label="대화 내역"
          tabIndex={0}
          className="max-h-[50dvh] min-h-[180px] space-y-5 overflow-y-auto p-4 focus-visible:-outline-offset-4 sm:min-h-[220px] sm:p-6"
        >
          <Host>어떤 점이 궁금하신가요? 예 또는 아니오로 답할 수 있는 질문을 해주세요.</Host>
          {session.turns.map(({ message, reply }, index) => (
            <div className="space-y-5" key={index}>
              <p className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-tint px-4 py-3 text-[15px] leading-relaxed">
                {reply.mode === "answer" && <strong className="mr-2 text-xs text-accent">정답 제출</strong>}
                {message}
              </p>
              <HostAnswer reply={reply} />
            </div>
          ))}
          {pending && (
            <>
              <p className="ml-auto w-fit max-w-[85%] rounded-2xl bg-tint px-4 py-3">{pending}</p>
              <Host>
                <span className="flex items-center gap-2">
                  <LoaderCircle size={16} className="animate-spin" />
                  판정 중…
                </span>
              </Host>
            </>
          )}
        </div>
        {!solved && (
          <form className="border-t p-4 sm:p-5" onSubmit={send}>
            {error && (
              <p role="alert" className="mb-3 text-sm text-[var(--bad)]">
                {error}
              </p>
            )}
            <div className="mb-3 flex items-center justify-between gap-2">
              <button
                type="button"
                className={`secondary min-h-9 px-3 text-[13px] ${
                  answering ? "border-accent bg-tint text-accent" : ""
                }`}
                aria-pressed={answering}
                disabled={!!pending}
                onClick={() => {
                  setAnswering(!answering);
                  setError("");
                  input.current?.focus();
                }}
              >
                {answering ? <MessageCircle size={15} /> : <Check size={15} />}
                {answering ? "질문으로 돌아가기" : "정답 제출하기"}
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 text-[13px] text-soft hover:text-ink"
                disabled={!ready || !!pending || (!session.turns.length && !session.hints)}
                onClick={() => setRestart(!restart)}
              >
                <RotateCcw size={14} />
                처음부터
              </button>
            </div>
            {answering && (
              <p className="mb-3 text-[13px] font-medium text-accent">
                정답 제출 모드 · 사건의 원인과 과정을 설명하세요. {passScore}점 이상이면 해결됩니다.
              </p>
            )}
            <div className="flex items-end gap-2 rounded-xl border bg-canvas p-2 focus-within:border-accent">
              <textarea
                ref={input}
                rows={answering ? 4 : 2}
                disabled={!ready || !!pending}
                maxLength={1200}
                aria-label={answering ? "정답 입력" : "질문 입력"}
                placeholder={answering ? "당신이 추리한 진실은 무엇인가요?" : "AI 사회자에게 질문해 보세요."}
                className="min-w-0 flex-1 resize-none bg-transparent p-2 text-base leading-6 outline-none"
                value={draft}
                onChange={(e) => setDrafts({ ...drafts, [mode]: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                    e.preventDefault();
                    e.currentTarget.form?.requestSubmit();
                  }
                }}
              />
              <button
                type="submit"
                disabled={!ready || !!pending || !draft.trim()}
                className="primary min-h-10 min-w-10 px-2.5"
                aria-label={answering ? "정답 채점" : "질문 전송"}
              >
                {answering ? "채점" : <SendHorizontal size={18} />}
              </button>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-soft">
              {mock
                ? "모의 판정은 키워드를 사용해 실제 추리와 다를 수 있습니다."
                : "입력 내용이 OpenAI로 전송됩니다. 개인정보는 입력하지 마세요."}
            </p>
          </form>
        )}
      </section>
    </>
  );
}

export default function Game({ id, initial, mock }: { id: string; initial?: Puzzle; mock: boolean }) {
  const ready = useHydrated();
  const custom = !initial && ready ? library.get(id) : undefined;
  const puzzle = initial ?? (custom && publicPuzzle(custom));
  return (
    <div className="mx-auto max-w-[844px] px-[18px] pt-6 sm:px-8 sm:pt-8">
      {puzzle ? (
        <Conversation puzzle={puzzle} custom={custom} mock={mock} />
      ) : ready ? (
        <section className="surface p-8 text-center">
          <h1 className="mb-5 text-lg font-bold">이 브라우저에서 출제한 문제를 찾을 수 없습니다.</h1>
          <Link href="/" className="primary">
            문제 목록
          </Link>
        </section>
      ) : (
        <p role="status">문제를 불러오는 중…</p>
      )}
    </div>
  );
}
