"use client";
import { AnimatePresence, motion } from "framer-motion";
import { type LucideIcon, Maximize2, Minimize2, Palette, Pencil, Quote, Share2, Sparkles, Type, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { showsQuotes } from "@/lib/quotes";
import { useDraft } from "@/store";
import { DesignCanvas } from "./DesignCanvas";
import { ExportDialog } from "./ExportDialog";
import { Welcome } from "./Extras";
import { EffectPicker, Moments } from "./Moments";
import { useReady } from "./Providers";
import { QuoteSwitch, useQuote } from "./Quotes";
import { Loader } from "./ui";
import { usePhone } from "./usePhone";

/** Where Close leads. Themes when the live page was opened directly or reloaded. */
let cameFrom = "/themes";

/**
 * Opens the live countdown. Must run inside a tap or click: browsers only grant real full screen then.
 * iPhones refuse it for web pages, so there the countdown fills the page instead.
 */
export function openLive(router: { push: (href: string) => void }) {
  if (matchMedia("(pointer: coarse)").matches) document.documentElement.requestFullscreen?.({ navigationUI: "hide" }).catch(() => {});
  cameFrom = location.pathname;
  router.push("/live");
}

function BarButton({ icon: Icon, label, name, expanded, onClick }: { icon: LucideIcon; label: string; name?: string; expanded?: boolean; onClick: () => void }) {
  return <button className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-semibold active:bg-white/20 aria-expanded:bg-white/20" aria-label={name} aria-expanded={expanded} onClick={onClick}><Icon className="size-[22px]" aria-hidden />{label}</button>;
}

export function Live() {
  const ready = useReady();
  const router = useRouter();
  const design = useDraft((s) => s.design);
  const update = useDraft((s) => s.update);
  const phone = usePhone();
  const [menu, setMenu] = useState(false);
  const menuOpen = useRef(false);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [controls, setControls] = useState(true);
  const [sharing, setSharing] = useState(false);
  const { quote, next, seen } = useQuote(design, sharing);
  const [full, setFull] = useState(false);
  const [canFull, setCanFull] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const reveal = useCallback(() => {
    setControls(true);
    clearTimeout(timer.current);
    // The controls wait while someone is choosing an effect
    if (!menuOpen.current) timer.current = setTimeout(() => setControls(false), 4000);
  }, []);
  const showMenu = useCallback((open: boolean) => { menuOpen.current = open; setMenu(open); reveal(); }, [reveal]);
  const leave = useCallback((href: string) => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    router.push(href);
  }, [router]);

  useEffect(() => {
    // Follows the page itself: rotation, full screen, and a window dragged to another monitor or projector
    const ro = new ResizeObserver(([e]) => { const { width: w, height: h } = e.contentRect; if (w && h) setSize((old) => (old?.w === w && old.h === h ? old : { w, h })); });
    if (box.current) ro.observe(box.current);
    const onFull = () => setFull(!!document.fullscreenElement);
    onFull();
    setCanFull(!!document.fullscreenEnabled);
    document.addEventListener("fullscreenchange", onFull);
    reveal();
    const root = document.documentElement;
    root.style.overflow = "hidden";
    // Keep the screen on; the lock is dropped whenever the page is hidden, so ask again on return
    let lock: WakeLockSentinel | undefined;
    let gone = false;
    const wake = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        lock = await navigator.wakeLock?.request("screen");
        if (gone) void lock?.release();
      } catch { /* low battery or unsupported */ }
    };
    void wake();
    document.addEventListener("visibilitychange", wake);
    return () => {
      gone = true;
      ro.disconnect();
      document.removeEventListener("fullscreenchange", onFull);
      document.removeEventListener("visibilitychange", wake);
      clearTimeout(timer.current);
      root.style.overflow = "";
      void lock?.release();
      // Covers the phone's own back button. Deferred, because strict mode remounts without leaving the page
      setTimeout(() => { if (location.pathname !== "/live" && document.fullscreenElement) void document.exitFullscreen().catch(() => {}); });
    };
  }, [reveal, ready]);

  const toggleFull = useCallback(() => {
    void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: "hide" })).catch(() => {});
  }, []);

  useEffect(() => {
    if (sharing) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") leave("/themes"); else { if (e.key.toLowerCase() === "f" && canFull && !e.ctrlKey && !e.metaKey) toggleFull(); reveal(); } };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [leave, reveal, sharing, canFull, toggleFull]);

  if (!ready) return <div className="fixed inset-0 bg-[#0a0610] text-white"><Loader label="Opening your countdown" /></div>;

  // Every screen, from a phone to a projector, is painted edge to edge in its own shape
  return (
    <div ref={box} className={`fixed inset-0 overflow-hidden bg-[#0a0610] ${controls ? "" : "cursor-none"}`} onPointerMove={(e) => { if (e.pointerType === "mouse") reveal(); }}>
      {size && (
        <button className="absolute inset-0 cursor-[inherit] focus-visible:outline-none" onClick={() => { if (menu) showMenu(false); else if (controls) setControls(false); else reveal(); }} aria-label={controls ? "Hide controls" : "Show controls"}>
          <DesignCanvas design={design} ratio={size.h / size.w} live message={quote} maxWidth={2560} label="Your live countdown" />
        </button>
      )}
      <Moments design={design} />
      <Welcome />
      {menu && controls && (
        <div className="absolute inset-x-0 bottom-[calc(6.25rem+env(safe-area-inset-bottom))] mx-auto w-fit max-w-[min(94vw,46rem)] rounded-3xl border border-white/20 bg-black/60 p-3 shadow-2xl backdrop-blur-xl">
          <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-white/15 px-1 pb-2 text-white">
            <QuoteSwitch dark design={design} update={update} className="max-sm:w-full" />
            {/* Everything steps aside, so the new one can be read */}
            {showsQuotes(design) && <button className="btn min-h-11 border border-white/25 px-4 text-[15px] hover:bg-white/15" onClick={() => { showMenu(false); setControls(false); next(); }}><Quote className="size-4" aria-hidden />Another quote</button>}
          </div>
          <p className="mb-2 px-1 text-sm text-white/80">Effects play every minute, and a bigger one every hour</p>
          <EffectPicker dark value={design.effect} onChange={(effect) => update({ effect })} className="overflow-x-auto pb-1 sm:flex-wrap" />
        </div>
      )}
      <AnimatePresence>
        {controls && phone && (
          <motion.div key="phone" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }} transition={{ duration: 0.22 }} onFocus={() => clearTimeout(timer.current)}
            className="absolute inset-x-2 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] mx-auto max-w-md text-white">
            <p className="mb-2 text-center text-sm font-medium [text-shadow:0_1px_6px_rgb(0_0_0/0.9)]">Tap the screen to hide or show these buttons</p>
            <div className="grid auto-cols-fr grid-flow-col rounded-3xl border border-white/20 bg-black/70 p-1.5 shadow-2xl backdrop-blur-xl">
              <BarButton icon={X} label="Close" onClick={() => leave(cameFrom)} />
              <BarButton icon={Type} label="Text" onClick={() => leave("/studio?panel=text")} />
              <BarButton icon={Palette} label="Theme" onClick={() => leave("/studio?panel=theme")} />
              <BarButton icon={Sparkles} label="Effects" expanded={menu} onClick={() => showMenu(!menu)} />
              {canFull && !full && <BarButton icon={Maximize2} label="Full" name="Full screen" onClick={toggleFull} />}
              <BarButton icon={Share2} label="Share" onClick={() => setSharing(true)} />
            </div>
          </motion.div>
        )}
        {controls && !phone && (
          <motion.div key="wide" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }} transition={{ duration: 0.22 }} onFocus={() => clearTimeout(timer.current)}
            className="absolute inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] mx-auto flex w-fit items-center gap-1 rounded-full border border-white/20 bg-black/60 p-1.5 text-white shadow-2xl backdrop-blur-xl">
            <button className="btn min-h-12 px-4 hover:bg-white/15" onClick={() => leave(cameFrom)}><X className="size-5" />Close</button>
            <button className="btn min-h-12 px-4 hover:bg-white/15" onClick={() => leave("/studio")}><Pencil className="size-5" /><span className="max-sm:sr-only">Edit</span></button>
            <button className="btn min-h-12 px-4 hover:bg-white/15 aria-expanded:bg-white/20" aria-expanded={menu} onClick={() => showMenu(!menu)}><Sparkles className="size-5" /><span className="max-sm:sr-only">Effects</span></button>
            {canFull && <button className="btn min-h-12 px-4 hover:bg-white/15" onClick={toggleFull} aria-label={full ? "Leave full screen" : "Full screen"}>{full ? <Minimize2 className="size-5" /> : <Maximize2 className="size-5" />}<span className="max-sm:hidden">{full ? "Exit full screen" : "Full screen"}</span></button>}
            <button className="btn min-h-12 bg-white px-5 text-[#1d1322] hover:bg-white/90" onClick={() => setSharing(true)}><Share2 className="size-5" />Share</button>
          </motion.div>
        )}
      </AnimatePresence>
      {sharing && <ExportDialog design={seen} open onClose={() => { setSharing(false); reveal(); }} initial="story" />}
    </div>
  );
}
