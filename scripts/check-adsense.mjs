// Read public HTML and text only. Do not execute scripts or request an ad.
const site = "https://souplab.beom.world";
const root = "https://beom.world";

async function read(url, type) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const destination = new URL(response.url);
    if (destination.protocol !== "https:" || !/(^|\.)beom\.world$/.test(destination.hostname)) {
      throw new Error("리디렉션 대상 확인 필요");
    }
    if (!response.headers.get("content-type")?.startsWith(type)) throw new Error(type + " 응답 필요");
    const text = await response.text();
    console.log("✓ " + url);
    return text;
  } catch (error) {
    console.error("✗ " + url + " — " + (error.cause?.code || error.message));
    process.exitCode = 1;
  }
}

const [home, appAds, rootAds] = await Promise.all([
  read(site + "/", "text/html"),
  read(site + "/ads.txt", "text/plain"),
  read(root + "/ads.txt", "text/plain"),
  read(root + "/", "text/html"),
]);

const tag = home?.match(/<meta\b[^>]*name="google-adsense-account"[^>]*>/i)?.[0];
const publisher = tag?.match(/content="ca-(pub-\d{16})"/i)?.[1];
if (!publisher) {
  console.error("✗ 수프연구소 홈의 google-adsense-account 메타 태그와 Production 게시자 ID를 확인하세요.");
  process.exitCode = 1;
} else {
  console.log("✓ 수프연구소 게시자 ID " + publisher);
  for (const [host, contents] of [[site, appAds], [root, rootAds]]) {
    if (contents === undefined) continue;
    const lines = contents.split(/\r?\n/).map((line) => line.split("#")[0].replace(/\s/g, "").toLowerCase());
    const direct = lines.includes(`google.com,${publisher},direct,f08c47fec0942fa0`);
    const delegated = host === root && lines.includes("subdomain=souplab.beom.world");
    if (!direct && !delegated) {
      console.error("✗ " + host + "/ads.txt에 해당 게시자 정보가 없습니다.");
      process.exitCode = 1;
    }
  }
}
if (!process.exitCode) console.log("✓ 공개 설정 확인 완료. 사이트 승인 상태는 AdSense에서 확인하세요.");
