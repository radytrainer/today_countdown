import type { Metadata } from "next";
import { Suspense } from "react";
import { Studio } from "@/components/Studio";
import { Loader } from "@/components/ui";

export const metadata: Metadata = { title: "Studio" };
export default function StudioPage() {
  return <Suspense fallback={<Loader label="Setting up the studio" />}><Studio /></Suspense>;
}
