// Checks public pages only. No credentials, DNS edits or AI calls.
const target = new URL(process.argv[2] || "https://souplab.beom.world");
if (target.protocol !== "https:" || target.href !== target.origin + "/") {
  throw new Error("경로 없이 https://로 시작하는 운영 주소를 입력하세요.");
}

async function read(path) {
  const url = new URL(path, target);
  const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(12000) });
  if (!response.ok) {
    const location = response.headers.get("location");
    throw new Error(path + " HTTP " + response.status + (location ? " → " + location : ""));
  }
  return response.text();
}

function check(ok, label) {
  if (!ok) throw new Error(label + " 확인 실패");
  console.log("✓ " + label);
}

try {
  console.log("수프연구소 운영 주소 점검 " + target.origin);
  const home = await read("/");
  const canonical = home.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/)?.[1];
  check(
    canonical && new URL(canonical).href === target.href && home.includes("수프연구소"),
    "HTTPS와 홈 대표 주소",
  );
  check(!/<meta\b[^>]*name="robots"[^>]*noindex/i.test(home), "운영 홈 검색 허용");
  const robots = await read("/robots.txt");
  check(robots.includes("Sitemap: " + target.origin + "/sitemap.xml"), "robots.txt의 사이트맵 주소");
  const sitemap = await read("/sitemap.xml");
  const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  check(
    pages.includes(target.origin + "/play/glass") &&
      pages.every((url) => new URL(url).origin === target.origin),
    "사이트맵의 공개 문제 주소",
  );
  const manifest = JSON.parse(await read("/manifest.webmanifest"));
  check(
    manifest.start_url === "/" && manifest.display === "standalone" && manifest.short_name === "수프연구소",
    "PWA 설치 정보",
  );
} catch (error) {
  console.error(error.cause?.code || error.message);
  console.error("Vercel의 Domains 연결 상태와 Production의 SITE_URL을 확인하세요.");
  process.exitCode = 1;
}
