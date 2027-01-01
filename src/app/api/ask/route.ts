import { catalog } from "@/lib/catalog";
import { askSchema } from "@/lib/game";
import { aiJudge, mockJudge, result } from "@/lib/judge";

const failure = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return failure("JSON 형식으로 보내 주세요.", 415);
  }
  if (Number(request.headers.get("content-length")) > 24000) return failure("요청이 너무 깁니다.", 413);
  const body = await request.text();
  if (body.length > 12000) return failure("요청이 너무 깁니다.", 413);
  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    return failure("요청을 읽을 수 없습니다.");
  }
  const parsed = askSchema.safeParse(json);
  if (!parsed.success) return failure("문제 번호와 입력 내용을 확인해 주세요.");
  const ask = parsed.data;
  if (ask.custom && ask.id !== ask.custom.id) return failure("문제가 일치하지 않습니다.");
  const story = ask.custom ?? (await catalog.forJudge(ask.id));
  if (!story) return failure("문제를 찾지 못했습니다.", 404);

  const key = process.env.OPENAI_API_KEY?.trim();
  try {
    const judgment = key ? await aiJudge(story, ask, key) : mockJudge(story, ask);
    return Response.json(result(story, judgment), {
      headers: { "Cache-Control": "no-store", "X-SoupLab-Mode": key ? "ai" : "mock" },
    });
  } catch {
    return failure("AI 사회자의 응답을 받지 못했습니다. 잠시 후 다시 시도해 주세요.", 502);
  }
}
