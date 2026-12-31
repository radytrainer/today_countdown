"use client";
import { ArrowLeft, Check, Dices, Ellipsis, Image as ImageIcon, type LucideIcon, Maximize2, Palette, RotateCcw, Save, Share2, SwatchBook, Type, Undo2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { QuoteSwitch } from "@/components/Quotes";
import { getCategory } from "@/designs/categories";
import { THEMES, getTheme } from "@/designs/registry";
import { type Design, TEXT_LIMITS, type TextField, createDesign, randomize, resolveText } from "@/lib/design";
import { toast, useDraft, useLibrary, usePrefs } from "@/store";
import { DesignCanvas } from "./DesignCanvas";
import { ExportDialog } from "./ExportDialog";
import { NameStylePicker } from "./Extras";
import { kindView, sampleFor } from "./Gallery";
import { openLive } from "./Live";
import { EffectPicker, Moments } from "./Moments";
import { type PanelProps, PhotoPanel, StylePanel, Views } from "./StudioPanels";
import { CategoryChips } from "./ui";

const TOOLS = [
  { id: "text", label: "Text", icon: Type },
  { id: "theme", label: "Theme", icon: Palette },
  { id: "photo", label: "Photos", icon: ImageIcon },
  { id: "style", label: "Style", icon: SwatchBook },
  { id: "more", label: "More", icon: Ellipsis },
] as const;
type Tool = (typeof TOOLS)[number]["id"];

/** The part of the page above the on-screen keyboard. Browsers lay fixed boxes out behind the keyboard, so the editor follows this instead. */
function useVisible() {
  const [box, setBox] = useState(() => ({ w: innerWidth, h: innerHeight, top: 0 }));
  useEffect(() => {
    const v = window.visualViewport;
    const read = () => setBox(v ? { w: innerWidth, h: v.height, top: v.offsetTop } : { w: innerWidth, h: innerHeight, top: 0 });
    read();
    const to = v ?? window;
    to.addEventListener("resize", read);
    to.addEventListener("scroll", read);
    return () => { to.removeEventListener("resize", read); to.removeEventListener("scroll", read); };
  }, []);
  return box;
}

/** One step back per pause in the editing, so a typed word is undone at once and not letter by letter. */
function useUndo(design: Design, replace: (d: Design) => void) {
  const [past, setPast] = useState<Design[]>([]);
  const settled = useRef(design);
  useEffect(() => {
    if (design === settled.current) return;
    const t = setTimeout(() => {
      const before = settled.current;
      settled.current = design;
      setPast((p) => [...p.slice(-29), before]);
    }, 600);
    return () => clearTimeout(t);
  }, [design]);
  const undo = () => {
    // A change made a moment ago has not been written down yet
    if (design !== settled.current) return replace(settled.current);
    const before = past.at(-1);
    if (!before) return;
    settled.current = before;
    setPast(past.slice(0, -1));
    replace(before);
  };
  return { undo, canUndo: past.length > 0 || design !== settled.current };
}

/** The studio for phones: the countdown fills the screen, and the tools open from the bottom under the thumb. */
export function PhoneEditor({ start }: { start: string | null }) {
  const router = useRouter();
  const { design, update, replace } = useDraft();
  const { undo, canUndo } = useUndo(design, replace);
  const [tool, setTool] = useState<Tool | null>(TOOLS.find((t) => t.id === start)?.id ?? null);
  const [typing, setTyping] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const visible = useVisible();
  const blurred = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.editor = "";
    root.style.overflow = "hidden";
    return () => { delete root.dataset.editor; root.style.overflow = ""; clearTimeout(blurred.current); };
  }, []);
  const measure = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setStage({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const sideways = visible.w > 640 && visible.w > innerHeight;
  // Shown in the shape of this phone, as it will look live. Too little room for that: the poster shape, which stays readable
  const own = innerHeight / innerWidth;
  const ratio = tool && !sideways && stage.h / own < 190 ? 1.25 : own;
  const width = Math.floor(Math.min(stage.w, stage.h / ratio));
  const isField = (t: EventTarget) => t instanceof HTMLTextAreaElement || (t instanceof HTMLInputElement && ["text", ""].includes(t.type));

  return (
    <div className="fixed inset-x-0 z-40 flex flex-col bg-sunken" style={{ top: visible.top, height: visible.h }}
      onFocus={(e) => { if (isField(e.target)) { clearTimeout(blurred.current); setTyping(true); } }}
      // Late, so that the button being tapped does not move away under the finger
      onBlur={(e) => { if (isField(e.target)) blurred.current = setTimeout(() => setTyping(false), 250); }}>
      <h1 className="sr-only">Edit your countdown</h1>
      <div className={`flex shrink-0 items-center gap-1 px-2 pt-[calc(0.375rem+env(safe-area-inset-top))] pb-1.5 ${typing && visible.h < 480 ? "hidden" : ""}`}>
        <button className="icon-btn" onClick={() => router.push("/")} aria-label="Back to Today"><ArrowLeft className="size-6" /></button>
        <button className="icon-btn disabled:opacity-35" onClick={undo} disabled={!canUndo} aria-label="Undo"><Undo2 className="size-6" /></button>
        <button className="btn-primary ml-auto px-4" onClick={() => openLive(router)}><Maximize2 className="size-[18px]" aria-hidden />Show countdown</button>
      </div>

      <div className={`flex min-h-0 flex-1 ${sideways ? "flex-row" : "flex-col"}`}>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col px-3 pb-2">
          <div ref={measure} className="grid min-h-0 flex-1 place-items-center overflow-hidden">
            {width > 0 && stage.h > 96 && (
              <button className="relative block" style={{ width }} onClick={() => setTool("text")} aria-label="Change the text">
                <DesignCanvas design={design} ratio={ratio} live label={`Live preview: ${getTheme(design.themeId).name}`} className="rounded-2xl shadow-card" />
                <Moments design={design} className="rounded-2xl" />
              </button>
            )}
          </div>
          {!tool && <p className="pt-2 text-center text-sm text-muted">Tap the picture to change the text</p>}
        </div>

        {tool && (
          <section aria-label={TOOLS.find((t) => t.id === tool)!.label} className={`flex shrink-0 flex-col bg-surface shadow-[0_-8px_30px_-12px_rgb(48_18_56/0.35)] ${sideways ? "w-[52%] rounded-tl-3xl" : `rounded-t-3xl ${typing ? "h-[11.75rem]" : tool === "photo" && getTheme(design.themeId).link ? "h-[60%]" : "h-[46%]"}`}`}>
            {tool === "text"
              ? <TextSheet design={design} update={update} done={<Done typing={typing} onClose={() => setTool(null)} />} />
              : (
                <>
                  <div className="flex shrink-0 items-center justify-between py-1.5 pr-2 pl-4"><h2 className="text-lg font-bold">{TOOLS.find((t) => t.id === tool)!.label}</h2><Done typing={typing} onClose={() => setTool(null)} /></div>
                  <div key={tool} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-1 pb-5">
                    {tool === "theme" && <ThemeSheet design={design} update={update} onMap={() => setTool("photo")} />}
                    {tool === "photo" && <PhotoPanel design={design} update={update} onAvatar={() => {}} onPoster={() => {}} />}
                    {tool === "style" && <StylePanel design={design} update={update} />}
                    {tool === "more" && <MoreSheet design={design} update={update} replace={replace} onShare={() => setSharing(true)} />}
                  </div>
                </>
              )}
          </section>
        )}
      </div>

      {!typing && (
        <div role="group" aria-label="Editing tools" className="grid shrink-0 auto-cols-fr grid-flow-col border-t border-line bg-surface px-1 pb-[env(safe-area-inset-bottom)]">
          {TOOLS.map(({ id, label, icon: Icon }) => (
            <button key={id} aria-pressed={tool === id} onClick={() => setTool(tool === id ? null : id)} className="flex h-16 flex-col items-center justify-center gap-1 text-[13px] font-semibold text-muted aria-pressed:text-accent">
              <Icon className="size-6" aria-hidden />{label}
            </button>
          ))}
        </div>
      )}
      {sharing && <ExportDialog design={design} open onClose={() => setSharing(false)} initial="story" />}
    </div>
  );
}

/** First puts the keyboard away, then the sheet. */
function Done({ typing, onClose }: { typing: boolean; onClose: () => void }) {
  return <button className="btn shrink-0 px-3 text-accent max-[374px]:px-2" onClick={() => { if (typing) (document.activeElement as HTMLElement | null)?.blur(); else onClose(); }}><Check className="size-5 max-[374px]:hidden" aria-hidden />Done</button>;
}

const PARTS = [["headline", "Title"], ["names", "Names"], ["message", "Message"], ["date", "Date"]] as const;
/** One thing at a time, so the field and the picture both stay in view above the keyboard. */
function TextSheet({ design, update, done }: PanelProps & { done: ReactNode }) {
  const [part, setPart] = useState<(typeof PARTS)[number][0]>("headline");
  const t = resolveText(design, new Date());
  const set = (k: TextField, v: string) => update((d) => ({ text: { ...d.text, [k]: v } }));
  const restore = (...keys: TextField[]) => keys.some((k) => design.text[k] !== undefined) && (
    <button className="mt-1 flex min-h-11 items-center gap-2 text-[15px] font-semibold text-accent" onClick={() => update((d) => ({ text: Object.fromEntries(Object.entries(d.text).filter(([k]) => !keys.includes(k as TextField))) }))}><RotateCcw className="size-4" aria-hidden />Use the original words</button>
  );
  const field = (k: TextField, label: string, area = false) => {
    const props = { id: `p-${k}`, value: t[k], maxLength: TEXT_LIMITS[k], className: "field min-h-12 pr-11", autoComplete: "off", enterKeyHint: "done" as const,
      onChange: (e: { target: { value: string } }) => set(k, e.target.value.replace(/\n/g, " ")),
      onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.blur(); } } };
    return (
      <div className="min-w-0 flex-1">
        <label className="label" htmlFor={`p-${k}`}>{label}<span className="font-normal text-muted tabular-nums">{t[k].length}/{TEXT_LIMITS[k]}</span></label>
        <div className="relative">
          {area ? <textarea rows={2} {...props} className={`${props.className} block resize-none`} /> : <input type="text" {...props} />}
          {!!t[k] && <button className="absolute top-0.5 right-0 grid size-11 place-items-center text-muted" aria-label={`Clear ${label.toLowerCase()}`} onPointerDown={(e) => e.preventDefault()} onClick={() => { set(k, ""); document.getElementById(`p-${k}`)?.focus(); }}><X className="size-5" /></button>}
        </div>
      </div>
    );
  };
  return (
    <>
      <div className="flex shrink-0 items-center py-1.5 pr-1 pl-2">
        <div className="rail flex-1 gap-0.5!" role="group" aria-label="Which text">
          {PARTS.map(([id, label]) => <button key={id} aria-pressed={part === id} onClick={() => setPart(id)} className="min-h-11 shrink-0 rounded-full px-3 text-[15px] max-[374px]:px-2 max-[374px]:text-sm font-semibold text-muted aria-pressed:bg-accent-soft aria-pressed:text-ink">{label}</button>)}
        </div>
        {done}
      </div>
      <div key={part} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-1.5 pb-5">
        {part === "headline" && <>{field("headline", "Title")}{restore("headline")}<p className="mt-1 text-sm text-muted">Leave it empty to hide it.</p></>}
        {part === "names" && (
          <>
            <div className="flex gap-3">{field("nameA", "First name")}{field("nameB", "Second name")}</div>
            {restore("nameA", "nameB")}
            <h3 className="label mt-4">Name style</h3>
            <NameStylePicker value={design.nameStyle} onChange={(nameStyle) => update({ nameStyle })} className="-mx-4 overflow-x-auto px-4 pb-1" />
            {design.nameStyle !== "classic" && (
              <div className="mt-3 grid grid-cols-2 rounded-full bg-sunken p-1" role="group" aria-label="Where the names go">
                {(["top", "bottom"] as const).map((s) => <button key={s} aria-pressed={design.nameSpot === s} onClick={() => update({ nameSpot: s })} className="min-h-11 rounded-full text-[15px] font-semibold text-muted aria-pressed:bg-surface aria-pressed:text-ink aria-pressed:shadow-card">{s === "top" ? "On top" : "At the bottom"}</button>)}
              </div>
            )}
          </>
        )}
        {part === "message" && (
          <>
            {field("message", "Message", true)}
            {restore("message")}
            <h3 className="mt-3 mb-2 text-sm text-muted">Or tap one of ours</h3>
            <div className="flex flex-col gap-2">
              {getCategory(design.category).quotes.map((q) => <button key={q} aria-pressed={t.message === q} onClick={() => set("message", q)} className="min-h-12 rounded-xl bg-sunken px-3.5 py-2 text-left text-[15px] aria-pressed:bg-accent-soft aria-pressed:font-semibold">{q}</button>)}
            </div>
            <QuoteSwitch design={design} update={update} className="mt-3 w-full" />
            <p className="text-sm text-muted">A new one that fits the theme every 20 seconds, taking turns with a message you type yourself.</p>
          </>
        )}
        {part === "date" && (
          <>
            <label className="label" htmlFor="p-date">A date that matters</label>
            <input id="p-date" type="date" className="field min-h-12" value={design.milestone.date} onChange={(e) => update((d) => ({ milestone: { ...d.milestone, date: e.target.value } }))} />
            <label className="label mt-3" htmlFor="p-what">What it is</label>
            <input id="p-what" type="text" className="field min-h-12" placeholder="us, graduation…" maxLength={28} enterKeyHint="done" onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} value={design.milestone.label} onChange={(e) => update((d) => ({ milestone: { ...d.milestone, label: e.target.value } }))} />
            <p className="mt-2 text-sm text-muted">{t.milestone ? `Shows as “${t.milestone}”.` : "Past dates count the days since. Future dates count down."}</p>
          </>
        )}
      </div>
    </>
  );
}

