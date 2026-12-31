import type { Metadata } from "next";
import { Live } from "@/components/Live";

export const metadata: Metadata = { title: "Live countdown" };
export default function LivePage() {
  return <Live />;
}
