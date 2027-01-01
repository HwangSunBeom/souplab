const { test } = require("node:test");
const assert = require("node:assert/strict");
const load = require("./load.cjs");
const { POST } = load("@/app/api/ask/route");
const { puzzles } = load("@/data/puzzles");
const { catalog, dailySelection } = load("@/lib/catalog");
const { mockJudge, result } = load("@/lib/judge");
const { library, publicPuzzle } = load("@/lib/repository");
const { countQuestions, solution, newSession } = load("@/lib/game");

delete process.env.OPENAI_API_KEY;
const question = { id: "glass", mode: "question", message: "딸꾹질을 했나요?" };
const send = (body) =>
  POST(
    new Request("http://localhost/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

test("public data contains five distinct puzzles, two hints each, no answer keys", async () => {
  const list = await catalog.list();
  assert.equal(list.length, 5);
  assert.equal(new Set(list.map((p) => p.id)).size, 5);
  for (const item of list) {
    assert.equal(item.hints.length, 2);
    assert.ok(item.hints.every(Boolean));
    assert.ok(!("truth" in item || "rules" in item));
    assert.deepEqual(await catalog.get(item.id), item);
    assert.ok(!JSON.stringify(list).includes((await catalog.forJudge(item.id)).truth));
  }
});

test("the featured puzzle rotates at Korean midnight and wraps around", async () => {
  const midnight = Date.parse("2027-01-02T00:00:00+09:00");
  const { all, today } = await dailySelection(midnight);
  const before = await dailySelection(midnight - 1);
  assert.equal(before.today[0].id, all.at(-1).id);
  assert.deepEqual(today, all);
  assert.deepEqual((await dailySelection(midnight + 86400000)).today, [...all.slice(1), all[0]]);
});

test("mock questions return the four allowed verdicts, never the truth", async () => {
  for (const [message, expected] of [
    ["딸꾹질을 했나요?", "예"],
    ["갈증 때문인가요?", "아니오"],
    ["모자의 색깔이 중요한가요?", "상관없습니다"],
    ["왜?", "질문을 조금 더 구체적으로 해주세요"],
  ]) {
    const res = await send({ ...question, message });
    assert.equal(res.headers.get("Cache-Control"), "no-store");
    assert.equal(res.headers.get("X-SoupLab-Mode"), "mock");
    const reply = await res.json();
    assert.equal(reply.verdict, expected);
    assert.deepEqual(Object.keys(reply).sort(), ["comment", "mode", "verdict"]);
    assert.ok(reply.comment.length <= 60);
  }
});

test("every story has a playable mock solution and rejects an unrelated guess", async () => {
  const answers = {
    train: "세상을 떠난 아내가 녹음한 안내 방송을 듣기 위해서",
    glass: "바텐더가 손님을 놀라게 해 딸꾹질을 멈췄다.",
    lift: "남자는 키가 작아서 비 오는 날에만 우산으로 버튼을 누른다.",
    phone: "옆방의 남자가 코를 골아서 전화를 걸어 깨운 것이다.",
    light: "두 등대가 일직선으로 겹치는 곳이 안전한 항로다.",
  };
  for (const p of puzzles) {
    const body = { id: p.id, mode: "answer", message: answers[p.id] };
    const reply = await (await send(body)).json();
    assert.equal(reply.solved, true, p.id);
    assert.equal(reply.truth, p.truth);
    assert.ok(mockJudge(p, { ...body, message: "비밀 편지를 읽었다." }).score < 80);
  }
});

test("threshold is inclusive and unsuccessful answers do not disclose the truth", () => {
  const [story] = puzzles;
  assert.deepEqual(result(story, { score: 79 }), { mode: "answer", score: 79, solved: false });
  assert.equal(result(story, { score: 80 }).truth, story.truth);
});

test("malformed, unknown and forged requests are rejected", async () => {
  for (const invalid of [
    "{",
    { ...question, mode: "reveal" },
    { ...question, message: "   " },
    { ...question, message: "가".repeat(1201) },
    { ...question, score: 100 },
    { ...question, custom: { ...puzzles[0], id: "local-abcdef1234" } },
  ]) {
    assert.equal((await send(invalid)).status, 400);
  }
  assert.equal((await send({ ...question, id: "unknown" })).status, 404);
});

test("local creation, bookmark, progress and custom submission round trip", async () => {
  const map = new Map();
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => map.set(k, v),
    },
  });
  try {
    const story = library.create({ ...puzzles[0], truth: "거리에서 축제 책자를 나눠 주었다." });
    assert.deepEqual(library.get(story.id), story);
    assert.ok(!("truth" in publicPuzzle(story)));
    assert.deepEqual(library.toggle(story.id), [story.id]);
    assert.deepEqual(library.toggle(story.id), []);
    const session = newSession();
    const reply = await (
      await send({ mode: "answer", message: story.truth, id: story.id, custom: story })
    ).json();
    session.turns.push({ message: question.message, reply: await (await send(question)).json(), mock: true });
    session.turns.push({ message: story.truth, reply, mock: true });
    library.save(story.id, session);
    const saved = library.progress(story.id);
    assert.equal(countQuestions(saved), 1);
    assert.equal(solution(saved).score, 100);
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  }
});

test("simulated OpenAI response respects the schema, truncates extra sentences and fails closed", async (t) => {
  process.env.OPENAI_API_KEY = "unit-test-placeholder";
  t.after(() => {
    delete process.env.OPENAI_API_KEY;
  });
  let output = { verdict: "예", comment: "맞습니다. 다음 문장입니다." };
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      status: "completed",
      output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify(output) }] }],
    }),
  );
  const res = await send(question);
  assert.equal(res.headers.get("X-SoupLab-Mode"), "ai");
  assert.equal((await res.json()).comment, "맞습니다.");
  const options = JSON.parse(fetch.mock.calls[0].arguments[1].body);
  assert.equal(options.text.format.strict, true);
  assert.equal(options.store, false);
  output = { verdict: "아마도", comment: "잘 모르겠습니다." };
  assert.equal((await send(question)).status, 502);
  output = { score: 101 };
  assert.equal((await send({ ...question, mode: "answer" })).status, 502);
  output = { score: 80 };
  const solved = await send({ ...question, mode: "answer" });
  assert.equal((await solved.json()).truth, puzzles[0].truth);
});
