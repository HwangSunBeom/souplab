import { publicMetadata } from "@/lib/site";
export const metadata = {
  ...publicMetadata("/privacy"),

  title: "개인정보처리방침",
  description: "수프연구소의 기기 내 저장 정보, AI 판정 시 전송 항목, 방문 통계, 광고 쿠키와 기록 삭제 방법입니다.",
};

export default function Privacy() {
  return (
    <article className="prose-page">
      <header>
        <h1>개인정보처리방침</h1>
        <p>수프연구소 테스트 버전 · 2027년 1월 2일</p>
      </header>
      <section>
        <h2>기기에 남는 정보</h2>
        <p>
          별도의 회원가입은 없습니다. 출제한 문제와 정답, 북마크, 질문과 답변, 사용한 힌트, 점수 및 테마
          선택은 브라우저의 로컬 저장소에 남습니다. 같은 브라우저 프로필을 쓰는 사람은 이 내용을 볼 수
          있습니다.
        </p>
        <p>
          브라우저의 사이트 데이터 삭제 기능으로 기록과 캐시를 지울 수 있습니다. 삭제하면 별도로 복구할 수
          없으며 다른 기기로 자동 동기화되지 않습니다.
        </p>
      </section>
      <section>
        <h2>사회자에게 질문하거나 정답을 제출할 때</h2>
        <p>
          판정을 위해 문제 식별자, 입력 내용과 모드가 서버로 전송됩니다. 직접 만든 문제라면 제목과 분류,
          시나리오, 정답, 힌트도 전송됩니다. 수프연구소 앱은 판정 요청을 별도의 서버 데이터베이스에 저장하지
          않습니다.
        </p>
        <p>
          모의 모드에서는 앱 서버가 직접 판정합니다. AI 모드에서는 시나리오, 정답, 이번 입력을 OpenAI API에
          전달합니다. 이전 대화 전체는 보내지 않습니다. 외부 서비스의 처리 및 보관에 관한 내용은{" "}
          <a href="https://platform.openai.com/docs/guides/your-data">OpenAI 데이터 처리 안내</a>에서 확인할
          수 있습니다.
        </p>
      </section>
      <section>
        <h2>방문 통계</h2>
        <p>
          운영 사이트에서는 방문자 수와 페이지 조회수를 파악하기 위해 Vercel Web Analytics를 사용합니다.
          Vercel은 방문 시각, 페이지 경로, 유입 경로, 대략적인 접속 지역, 기기와 브라우저 정보를 처리합니다.
        </p>
        <p>
          방문 페이지 주소에서 쿼리 문자열과 해시를 제거하고, 직접 만든 문제는 고유 번호를 제외한 하나의
          경로로 집계합니다. 질문, 정답, 점수는 방문 통계로 보내지 않습니다. 자세한 내용은{" "}
          <a href="https://vercel.com/docs/analytics/privacy-policy">Vercel의 방문 통계 데이터 처리 안내</a>에서
          확인할 수 있습니다.
        </p>
      </section>
      <section>
        <h2>광고와 쿠키</h2>
        <p>
          홈에 Google AdSense 광고가 표시되는 경우 Google과 제휴 광고 사업자는 광고 게재와 효과 측정,
          부정 사용 방지를 위해 브라우저에 쿠키를 저장하거나 읽고 웹 비콘, IP 주소, 기기 정보와 방문
          페이지 주소를 이용할 수 있습니다. 광고 설정과 동의 여부에 따라 이 사이트와 다른 사이트의 방문
          기록을 바탕으로 맞춤 광고가 표시될 수 있습니다.
        </p>
        <p>
          <a href="https://policies.google.com/technologies/partner-sites?hl=ko">Google의 데이터 이용 방식</a>을
          확인하고 <a href="https://myadcenter.google.com/">내 광고 센터</a>에서 맞춤 광고를 끌 수 있습니다.
          다른 참여 광고 사업자의 설정은 <a href="https://optout.aboutads.info/">AdChoices</a>에서
          관리할 수 있습니다. 브라우저 설정에서도 쿠키를 제한하거나 삭제할 수 있습니다.
        </p>
      </section>
      <section>
        <h2>결과 공유</h2>
        <p>
          결과 복사 버튼을 누르면 제목과 플레이 성적이 기기의 클립보드에 복사되며, 기본 문제에는 문제 링크도
          포함됩니다. 외부로 자동 게시되지 않습니다.
        </p>
      </section>
    </article>
  );
}
