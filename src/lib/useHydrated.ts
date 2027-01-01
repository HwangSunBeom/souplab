"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// Use the server snapshot during hydration, then allow browser-only reads.
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
