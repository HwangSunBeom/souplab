"use client";

import Script from "next/script";
import { useRef, useState } from "react";
import { useHydrated } from "@/lib/useHydrated";

declare global {
  interface Window {
    adsbygoogle?: { push: (options: Record<string, never>) => unknown };
  }
}

type Props = { client?: string; slot?: string; origin: string };

export default function AdSlot({ client, slot, origin }: Props) {
  const ready = useHydrated();
  const unit = useRef<HTMLModElement>(null);
  const requested = useRef(false);
  const [failed, setFailed] = useState(false);

  if (process.env.NODE_ENV === "development") {
    return (
      <aside className="mx-auto mt-12 grid min-h-[100px] max-w-3xl place-items-center rounded-xl border border-dashed text-xs text-soft">
        광고 미리보기 · 반응형 디스플레이
      </aside>
    );
  }
  if (!client || !slot || failed || (ready && window.location.origin !== origin)) return null;

  function requestAd() {
    const element = unit.current;
    if (!element?.isConnected || requested.current || element.hasAttribute("data-adsbygoogle-status")) return;
    if (!window.adsbygoogle) {
      setFailed(true);
      return;
    }
    requested.current = true;
    try {
      window.adsbygoogle.push({});
    } catch {
      setFailed(true);
    }
  }

  return (
    <aside aria-label="광고" className="home-ad mx-auto mt-12 min-h-[124px] w-full max-w-[970px]">
      <p className="mb-2 text-center text-xs text-soft">광고</p>
      <ins
        ref={unit}
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="horizontal"
        data-full-width-responsive="false"
      />
      {ready && (
        <Script
          id="google-adsense"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
          crossOrigin="anonymous"
          strategy="afterInteractive"
          onReady={requestAd}
          onError={() => setFailed(true)}
        />
      )}
    </aside>
  );
}