function ThemeSheet({ design, update, onMap }: PanelProps & { onMap: () => void }) {
  const setCategory = useDraft((s) => s.setCategory);
  const [places, setPlaces] = useState(getTheme(design.themeId).collection === "cambodia");
  const list = THEMES.filter((t) => (t.collection === "cambodia") === places);
  return (
    <>
      <div className="mb-4 grid grid-cols-2 rounded-full bg-sunken p-1" role="group" aria-label="Kind of theme">
        {([[true, "Provinces"], [false, "Love and life"]] as const).map(([v, l]) => <button key={l} aria-pressed={places === v} onClick={() => setPlaces(v)} className="min-h-11 rounded-full text-[15px] font-semibold text-muted aria-pressed:bg-surface aria-pressed:text-ink aria-pressed:shadow-card">{l}</button>)}
      </div>
      {places ? <Views design={design} update={update} className="mb-4" /> : <CategoryChips value={design.category} onChange={(c) => c && setCategory(c)} className="-mx-4 mb-4 px-4" />}
      <div className="grid grid-cols-3 gap-3">
        {list.map((d) => (
          <button key={d.id} className="group min-w-0 text-left" aria-pressed={design.themeId === d.id} onClick={() => { update((x) => ({ themeId: d.id, view: "", colors: { ...x.colors, theme: {} } })); if (d.link) onMap(); }}>
            <DesignCanvas design={sampleFor("theme", d)} {...kindView.theme} label="" className="rounded-xl ring-accent ring-offset-2 ring-offset-surface group-aria-pressed:ring-3" />
            <span className="mt-1.5 block truncate text-sm font-semibold">{d.name}</span>
          </button>
        ))}
      </div>
    </>
  );
}

