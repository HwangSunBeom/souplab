import { publicMetadata } from "@/lib/site";
import PuzzleForm from "@/components/PuzzleForm";

export const metadata = {
  ...publicMetadata("/submit"),
  title: "문제 출제",
};

export default function Submit() {
  return (
    <div className="page">
      <h1 className="text-3xl font-bold">문제 출제</h1>
      <p className="mb-7 mt-3 text-[15px] leading-relaxed text-muted">
        직접 만든 문제는 이 브라우저에 저장되며 내 기록에서 다시 풀 수 있습니다.
      </p>
      <PuzzleForm />
    </div>
  );
}
