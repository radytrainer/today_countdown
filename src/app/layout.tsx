import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/components/Providers";
import { Shell } from "@/components/Shell";
import "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Today Countdown", template: "%s | Today Countdown" },
  appleWebApp: { capable: true, title: "2027", statusBarStyle: "black-translucent" },
  description: "Turn what is left of today into something worth sharing. Pick a mood and a theme, make it yours, and save it as an image.",
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#fbf8fb" }, { media: "(prefers-color-scheme: dark)", color: "#130d17" }],
};

/** Sets light or dark before first paint, so the page never flashes. */
const modeScript = `try{var m=(JSON.parse(localStorage.getItem("today:prefs")||"{}").state||{}).mode;document.documentElement.dataset.mode=m==="dark"||m==="light"?m:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: modeScript }} /></head>
      <body>
        <Providers><Shell>{children}</Shell></Providers>
      </body>
    </html>
  );
}
