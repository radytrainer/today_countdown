"use client";
import { useSyncExternalStore } from "react";

/* One shared clock. Each tick is scheduled for the next whole second, so it never drifts. */
let now = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function tick() {
  now = Date.now();
  listeners.forEach((l) => l());
  timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 4);
}
function wake() {
  if (document.visibilityState === "visible" && listeners.size) { clearTimeout(timer); tick(); }
}
export function subscribeNow(l: () => void) {
  if (!listeners.size) {
    now = Date.now();
    timer = setTimeout(tick, 1000 - (now % 1000) + 4);
    document.addEventListener("visibilitychange", wake);
  }
  listeners.add(l);
  return () => {
    listeners.delete(l);
    if (!listeners.size) { clearTimeout(timer); document.removeEventListener("visibilitychange", wake); }
  };
}
/** Milliseconds, updated every second. 0 while rendering on the server. */
export const useNow = () => useSyncExternalStore(subscribeNow, () => now || (now = Date.now()), () => 0);
