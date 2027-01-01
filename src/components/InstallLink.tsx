"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useHydrated } from "@/lib/useHydrated";

interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallLink() {
  const router = useRouter();
  const ready = useHydrated();
  const [request, setRequest] = useState<InstallEvent>();
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    function capture(event: Event) {
      event.preventDefault();
      setRequest(event as InstallEvent);
    }
    function complete() {
      setInstalled(true);
    }
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", complete);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", complete);
    };
  }, []);

  async function install() {
    if (!request) return;
    setRequest(undefined);
    try {
      await request.prompt();
      if ((await request.userChoice).outcome === "accepted") setInstalled(true);
    } catch {
      router.push("/about#install");
    }
  }

  if (installed || (ready && window.matchMedia?.("(display-mode: standalone)").matches)) return null;
  return request ? (
    <button className="text-accent" onClick={install}>
      앱 설치
    </button>
  ) : (
    <Link className="hover:text-ink" href="/about#install">
      앱 설치 안내
    </Link>
  );
}
