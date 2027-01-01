import "server-only";

// Verification is independent of serving ads. Only public identifiers reach the page.
export function resolveAdSense(env: Readonly<Record<string, string | undefined>> = process.env) {
  if (env.VERCEL_ENV !== "production") return null;

  const publisher = env.ADSENSE_PUBLISHER_ID?.trim().replace(/^ca-/, "");
  const enabled = env.ADSENSE_ENABLED?.trim() === "true";
  if (!publisher && !enabled) return null;
  if (!publisher || !/^pub-\d{16}$/.test(publisher)) {
    throw new Error("ADSENSE_PUBLISHER_ID에 pub-와 숫자 16자리로 된 게시자 ID를 입력하세요.");
  }

  const slot = env.ADSENSE_HOME_SLOT?.trim();
  if (enabled && (!slot || !/^\d{1,20}$/.test(slot))) {
    throw new Error("광고를 켜려면 ADSENSE_HOME_SLOT에 숫자로 된 광고 단위 ID를 입력하세요.");
  }

  return { publisher, client: "ca-" + publisher, homeSlot: enabled ? slot : undefined };
}
