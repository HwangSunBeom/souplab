import { resolveSite } from "@/lib/site";
import { resolveAdSense } from "@/lib/adsense";
import InstallLink from "@/components/InstallLink";
import WebAnalytics from "@/components/WebAnalytics";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import "./globals.css";

const site = resolveSite();
const ads = resolveAdSense();

export const metadata: Metadata = {
  metadataBase: site.url,
  other: ads ? { "google-adsense-account": ads.client } : undefined,
  robots: site.preview ? { index: false, follow: false } : undefined,
  title: {
    default: "수프연구소 | AI와 함께하는 바다거북스프 추리 게임",
    template: "%s | 수프연구소",
  },
  description:
    "한 문장에 숨은 진실을 찾아보세요. AI 사회자에게 질문하며 미스터리, 일상, 반전 바다거북스프 문제를 풀고 직접 출제할 수 있습니다.",
  applicationName: "수프연구소",
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  appleWebApp: {
    capable: true,
    title: "수프연구소",
    statusBarStyle: "default",
  },
};
export const viewport: Viewport = {
  themeColor: "#101113",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body className="flex min-h-dvh flex-col pt-[env(safe-area-inset-top)]">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:bg-panel focus:p-3"
        >
          본문으로 이동
        </a>
        <Header />
        <main id="content" className="flex-1 pb-16">
          {children}
        </main>
        <footer className="border-t pb-[env(safe-area-inset-bottom)] text-[13px] text-soft">
          <div className="wrap flex flex-col-reverse items-center justify-between gap-4 py-7 sm:flex-row">
            <span>© SoupLab · 수프연구소</span>
            <nav
              aria-label="서비스 정보"
              className="flex flex-wrap justify-center gap-x-5 gap-y-2"
            >
              <InstallLink />
              <Link className="hover:text-ink" href="/about">
                게임 소개
              </Link>
              <Link className="hover:text-ink" href="/privacy">
                개인정보처리방침
              </Link>
              <Link className="hover:text-ink" href="/terms">
                이용약관
              </Link>
            </nav>
          </div>
        </footer>
        {process.env.VERCEL_ENV === "production" && <WebAnalytics />}
      </body>
    </html>
  );
}
