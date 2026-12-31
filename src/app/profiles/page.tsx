import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Gallery } from "@/components/Gallery";
import { FEATURES } from "@/lib/features";

export const metadata: Metadata = { title: "Profiles" };
export default function ProfilesPage() {
  if (!FEATURES.profiles) redirect("/themes");
  return <Suspense><Gallery kind="profile" /></Suspense>;
}
