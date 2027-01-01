"use client";

import { ArrowRight, LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { categories, draftSchema, levels } from "@/lib/game";
import { library } from "@/lib/repository";

export default function PuzzleForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const data = new FormData(event.currentTarget);
    const result = draftSchema.safeParse({ ...Object.fromEntries(data), hints: data.getAll("hints") });
    if (!result.success) {
      setError("공백만 있는 항목이 없는지 확인해 주세요.");
      return;
    }
    if (result.data.hints[0] === result.data.hints[1]) {
      setError("두 번째 힌트에는 다른 단서를 적어 주세요.");
      return;
    }
    try {
      const puzzle = library.create(result.data);
      setSaving(true);
      router.push("/play/" + puzzle.id);
    } catch {
      setError("저장에 실패했습니다. 브라우저 저장 공간과 권한을 확인해 주세요.");
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6 text-[15px] font-semibold">
      <fieldset className="surface space-y-5 p-5 sm:p-7">
        <label className="block">
          제목
          <input className="field" name="title" required maxLength={48} placeholder="결말을 숨긴 짧은 제목" />
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label>
            난이도
            <select className="field" name="level">
              {levels.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label>
            카테고리
            <select className="field" name="category">
              {categories.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="block">
          공개 시나리오
          <textarea
            name="scenario"
            className="field"
            rows={5}
            required
            maxLength={900}
            placeholder="어떤 일이 벌어졌나요? 플레이어가 추리할 장면을 적어 주세요."
          />
        </label>
      </fieldset>
      <fieldset className="surface space-y-5 p-5 sm:p-7">
        <label className="block">
          <span className="flex items-center gap-2">
            <LockKeyhole size={16} className="text-accent" />
            숨겨진 진실 (정답)
          </span>
          <textarea
            className="field"
            name="truth"
            required
            rows={5}
            maxLength={1200}
            placeholder="왜 그런 일이 일어났나요? 채점의 기준이 될 진실을 적어 주세요."
          />
        </label>
        {[
          "첫 번째 단서로 추리의 방향을 알려 주세요.",
          "진실에 한 걸음 더 가까워지는 단서를 적어 주세요.",
        ].map((placeholder, i) => (
          <label className="block" key={i}>
            힌트 {i + 1}
            <input name="hints" className="field" required maxLength={160} placeholder={placeholder} />
          </label>
        ))}
      </fieldset>
      <p className="text-[13px] font-normal leading-relaxed text-soft">
        저장한 문제를 플레이하면 판정을 위해 시나리오와 정답이 서버로 전송됩니다. AI 모드에서는 OpenAI에도
        전달되므로 개인정보를 적지 마세요.
      </p>
      {error && (
        <p role="alert" className="text-sm text-[var(--bad)]">
          {error}
        </p>
      )}
      <button disabled={saving} className="primary min-h-12 w-full" type="submit">
        {saving ? "저장 완료" : "저장하고 플레이하기"}
        <ArrowRight size={17} />
      </button>
    </form>
  );
}
