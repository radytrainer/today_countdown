import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Gallery } from "@/components/Gallery";
import { FEATURES } from "@/lib/features";

export const metadata: Metadata = { title: "Frames" };
export default function FramesPage() {
  if (!FEATURES.frames) redirect("/themes");
  return <Suspense><Gallery kind="frame" /></Suspense>;
}
