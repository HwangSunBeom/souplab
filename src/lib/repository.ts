import { z } from "zod";
import {
  draftSchema,
  newSession,
  savedSchema,
  sessionSchema,
  type Draft,
  type Original,
  type Puzzle,
  type SavedPuzzle,
  type Session,
} from "./game";

// Server components and route handlers inject the private data source.
// Only the fields on this allowlist are ever sent to a player.
export function publicPuzzle(p: SavedPuzzle | Original): Puzzle {
  const { id, title, level, category, scenario, hints } = p;
  const stats =
    "image" in p
      ? { intro: p.intro, image: p.image, average: p.average, solvers: p.solvers }
      : {
          intro: scenario,
          image: "/art/" + { 미스터리: "light", 일상: "lift", 반전: "glass" }[category] + ".webp",
          average: null,
          solvers: 0,
        };
  return { id, title, level, category, scenario, hints, ...stats };
}

export function createCatalog(source: Original[]) {
  return {
    async list() {
      return source.map(publicPuzzle);
    },
    async get(id: string) {
      const item = source.find((p) => p.id === id);
      return item && publicPuzzle(item);
    },
    async forJudge(id: string) {
      return source.find((p) => p.id === id);
    },
  };
}

const key = (name: string) => "souplab:v1:" + name;

function read<T>(name: string, schema: z.ZodType<T>, fallback: T): T {
  try {
    const value = localStorage.getItem(key(name));
    return value ? schema.parse(JSON.parse(value)) : fallback;
  } catch {
    return fallback;
  }
}

function write(name: string, value: unknown) {
  localStorage.setItem(key(name), JSON.stringify(value));
}

// Replacing this adapter with an authenticated repository does not affect scoring.
export const library = {
  list: () => read("drafts", z.array(savedSchema), []),
  get(id: string) {
    return this.list().find((item) => item.id === id);
  },
  create(draft: Draft) {
    const id = "local-" + (globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36));
    const item = { id, ...draftSchema.parse(draft) };
    write("drafts", [item, ...this.list()]);
    return item;
  },
  bookmarks: () => read("bookmarks", z.array(z.string()), []),
  toggle(id: string) {
    const old = this.bookmarks();
    const next = old.includes(id) ? old.filter((other) => other !== id) : [id, ...old];
    write("bookmarks", next);
    return next;
  },
  progress: (id: string) => read("play:" + id, sessionSchema, newSession()),
  save: (id: string, session: Session) => write("play:" + id, session),
  theme: () => read("theme", z.enum(["dark", "paper"]), "dark"),
  setTheme: (theme: "dark" | "paper") => write("theme", theme),
};
