import { resolveAdSense } from "@/lib/adsense";

export function GET() {
  const ads = resolveAdSense();
  if (!ads) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(`google.com, ${ads.publisher}, DIRECT, f08c47fec0942fa0\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
