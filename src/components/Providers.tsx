"use client";
import { MotionConfig } from "framer-motion";
import { type ReactNode, createContext, useContext, useEffect, useState } from "react";
import { useDraft, useLibrary, usePrefs } from "@/store";

const Ready = createContext(false);
/** True once saved data has been read from this device. */
export const useReady = () => useContext(Ready);

export function Providers({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const mode = usePrefs((s) => s.mode);
  useEffect(() => {
    for (const store of [usePrefs, useDraft, useLibrary]) {
      try { void store.persist.rehydrate(); } catch { /* unreadable storage: start fresh */ }
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const media = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => { document.documentElement.dataset.mode = mode === "system" ? (media.matches ? "dark" : "light") : mode; };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [mode, ready]);
  return <Ready value={ready}><MotionConfig reducedMotion="user">{children}</MotionConfig></Ready>;
}
