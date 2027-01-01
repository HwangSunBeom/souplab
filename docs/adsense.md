# 수프연구소 Google AdSense 설정

수프연구소는 홈의 문제 목록과 추리 팁 아래에 반응형 디스플레이 광고 한 개를 표시할 수 있습니다. 초기 상태에서는 광고 요청이 없습니다. Vercel Web Analytics와 AdSense는 각각 설정합니다.

## 1. 사이트와 계정 준비

1. [Google AdSense](https://adsense.google.com/)에 로그인해 기존 계정을 확인하거나 가입합니다. 지급받을 이름과 주소 등 결제 정보는 Google 계정에서만 입력하세요.
2. **사이트**에서 `beom.world`의 등록 상태를 확인합니다. Google은 일반 하위 도메인을 [루트 사이트 단위로 관리](https://support.google.com/adsense/answer/12170421?hl=ko)합니다. 이미 해당 사이트가 **준비됨**이면 같은 계정의 게시자 ID를 사용합니다.
3. 새로 신청한다면 `https://beom.world/`와 [수프연구소](https://souplab.beom.world/)가 유효한 HTTPS 인증서로 열리고 로그인 없이 콘텐츠를 볼 수 있는지 확인합니다. 루트에 별도 사이트를 운영한다면 그 사이트에서 소유권을 확인하고 수프연구소로 가는 링크를 두세요. 루트가 비어 있으면 실제 공개 콘텐츠를 준비한 뒤 심사를 신청합니다.
4. 기본 문제와 삽화의 사용 권한, 독창적인 문제와 풀이 자료, 모바일 탐색, 운영자 연락처, 개인정보처리방침을 점검하세요. 현재 문제 카드의 평균 질문 횟수와 해결자 수는 예시입니다. [Google의 사이트 준비 안내](https://support.google.com/adsense/answer/7299563?hl=ko)를 참고하세요.

## 2. 광고 없이 소유권 확인

[게시자 ID](https://support.google.com/adsense/answer/105516?hl=ko)를 확인하고 Vercel의 **souplab → Settings → Environment Variables**에서 **Production** 범위에만 다음 값을 설정합니다. 저장 후 이 코드가 포함된 버전을 다시 배포합니다.

| 변수 | 심사 단계 | 광고를 게재할 때 |
| --- | --- | --- |
| `SITE_URL` | `https://souplab.beom.world` | 유지 |
| `ADSENSE_PUBLISHER_ID` | `pub-3804531540594594` | 유지 |
| `ADSENSE_HOME_SLOT` | 비워 두기 | 광고 코드의 `data-ad-slot` 숫자 |
| `ADSENSE_ENABLED` | `false` | `true` |

[수프연구소의 ads.txt](https://souplab.beom.world/ads.txt)는 [public/ads.txt](../public/ads.txt) 파일을 그대로 제공합니다. 환경 변수나 광고 게재 여부와 관계없이 공개됩니다. HTML의 `google-adsense-account` 메타 태그는 Vercel Production에 게시자 ID를 설정하면 생성됩니다. 게시자 계정을 바꿀 때는 파일과 환경 변수를 함께 수정하세요. Google 로그인 정보나 계좌 정보를 환경 변수에 넣지 마세요.

### 루트의 ads.txt 연결

이 프로젝트의 배포 범위는 `souplab.beom.world`입니다. [루트의 ads.txt](https://beom.world/ads.txt)는 루트 도메인을 관리하는 사이트에서 설정합니다.

- **같은 게시자 계정**이라면 수프연구소의 `/ads.txt`에 생성된 `google.com` 한 줄을 루트 파일에 추가합니다. 기존 판매자 행은 보존합니다. 루트에 다른 판매자가 없다면 루트의 `/ads.txt` 경로만 수프연구소의 `/ads.txt`로 리디렉션할 수도 있습니다.
- **게시자 계정이나 판매자가 서로 다르면** 루트 파일에 `subdomain=souplab.beom.world`를 추가하고 하위 도메인의 판매자 행은 이 앱에서 관리합니다.

[Google의 ads.txt 안내](https://support.google.com/adsense/answer/9785052?hl=en)에서 하위 도메인 선언과 리디렉션 조건을 확인할 수 있습니다. 루트 홈페이지와 메일용 DNS는 기존 운영 계획을 유지하세요.

배포 후 저장소에서 아래 명령을 실행합니다.

```sh
npm run check:domain
npm run check:adsense
```

두 번째 명령은 두 도메인의 홈과 `ads.txt`를 조회하고, 수프연구소의 메타 태그와 판매자 행이 일치하는지 확인합니다. 광고를 요청하지 않습니다. 실제 사이트 소유권과 승인 여부는 [AdSense의 사이트 연결 화면](https://support.google.com/adsense/answer/7584263?hl=ko)에서 확인합니다. 새 사이트라면 루트에서 설정한 인증 방식으로 확인을 마치고 **검토 요청**을 누릅니다.

## 3. 광고 게재 시작

1. AdSense에서 사이트 상태가 **준비됨**인지 확인합니다. **개인 정보 보호 및 메시지**에서 대상 지역에 필요한 안내와 동의 수단을 설정합니다. EEA, 영국, 스위스 방문자에게 개인 맞춤 광고를 게재하려면 [Google 인증 CMP](https://support.google.com/adsense/answer/13554116?hl=ko)가 필요합니다. Google의 유럽 규정 메시지를 사용한다면 실제로 게시했는지 확인하세요. 광고 활성화 변수는 동의를 관리하지 않습니다.
2. [개인정보처리방침](https://souplab.beom.world/privacy)에 실제 광고 사업자와 네트워크, 수집 항목, 운영 주체, 문의처 및 설정 변경 방법을 반영합니다. [Google의 공개 항목 안내](https://support.google.com/adsense/answer/1348695?hl=ko)를 확인하세요.
3. 수동 배치만 유지하려면 수프연구소에 적용되는 [자동 광고](https://support.google.com/adsense/answer/9261307?hl=ko)를 끕니다. 동일 도메인의 다른 서비스가 있다면 설정 적용 범위도 확인하세요.
4. **광고 → 광고 단위 기준 → 디스플레이 광고**에서 [반응형 단위](https://support.google.com/adsense/answer/9274025?hl=ko)를 만들고 숫자 ID를 `ADSENSE_HOME_SLOT`에 넣습니다. `ADSENSE_ENABLED=true`로 변경한 뒤 Production을 다시 배포합니다. 광고 코드는 앱에 포함되어 있으므로 별도로 붙여 넣지 않습니다.
5. 대표 주소로 접속해 홈에서만 광고가 표시되는지 확인합니다. 검색과 필터 변경은 광고를 새로 요청하지 않습니다. [게임 화면 배치 지침](https://support.google.com/adsense/answer/2768340?hl=ko)에 따라 플레이, 정답 결과, 출제, 내 기록에는 광고 단위를 두지 않습니다. 광고 차단 또는 미배정으로 광고가 보이지 않을 수도 있습니다. 직접 클릭하거나 클릭을 부탁하면 [무효 트래픽](https://support.google.com/adsense/answer/16737?hl=ko)이 될 수 있습니다.

**게재를 중지하려면** `ADSENSE_ENABLED=false`로 변경하고 Production을 다시 배포하세요. 게시자 ID를 유지하면 메타 태그와 판매자 정보는 남습니다.

## 4. 수익과 지급 확인

AdSense의 보고서에서 노출과 예상 수입을 확인합니다. **지급** 화면의 안내에 따라 세금 정보, 본인·주소 확인, 지급 수단 등록을 완료합니다. 계정의 지급 기준액과 보류 상태는 [Google 수입 지급 절차](https://support.google.com/adsense/answer/1709858?hl=ko)에서 확인하세요. 코드 연결만으로 사이트 승인이나 수익이 보장되지는 않습니다.
