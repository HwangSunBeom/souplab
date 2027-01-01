# 수프연구소 · SoupLab

AI 사회자와 함께 숨겨진 진실을 찾아가는 한국어 바다거북스프 게임입니다. 하나의 Next.js App Router 프로젝트로 반응형 웹과 설치형 PWA를 제공합니다. TypeScript, Tailwind CSS, React, Zod, Lucide를 사용합니다.

[Vercel 배포와 souplab.beom.world 연결 안내](docs/vercel.md)에서 프로젝트 설정, [Web Analytics 활성화](docs/vercel.md#방문-통계-켜기), DNS 연결, 배포 후 확인 순서를 볼 수 있습니다.

[Google AdSense 설정 안내](docs/adsense.md)에서 사이트 심사, 루트 도메인의 `ads.txt`, 광고 게재와 지급 준비를 확인하세요. 광고는 기본적으로 꺼져 있습니다.

## 1. 로컬에서 시작하기

`package.json`이 있는 저장소 루트에서 실행하세요. `.nvmrc`와 Vercel은 Node.js 22.x를 사용합니다. 개발 도구 호환성을 위해 22.13 이상을 권장합니다.

```sh
nvm install
nvm use
node -v
npm ci
npm run dev
```

[로컬 게임 열기](http://localhost:3000)에서 **물 한 잔**을 골라 “남자가 목이 말랐나요?”라고 질문해 보세요. API 키 없이 시작하면 모의 사회자가 답합니다. 개발 서버는 이 컴퓨터의 루프백 주소에서만 접속할 수 있습니다. 중지는 Ctrl+C입니다.

이미 Node.js 22.x를 사용 중이면 `nvm` 단계는 생략할 수 있습니다. 설치를 마친 뒤에는 같은 환경에서 `npm run dev`로 다시 시작합니다.

## 2. 게임 흐름 확인하기

1. 메인에서 카테고리, 난이도, 정렬 및 제목 검색을 조합합니다. 오늘의 추천은 한국 날짜를 기준으로 순환하고 메인은 한 시간 간격으로 재생성됩니다.
2. 문제 카드나 추천 배너에서 게임을 시작하세요. Enter로 전송하고 Shift+Enter로 줄을 바꿉니다. 힌트는 두 개까지 사용할 수 있습니다.
3. **정답 제출하기**로 전환해 사건의 이유를 설명하고 **채점**을 누릅니다. 정답 시도는 질문 횟수에 포함되지 않습니다. 80점 이상이면 전체 해설과 결과 카드가 열립니다. 복사 문구에는 정답이 포함되지 않습니다.
4. **내 기록**에서 진행 중인 문제, 해결한 문제, 북마크와 출제 문제를 볼 수 있습니다. 같은 브라우저에서 같은 주소로 다시 열면 이어서 플레이할 수 있습니다.
5. **문제 출제**에서 작성하고 저장하면 새 문제의 플레이 화면으로 이동합니다. 직접 만든 문제는 이 브라우저에만 있으므로 결과 복사 시 링크를 제외합니다.

<details>
<summary>모의 모드에서 해결 화면까지 확인할 예시 (스포일러)</summary>

**물 한 잔**의 질문으로 “딸꾹질을 했나요?”를 입력하면 ‘예’가 나옵니다. 정답 모드에서 “바텐더가 남자를 깜짝 놀라게 해 딸꾹질을 멈췄다.”를 제출하면 100점입니다. 모의 모드는 기본 문제의 핵심 키워드와 직접 만든 문제의 두 글자 조합 일치율을 사용합니다. 표현이나 부정문을 잘못 해석할 수 있습니다.

</details>

## 3. 실제 AI 연결하기

`.env.local`이 아직 없을 때만 예시 파일을 복사합니다.

```sh
cp -n .env.example .env.local
```

- `OPENAI_API_KEY`에 서버용 키를 넣고 개발 서버를 재시작합니다. 키에는 `NEXT_PUBLIC_`을 붙이지 마세요. [OpenAI 빠른 시작](https://developers.openai.com/api/docs/quickstart)에서 발급 방법을 확인할 수 있습니다.
- `OPENAI_MODEL`은 기본값이 `gpt-5.4-mini`입니다. 다른 모델을 쓰려면 Responses API와 [구조화된 출력](https://developers.openai.com/api/docs/guides/structured-outputs)을 지원해야 합니다.
- `SITE_URL`은 로컬과 첫 Vercel 배포에서는 비워 둡니다. 도메인 연결 후 Production에만 `https://souplab.beom.world`를 설정하고 다시 배포하세요.

키가 없으면 앱 서버가 모의 판정을 합니다. 키가 있으면 이번 입력, 공개 시나리오와 정답을 OpenAI에 전달합니다. 대화 기록 전체는 보내지 않습니다. 키를 설정한 상태에서 응답 오류가 발생하면 입력을 유지하고 재시도를 안내합니다. 실제 API 호출에는 비용이 발생할 수 있습니다.

### API 직접 확인하기

개발 서버 실행 중 다른 터미널에서 보냅니다.

```sh
curl -sS http://127.0.0.1:3000/api/ask \
  -H 'Content-Type: application/json' \
  -d '{"id":"glass","mode":"question","message":"딸꾹질을 했나요?"}'
```

| 모드 | 정상 응답 |
| --- | --- |
| `question` | `mode`, 지정된 네 판정 중 하나인 `verdict`, 한 문장 이내의 `comment` |
| `answer` | `mode`, 정수 `score`, `solved`와 해결 시에만 `truth` |

서버는 요청 형식, 모드, 문제 식별자와 메시지 길이를 검증합니다. 기본 문제의 정답과 판정 기준은 서버에서 조회합니다. 개인 출제 문제는 요청에 `custom` 객체를 동봉합니다. 저장 시에는 서버로 보내지 않습니다.

## 4. 설치형 앱 테스트하기

개발 서버를 먼저 중지하세요. 개발 환경에서는 광고 자리만 표시하며 서비스 워커를 새로 등록하지 않습니다.

```sh
npm run build
npm start
```

- **데스크톱**에서 [로컬 사이트](http://localhost:3000)를 열고 설치 가능한 브라우저의 주소창 또는 푸터에서 **앱 설치**를 선택합니다. 버튼이 없으면 푸터의 설치 안내를 확인하세요.
- **모바일**에서는 폰이 접근할 수 있는 HTTPS 주소가 필요합니다. 휴대폰의 localhost는 휴대폰 자체입니다. 아래 배포 준비 후 HTTPS로 호스팅한 URL을 열고 Android에서는 브라우저 메뉴의 앱 설치, iPhone이나 iPad에서는 Safari 공유 메뉴의 홈 화면에 추가를 선택하세요.
- 설치 후에도 Next.js 서버가 실행 중이어야 합니다. 첫 온라인 방문 이후 연결이 끊기면 새 페이지 요청에 오프라인 안내를 표시합니다. 채팅과 정답 API 응답은 캐시하지 않습니다.

이 버전의 설치 단위는 [Next.js PWA](https://nextjs.org/docs/app/guides/progressive-web-apps)입니다. 스토어 제출용 네이티브 패키지는 포함하지 않습니다. 향후 네이티브 기능이 필요하면 웹 화면을 재사용하고 AI 판정 서버는 별도 HTTPS 서비스로 유지하세요.

## 5. 코드를 읽는 순서

| 파일 | 역할 |
| --- | --- |
| `src/app/page.tsx`, `src/components/Featured.tsx`, `PuzzleShelf.tsx` | 추천 순서, 필터, 카드 목록 |
| `src/data/puzzles.ts` | 한국어 기본 문제 5개와 서버 전용 해설 및 판정 기준 |
| `src/lib/game.ts` | 공통 타입, 검증 스키마와 해결 기준 |
| `src/lib/repository.ts`, `catalog.ts` | 공개 데이터 변환, 서버 조회와 로컬 저장 |
| `src/app/play/[id]/page.tsx`, `src/components/Game.tsx`, `ResultCard.tsx` | 플레이, 기록 복원, 결과와 복사 |
| `src/app/api/ask/route.ts`, `src/lib/judge.ts` | 요청 검증, 프롬프트, 모의 판정, 점수 검증 |
| `src/app/submit/page.tsx`, `src/components/PuzzleForm.tsx` | 문제 작성과 저장 |
| `src/app/manifest.ts`, `public/sw.js`, `src/components/InstallLink.tsx` | 설치, 오프라인 안내 |
| `src/lib/adsense.ts`, `src/app/ads.txt/route.ts`, `src/components/AdSlot.tsx` | AdSense 인증, 판매자 정보와 홈 하단의 광고 한 자리 |
| `src/app/{about,privacy,terms}`, `robots.ts`, `sitemap.ts` | 안내 문서와 검색 색인 설정 |

삽화는 내장 이미지 생성 도구로 제작했습니다. [원본 프롬프트](docs/art-prompts.json)의 각 키에 대응하는 배너와 카드용 WebP는 [public/art](public/art)에 있습니다. 앱 아이콘 원본은 [mark.svg](public/mark.svg)입니다.

### 검증

```sh
npm run check:deploy
npm audit
```

`check:deploy`는 타입 생성과 검사, 린트, 테스트, 운영 빌드를 순서대로 실행합니다. 테스트에서는 외부 요청 없이 미리보기와 운영 주소, 한국 시간 기준 추천 순서, API 응답과 캐시 정책, 비공개 필드, 모의 정답 5개, 점수 경계, 입력 검증, 저장과 복원, 모의 OpenAI 응답, 설치 아이콘, 오프라인 동작을 확인합니다. `npm audit`에는 레지스트리 접속이 필요합니다.

## 공개 배포 전

- 기본 문제의 정답과 판정 기준은 `src/data/puzzles.ts`에 있습니다. GitHub에 올리기 전에 저장소의 공개 범위를 확인하세요. [배포 안내](docs/vercel.md)에 첫 배포와 도메인 연결 순서가 있습니다.
- 외부 공개 전 AI API에 요청량 제한, 사용자별 비용 한도와 모니터링을 적용하세요. 실제 키로 질문, 오답, 정답을 점검하고 모바일 및 데스크톱 설치를 실기기로 확인하세요.
- 문제 카드의 평균 질문 횟수와 해결자 수는 예시 데이터입니다. 운영 사이트의 방문자 수와 페이지 조회수는 Vercel Web Analytics에서 확인합니다. 개인정보처리방침과 이용약관은 테스트용 초안입니다. 실제 운영 주체, 연락처, 처리 업체, 보관 및 삭제 기준에 맞춰 검토하세요.
- Supabase를 연결할 때는 `catalog.list/get`에 공개 필드만 남기고 정답 조회는 서버의 `forJudge`로 분리하세요. 개인별 문제와 플레이 기록은 사용자 인증 및 행 단위 접근 제어를 적용한 뒤 `library` 호출부를 비동기로 전환하세요.
