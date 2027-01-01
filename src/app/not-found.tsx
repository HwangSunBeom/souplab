import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page text-center">
      <h1 className="mb-6 text-2xl font-bold">페이지를 찾을 수 없습니다.</h1>
      <Link href="/" className="primary">
        문제 목록으로
      </Link>
    </div>
  );
}
