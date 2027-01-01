# beom.world에 수프연구소 연결하기

목표 주소는 **`https://souplab.beom.world`**입니다. 아래 주소는 구성 예시이며 실제 배포 상태를 나타내지 않습니다.

| 호스트 | 연결 대상 |
| --- | --- |
| `beom.world` | 추후 메인 사이트에 사용할 수 있도록 유지 |
| `souplab.beom.world` | 수프연구소 프로젝트의 Production 배포 |
| `blog.beom.world` | 추후 별도의 블로그 프로젝트 |

서비스마다 Vercel 프로젝트와 서브도메인을 하나씩 매칭하면 코드, 배포 시점, 환경 변수를 독립적으로 관리할 수 있습니다. 수프연구소 프로젝트에 루트 도메인, `www`, `*.beom.world`를 등록할 필요가 없습니다. 서브도메인을 만들 때마다 도메인을 새로 구입할 필요도 없습니다.

## 1. 프로젝트 준비

**첫 푸시 전에 GitHub의 공개 범위를 확인하세요.** `src/data/puzzles.ts`에는 정답과 채점 기준이 있고 테스트에도 정답 예시가 있습니다. 소스를 공개하지 않으려면 비공개 저장소를 사용하세요. Vercel의 배포 보호는 GitHub 저장소의 열람 권한을 바꾸지 않습니다.

저장소 루트에서 Node.js 22.x와 npm으로 검증합니다. `.nvmrc`와 `package.json`의 `engines.node`가 같은 버전을 지정합니다. 개발 도구는 Node.js 22.13 이상을 권장합니다.

```sh
nvm install
nvm use
npm ci
npm run check:deploy
npm audit
git status --short
```

