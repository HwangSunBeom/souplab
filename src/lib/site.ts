import "server-only";

// Vercel passes hostnames without a scheme. Don't use an incoming Host header for public links.
export function resolveSite(env: Readonly<Record<string, string | undefined>> = process.env) {
  const hosted = !!env.VERCEL_ENV && env.VERCEL_ENV !== "development";
  const preview = hosted && env.VERCEL_ENV !== "production";
  const host = preview ? env.VERCEL_URL : env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL;
  const configured = preview ? undefined : env.SITE_URL?.trim();
  const address = configured || (hosted && host ? "https://" + host : "");
  if (hosted && !address) {
    throw new Error("Vercel의 시스템 환경 변수를 활성화하고 다시 배포하세요.");
  }
  const url = new URL(address || "http://localhost:3000");
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (
    (url.protocol !== "https:" && !(url.protocol === "http:" && !hosted && local)) ||
    (hosted && local) ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    url.username ||
    url.password
  ) {
    throw new Error("SITE_URL에는 경로가 없는 HTTPS 대표 주소를 입력하세요. 로컬에서는 비워 둘 수 있습니다.");
  }
  return { url, preview };
}

export function publicMetadata(path: string, image?: string) {
  const { url } = resolveSite();
  const canonical = new URL(path, url);
  return {
    alternates: { canonical },
    openGraph: {
      url: canonical,
      siteName: "수프연구소",
      locale: "ko_KR",
      images: image ? [new URL(image, url)] : undefined,
    },
  };
}
