"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

function beforeSend(event: BeforeSendEvent) {
  const { origin, pathname } = new URL(event.url, window.location.origin);
  const path = pathname.startsWith("/play/local-") ? "/play/local" : pathname;
  return { ...event, url: origin + path };
}

export default function WebAnalytics() {
  return <Analytics beforeSend={beforeSend} />;
}
