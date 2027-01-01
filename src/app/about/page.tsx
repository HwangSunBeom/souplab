import { publicMetadata } from "@/lib/site";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata = {
  ...publicMetadata("/about"),

  title: "게임 소개와 추리 가이드",
  description: "바다거북스프의 규칙, AI 사회자에게 좋은 질문을 하는 방법과 추리 예시를 배워 보세요.",
};

export default function About() {
  return (
    <article className="prose-page">
      <header>
        <h1>바다거북스프, 어떻게 풀까요?</h1>
        <p>
          수프연구소는 짧고 이상한 이야기 뒤에 숨겨진 사정을 알아내는 추리 게임입니다. 바다거북스프라는 이름은
          이 유형의 대표적인 수수께끼에서 왔습니다. 혼자서도 플레이할 수 있도록 AI가 사회자를 맡습니다.
        </p>
      </header>
      <section>
        <h2>장면을 읽고, 가정을 하나씩 확인하세요</h2>
        <p>
          먼저 시나리오에 실제로 적힌 사실과 내가 상상해서 덧붙인 사실을 나눠 보세요. “그곳은 실내인가요?”처럼
          하나씩 묻는 편이 좋습니다. “실내이고 밤인가요?”라고 물으면 어느 쪽 때문에 틀렸는지 알기 어렵습니다.
        </p>
        <p>
          사회자는 사실과 일치하면 ‘예’, 어긋나면 ‘아니오’라고 답합니다. 결말과 무관하면 ‘상관없습니다’,
          질문이 모호하면 ‘질문을 조금 더 구체적으로 해주세요’라고 답합니다.
        </p>
      </section>
      <section className="surface p-6">
        <h2>연습 문제 · 빈 가방</h2>
        <p>
          한 여자가 무거운 가방을 들고 집을 나섰다. 길에서 만난 사람들이 내용물을 하나씩 가져갔지만, 여자는 빈
          가방을 보고 뿌듯해했다.
        </p>
        <p>
          “물건을 도둑맞았나요?” → 아니오
          <br />
          “여자가 직접 나눠 줬나요?” → 예<br />
          “일과 관련이 있나요?” → 예
        </p>
        <details className="mt-4">
          <summary className="cursor-pointer font-semibold text-accent">연습 문제 해설 보기</summary>
          <p className="mt-3">
            여자가 맡은 일은 거리에서 축제 안내 책자를 나눠 주는 것이었습니다. 가방이 비었다는 건 준비한
            책자를 모두 전달했다는 뜻이죠.
          </p>
        </details>
      </section>
      <section>
        <h2>막히면 힌트를 쓰고, 원인을 설명하세요</h2>
        <p>
          문제마다 힌트를 두 개까지 열 수 있습니다. 단서가 모였다면 ‘정답 제출하기’를 누르고 인물의 행동과 그
          이유를 함께 적어 보세요. 100점 만점에 80점 이상이면 전체 해설이 열립니다. 그전까지는 계속 질문하거나
          다시 제출할 수 있습니다.
        </p>
        <p>
          화면에 ‘모의 사회자’라고 쓰여 있으면 키워드로 답하는 연습 모드입니다. 부정문과 비유를 잘못 해석할 수
          있으니 짧은 질문을 사용해 주세요.
        </p>
      </section>
      <section id="install">
        <h2>기기에 설치해 두기</h2>
        <p>
          설치를 지원하는 데스크톱이나 Android 브라우저에서는 주소창 또는 브라우저 메뉴에서 앱 설치를
          선택하세요. iPhone이나 iPad의 Safari에서는 공유 메뉴에서 ‘홈 화면에 추가’를 선택하세요. 게임 진행과
          판정에는 서버 연결이 필요합니다.
        </p>
      </section>
      <Link href="/" className="primary">
        문제 고르기 <ArrowRight size={17} />
      </Link>
    </article>
  );
}
