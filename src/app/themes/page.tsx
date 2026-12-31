import type { Metadata } from "next";
import { Suspense } from "react";
import { Gallery } from "@/components/Gallery";

export const metadata: Metadata = { title: "Themes" };
export default function ThemesPage() {
  return <Suspense><Gallery kind="theme" /></Suspense>;
}
