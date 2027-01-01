import { z } from "zod";

export const levels = ["입문", "중급", "심화"] as const;
export const categories = ["미스터리", "일상", "반전"] as const;
export const verdicts = ["예", "아니오", "상관없습니다", "질문을 조금 더 구체적으로 해주세요"] as const;
export const passScore = 80;

const text = (max: number) => z.string().trim().min(1).max(max);
export const draftSchema = z.object({
  title: text(48),
  level: z.enum(levels),
  category: z.enum(categories),
  scenario: text(900),
  truth: text(1200),
  hints: z.tuple([text(160), text(160)]),
});
export const localId = z.string().regex(/^local-[a-z0-9-]{8,50}$/);
export const savedSchema = draftSchema.extend({ id: localId });
export const askSchema = z
  .object({
    id: text(60),
    mode: z.enum(["question", "answer"]),
    message: text(1200),
    custom: savedSchema.optional(),
  })
  .strict();

export type Draft = z.infer<typeof draftSchema>;
export type SavedPuzzle = z.infer<typeof savedSchema>;
export type Ask = z.infer<typeof askSchema>;
export type Puzzle = Omit<SavedPuzzle, "truth"> & {
  intro: string;
  image: string;
  average: number | null;
  solvers: number;
};
export type Story = SavedPuzzle & {
  rules?: {
    yes: RegExp;
    no: RegExp;
    criteria: RegExp[];
  };
};
export type Original = Story & Puzzle;
export type Judgment = { verdict: (typeof verdicts)[number]; comment: string } | { score: number };
export type Reply =
  | { mode: "question"; verdict: (typeof verdicts)[number]; comment: string }
  | { mode: "answer"; score: number; solved: false }
  | { mode: "answer"; score: number; solved: true; truth: string };

const question = z.object({ mode: z.literal("question"), verdict: z.enum(verdicts), comment: text(100) });
const answer = z.object({ mode: z.literal("answer"), score: z.number().int().min(0).max(100) });
export const replySchema = z.union([
  question,
  answer.extend({ solved: z.literal(false) }),
  answer.extend({ solved: z.literal(true), truth: text(1200) }),
]);
export const sessionSchema = z.object({
  hints: z.number().int().min(0).max(2),
  turns: z.array(z.object({ message: text(1200), reply: replySchema, mock: z.boolean() })),
});
export type Session = z.infer<typeof sessionSchema>;
export const newSession = (): Session => ({ hints: 0, turns: [] });
export const countQuestions = (s: Session) => s.turns.filter((t) => t.reply.mode === "question").length;
export function solution(s: Session) {
  const reply = s.turns.at(-1)?.reply;
  return reply?.mode === "answer" && reply.solved ? reply : undefined;
}