`check:deploy`는 타입 검사, 린트, 테스트, 빌드를 실행합니다. 커밋에 `package-lock.json`과 빈 설정 예시인 `.env.example`을 포함하세요. 로컬 키가 있는 `.env.local`, `.vercel/`, `node_modules/`, `.next/`는 Git과 [Vercel 업로드](https://vercel.com/docs/deployments/vercel-ignore)에서 제외합니다.

### Vercel 프로젝트 설정

[Git 연동](https://vercel.com/docs/deployments/git)을 사용할 경우 첫 커밋을 푸시한 뒤 [Vercel 프로젝트 가져오기](https://vercel.com/new)에서 저장소를 선택합니다. `beom.world`를 관리하는 팀에서 작업하면 편리합니다.

| 항목 | 값 |
| --- | --- |
| Root Directory | 저장소 루트 `./` |
| Framework Preset | [Next.js](https://vercel.com/docs/frameworks/full-stack/nextjs) |
| Node.js | [22.x](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) |
| Install Command | `npm ci` |
| Build Command | 기본값 `npm run build` |
| Output Directory | Next.js 기본값 유지 |
| Production Branch | `main` |

첫 배포는 운영 배포일 수 있으므로 [배포 보호 설정](https://vercel.com/docs/deployment-protection)을 먼저 확인하세요. [Vercel 시스템 환경 변수](https://vercel.com/docs/environment-variables/system-environment-variables)를 활성화하고 `OPENAI_API_KEY`, `OPENAI_MODEL`, `SITE_URL`은 등록하지 않습니다. 첫 운영 배포에는 `VERCEL_PROJECT_PRODUCTION_URL`을 사용하고 해당 값이 없으면 `VERCEL_URL`을 사용합니다. Preview에서는 `VERCEL_URL`만 사용하고 검색 색인을 차단합니다.

배포 주소에서 `/play/glass`를 열어 **모의 사회자** 표시를 확인하고 “딸꾹질을 했나요?”를 입력합니다. “예”가 나오고 새로고침 후에도 질문이 남으면 게임과 저장 기능이 동작합니다. Preview의 `/robots.txt`에는 `Disallow: /`가 표시되고 `/sitemap.xml`은 비어 있어야 합니다.

### 방문 통계 켜기

1. [Vercel Web Analytics](https://vercel.com/d?title=Open+Web+Analytics&to=%2F%5Bteam%5D%2F%5Bproject%5D%2Fanalytics)에서 `souplab` 프로젝트를 선택하고 **Enable**을 누릅니다. 이미 활성화되어 있다면 다음 단계로 넘어갑니다.
2. Analytics 코드가 포함된 버전을 **Production**에 배포합니다. 활성화 전에 배포했다면 다시 배포하세요. 별도의 분석 키나 사용자 지정 도메인은 필요하지 않습니다.
3. 운영 사이트에서 홈과 문제 페이지를 차례로 방문한 뒤 **Analytics**에서 방문자 수와 페이지 조회수를 확인합니다. 집계가 보이지 않으면 브라우저 개발자 도구의 Network 탭에서 `/view`로 끝나는 요청이 성공하는지 확인하세요. [Vercel 설정 안내](https://vercel.com/docs/analytics/quickstart)

`VERCEL_ENV=production`에서만 분석 스크립트를 불러옵니다. 방문 URL에서 쿼리 문자열과 해시를 제거하고, 직접 만든 문제 경로는 모두 `/play/local`로 집계합니다. 질문, 정답, 점수에 대한 별도 이벤트는 전송하지 않습니다. [URL 필터링 안내](https://vercel.com/docs/analytics/redacting-sensitive-data)

## 2. 서브도메인 연결

AdSense를 사용할 경우 [사이트 인증과 루트 도메인의 ads.txt 설정](adsense.md)도 확인하세요. 광고 없이 사이트를 먼저 배포할 수 있습니다.

1. [Vercel 대시보드](https://vercel.com/dashboard)에서 **수프연구소 프로젝트 → Settings → Domains → Add Existing**을 선택합니다.
2. 도메인 칸에는 프로토콜 없이 **`souplab.beom.world`** 를 입력하고 **Production**에 연결합니다. 루트 도메인으로 리디렉션하지 않습니다.
3. 도메인 상태를 확인합니다. Vercel에서 구입한 도메인이 기본 네임서버를 그대로 사용 중이라면 [Vercel이 DNS를 관리](https://vercel.com/docs/domains/working-with-domains)합니다. 정상 연결되면 수동 DNS 작업은 끝입니다.
4. 다른 업체가 DNS를 관리 중이거나 Vercel에서 CNAME을 안내하는 경우, **현재 DNS 관리 업체**에서 아래 레코드만 설정합니다. 이름이 같은 기존 레코드가 있으면 사용처를 먼저 확인합니다.

| 종류 | 이름 | 값 |
| --- | --- | --- |
| CNAME | `souplab` | 해당 프로젝트의 **Settings → Domains**에 표시되는 CNAME 대상 전체 |

업체가 전체 호스트 이름을 요구하면 이름에 `souplab.beom.world`를 입력하세요. [CNAME 대상은 프로젝트마다 다릅니다](https://vercel.com/docs/domains/managing-dns-records). 루트의 A, 메일의 MX, 기존 TXT, 네임서버를 일괄 변경하지 마세요. 소유권 인증을 요청받은 경우에만 Vercel이 제시한 검증 레코드를 별도로 추가합니다.

## 3. 운영 주소 고정

프로젝트 **Settings → Environment Variables**에 아래 값 한 개를 **Production** 범위로 설정합니다. 이 값에는 `https://`가 필요합니다.

```dotenv
SITE_URL=https://souplab.beom.world
```

설정을 저장하고 [Production을 다시 배포](https://vercel.com/docs/environment-variables)하세요. 대표 주소, Open Graph, 사이트맵, robots.txt, 기본 문제의 결과 공유 링크에 사용됩니다. 로컬 개발에서는 이 값을 비워 두세요.

## 4. 연결 검증

Domains 화면에서 설정과 인증서가 정상이고 외부에서 열 수 있는 운영 페이지가 준비되면 다음을 실행합니다.

```sh
npm run check:domain
```

운영 도메인을 GET으로 조회해 HTTPS 응답, 홈 대표 주소, 검색 허용 여부, 사이트맵과 앱 설치 정보를 확인합니다. Vercel 인증으로 보호 중이면 비로그인 조회는 실패할 수 있습니다. API 호출과 DNS 변경은 하지 않습니다.

- 데스크톱과 모바일에서 `https://souplab.beom.world/play/glass`를 직접 열고 새로고침합니다. 해결한 뒤 결과에 같은 호스트가 복사되는지 확인합니다.
- 모바일 홈 화면에 추가할 때도 최종 서브도메인을 사용합니다. 현재 기록은 [브라우저의 출처별 localStorage](https://developer.mozilla.org/ko/docs/Web/API/Window/localStorage)에 저장됩니다. 로컬 개발 주소, Vercel 기본 주소와 운영 주소 사이에서 자동으로 이전되지 않습니다.
- 소셜 로그인 도입 시 서비스 복귀 주소를 운영 서브도메인에 맞춰 등록합니다. 실제 AI 키를 연결하기 전에는 요청량 제한과 비용 관리 대책을 준비합니다.