function MoreSheet({ design, update, replace, onShare }: PanelProps & { replace: (d: Design) => void; onShare: () => void }) {
  const router = useRouter();
  const save = useLibrary((s) => s.save);
  const touch = usePrefs((s) => s.touch);
  const row = (Icon: LucideIcon, label: string, onClick: () => void) => <button className="flex min-h-14 w-full items-center gap-3.5 text-left text-base font-semibold" onClick={onClick}><Icon className="size-[22px] text-accent" aria-hidden />{label}</button>;
  return (
    <>
      <div className="divide-y divide-line">
        {row(Share2, "Share or download", onShare)}
        {row(Save, "Save to my designs", () => {
          if (save(design)) { touch(design.themeId); toast("Saved on this phone", "ok", { label: "View", run: () => router.push("/saved") }); }
          else toast("This phone is out of space for designs. Delete a saved one and try again.", "error");
        })}
        {row(Dices, "Surprise me", () => replace(randomize(design)))}
        {row(RotateCcw, "Start again", () => { replace(createDesign(design.category)); toast("Everything reset. Undo brings it back."); })}
      </div>
      <h3 className="label mt-4">Effect every minute and hour</h3>
      <EffectPicker value={design.effect} onChange={(effect) => update({ effect })} className="flex-wrap" />
    </>
  );
}
