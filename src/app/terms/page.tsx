import { publicMetadata } from "@/lib/site";
export const metadata = {
  ...publicMetadata("/terms"),

  title: "이용약관",
  description: "수프연구소의 플레이, 출제, 기록 관리 시 유의사항을 안내합니다.",
};

export default function Terms() {
  return (
    <article className="prose-page">
      <header>
        <h1>이용약관</h1>
        <p>수프연구소 로컬 테스트 버전 · 2027년 1월 1일</p>
      </header>
      <section>
        <h2>게임 이용</h2>
        <p>
          수프연구소에서는 문제 풀이, AI 또는 모의 사회자와의 대화, 개인 문제 출제를 체험할 수 있습니다. 자동
          판정에는 오류가 있을 수 있습니다. 테스트 문제의 평균 질문 횟수와 해결자 수는 예시입니다.
        </p>
      </section>
      <section>
        <h2>문제 출제와 결과 공유</h2>
        <p>
          직접 만들었거나 사용할 권한이 있는 내용만 입력하세요. 본인이나 타인을 식별할 수 있는 정보는 포함하지
          마세요. 출제 내용은 작성자의 브라우저에 저장됩니다. 다른 사람의 추리 기회를 위해 결과를 공유할 때는
          정답을 가려 주세요.
        </p>
      </section>
      <section>
        <h2>기록과 서비스 변경</h2>
        <p>
          브라우저 데이터 삭제, 기기 변경이나 테스트 버전의 업데이트로 기록이 사라질 수 있습니다. 소중한
          원고는 별도로 보관하세요. 테스트 중 기능이 변경되거나 일시 중단될 수 있습니다.
        </p>
      </section>
    </article>
  );
}
