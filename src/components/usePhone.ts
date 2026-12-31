"use client";
import { useSyncExternalStore } from "react";

/** Phones, upright or on their side. Tablets and small windows with a mouse keep the studio. The "phone" variant in globals.css is the same rule. */
const QUERY = "(max-width: 767px), (max-height: 500px) and (pointer: coarse)";
export const isPhone = () => matchMedia(QUERY).matches;
export const usePhone = () => useSyncExternalStore((tell) => {
  const m = matchMedia(QUERY);
  m.addEventListener("change", tell);
  return () => m.removeEventListener("change", tell);
}, isPhone, () => false);
