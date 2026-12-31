"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, CircleUserRound, Frame, House, type LucideIcon, Moon, Palette, Sun, WandSparkles, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { FEATURES } from "@/lib/features";
import { usePrefs, useToasts } from "@/store";
import { useReady } from "./Providers";

const NAV: { href: string; label: string; /** Shorter word for the bar on phones. */ phone?: string; icon: LucideIcon }[] = [
  { href: "/", label: "Today", icon: House },
  { href: "/themes", label: "Themes", icon: Palette },
  { href: "/studio", label: "Studio", phone: "Edit", icon: WandSparkles },
  ...(FEATURES.frames ? [{ href: "/frames", label: "Frames", icon: Frame }] : []),
  ...(FEATURES.profiles ? [{ href: "/profiles", label: "Profiles", icon: CircleUserRound }] : []),
];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { hour12, set } = usePrefs();
  const ready = useReady();
  const toggleMode = () => set({ mode: document.documentElement.dataset.mode === "dark" ? "light" : "dark" });
  // The live countdown owns the whole screen
  if (path === "/live") return <><main id="main">{children}</main><Toasts /></>;
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="btn-primary fixed top-2 left-2 z-50 -translate-y-20 focus:translate-y-0">Skip to content</a>
      <header className="site-bar sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur-xl">
        <div className="page flex h-14 items-center gap-2 lg:h-16">
          <Link href="/" className="mr-auto flex min-h-11 items-center gap-2.5 font-display text-base font-bold tracking-tight whitespace-nowrap sm:text-lg">
            <svg viewBox="0 0 24 24" className="size-7" aria-hidden><circle cx="12" cy="12" r="8" fill="none" stroke="var(--line)" strokeWidth="4" /><path d="M12 4a8 8 0 1 1-8 8" fill="none" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" /></svg>
            <span>Today<span className="max-[367px]:hidden"> Countdown</span></span>
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={path === n.href ? "page" : undefined} className="relative rounded-full px-4 py-2.5 text-[15px] font-medium text-muted transition-colors hover:text-ink aria-[current=page]:text-ink">
                {path === n.href && <motion.span layoutId="nav" className="absolute inset-0 -z-10 rounded-full bg-sunken" transition={{ type: "spring", bounce: 0.18, duration: 0.45 }} />}
                {n.label}
              </Link>
            ))}
          </nav>
          <button className="btn min-w-14 px-2 text-sm hover:bg-sunken" onClick={() => set({ hour12: !hour12 })} aria-label={`Clock format is ${hour12 ? "12" : "24"}-hour. Switch to ${hour12 ? "24" : "12"}-hour.`}>
            {ready && !hour12 ? "24h" : "12h"}
          </button>
          <button className="icon-btn" onClick={toggleMode} aria-label="Switch between light and dark">
            <Moon className="size-5 [[data-mode=dark]_&]:hidden" /><Sun className="hidden size-5 [[data-mode=dark]_&]:block" />
          </button>
          <Link href="/saved" className="icon-btn aria-[current=page]:bg-sunken" aria-label="Saved designs" aria-current={path === "/saved" ? "page" : undefined}><Bookmark className="size-5" /></Link>
        </div>
      </header>
      <main id="main" className="flex-1 pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-0">{children}</main>
      <nav aria-label="Main" className="site-bar fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        <ul className="grid auto-cols-fr grid-flow-col">
          {NAV.map(({ href, label, phone, icon: Icon }) => (
            <li key={href}>
              <Link href={href} aria-current={path === href ? "page" : undefined} className="flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted aria-[current=page]:text-accent">
                <Icon className="size-[22px]" aria-hidden />{phone ?? label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Toasts />
    </div>
  );
}

function Toasts() {
  const { list, dismiss } = useToasts();
  return (
    // A popover sits in the top layer, so messages stay visible above open dialogs.
    <div ref={(el) => { if (el && list.length) { try { el.hidePopover(); el.showPopover(); } catch { /* older browsers show it in place */ } } }} popover="manual" role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-auto bottom-[calc(5.5rem+env(safe-area-inset-bottom))] m-0 w-full flex-col items-center gap-2 overflow-visible bg-transparent px-4 [&:popover-open]:flex md:top-20 md:bottom-auto">
      <AnimatePresence>
        {list.map((t) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} className="pointer-events-auto flex max-w-md items-center gap-1 rounded-2xl bg-ink py-1.5 pr-1.5 pl-4 text-[15px] text-bg shadow-card">
            <span className="py-1.5">{t.text}</span>
            {t.action && <button className="min-h-11 px-3 font-bold underline underline-offset-4" onClick={() => { t.action?.run(); dismiss(t.id); }}>{t.action.label}</button>}
            <button className="grid size-11 place-items-center" aria-label="Dismiss" onClick={() => dismiss(t.id)}><X className="size-4" /></button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
