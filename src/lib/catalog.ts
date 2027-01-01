import "server-only";
import { puzzles } from "@/data/puzzles";
import { createCatalog } from "./repository";

export const catalog = createCatalog(puzzles);

export async function dailySelection(now = Date.now()) {
  const all = await catalog.list();
  const days = Math.floor((now + 9 * 3600000 - Date.UTC(2027, 0, 1)) / 86400000);
  const start = (((days - 1) % all.length) + all.length) % all.length;
  return { all, today: [...all.slice(start), ...all.slice(0, start)] };
}
