"use client";
import { motion } from "framer-motion";
import { Bookmark, CircleUserRound, Dices, Download, Frame, Image as ImageIcon, Maximize2, Palette, RotateCcw, SwatchBook, Type } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getProfile, getTheme } from "@/designs/registry";
import { type Design, createDesign, decodeDesign, newId, randomize } from "@/lib/design";
import { FEATURES } from "@/lib/features";
import { toast, useDraft, useLibrary, usePrefs } from "@/store";
import { DesignCanvas } from "./DesignCanvas";
import { ExportDialog } from "./ExportDialog";
import { openLive } from "./Live";
import { EffectPicker, Moments } from "./Moments";
import { PhoneEditor } from "./PhoneEditor";
import { useReady } from "./Providers";
import { PhotoPanel, Picker, StylePanel, TextPanel } from "./StudioPanels";
import { usePhone } from "./usePhone";
import { CategoryChips, Loader, Modal } from "./ui";

const ALL_PANELS = [
  { id: "theme", label: "Theme", icon: Palette },
  { id: "frame", label: "Frame", icon: Frame },
  { id: "profile", label: "Profile", icon: CircleUserRound },
  { id: "text", label: "Text", icon: Type },
  { id: "style", label: "Style", icon: SwatchBook },
  { id: "photo", label: "Photos", icon: ImageIcon },
] as const;
type PanelId = (typeof ALL_PANELS)[number]["id"];
const PANELS = ALL_PANELS.filter((p) => (p.id !== "frame" || FEATURES.frames) && (p.id !== "profile" || FEATURES.profiles));
const SHAPES = [{ id: "portrait", label: "Post", ratio: 1.25 }, { id: "story", label: "Story", ratio: 16 / 9 }, { id: "square", label: "Square", ratio: 1 }, { id: "screen", label: "Wide", ratio: 9 / 16 }] as const;

export function Studio() {
  const ready = useReady();
  const phone = usePhone();
  const params = useSearchParams();
  const router = useRouter();
  const { design, update, replace, setCategory } = useDraft();
  const save = useLibrary((s) => s.save);
  const touch = usePrefs((s) => s.touch);
  const asked = params.get("panel");
  const code = params.get("d");
  const [panel, setPanel] = useState<PanelId>(PANELS.find((p) => p.id === asked)?.id ?? "theme");
  const [view, setView] = useState<"poster" | "profile">(asked === "profile" && FEATURES.profiles ? "profile" : "poster");
  const [shapeId, setShape] = useState<(typeof SHAPES)[number]["id"]>("portrait");
  const [exporting, setExporting] = useState(false);
  const [full, setFull] = useState(false);
  const shape = SHAPES.find((s) => s.id === shapeId)!;
  const ratio = view === "profile" ? 1 : shape.ratio;

  useEffect(() => {
    if (!ready || !code) return;
    const shared = decodeDesign(code);
    if (shared) {
      const before = useDraft.getState().design;
      replace({ ...shared, id: newId() });
      toast("Shared design opened", "ok", { label: "Bring mine back", run: () => replace(before) });
    } else toast("That share link is damaged. Ask for a new one.", "error");
    router.replace("/studio");
  }, [ready, code, replace, router]);

  // Picking the map theme leads straight to its map
  const mapped = useRef(design.themeId);
  useEffect(() => {
    const was = mapped.current;
    mapped.current = design.themeId;
    if (ready && was !== design.themeId && getTheme(design.themeId).link) setPanel((p) => (p === "theme" ? "photo" : p));
  }, [design.themeId, ready]);

  if (!ready) return <Loader label="Setting up the studio" />;
  if (phone) return <PhoneEditor start={asked} />;

  const open = (id: PanelId) => {
    setPanel(id);
    if (id === "profile") setView("profile");
    if (id === "theme" || id === "frame") setView("poster");
  };
  const withUndo = (next: Design, message: string) => {
    replace(next);
    toast(message, "ok", { label: "Undo", run: () => replace(design) });
  };
  const onSave = () => {
    if (save(design)) {
      touch(design.themeId, design.frameId, design.profileId);
      toast("Saved on this device", "ok", { label: "View", run: () => router.push("/saved") });
    } else toast("This device is out of space for designs. Delete a saved one and try again.", "error");
  };
  const width = view === "profile" ? "min(100%, 34dvh)" : `min(100%, calc(36dvh / ${ratio}))`;
  const wide = view === "profile" ? "min(100%, 58dvh)" : `min(100%, calc((100dvh - 15.5rem) / ${ratio}))`;

  return (
    <div className="lg:grid lg:h-[calc(100dvh-4rem-1px)] lg:grid-cols-[27rem_minmax(0,1fr)]">
      <h1 className="sr-only">Studio</h1>
      <section aria-label="Preview" className="sticky top-14 z-20 flex flex-col border-b border-line bg-sunken lg:static lg:order-2 lg:border-0">
        <div className="flex items-center gap-1 px-2 pt-1.5 lg:px-5 lg:pt-4">
          {FEATURES.profiles && <div className="flex rounded-full bg-surface p-0.5" role="group" aria-label="What to preview">
            {(["poster", "profile"] as const).map((v) => (
              <button key={v} aria-pressed={view === v} onClick={() => setView(v)} className="relative min-h-10 rounded-full px-3.5 text-sm font-semibold text-muted aria-pressed:text-bg">
                {view === v && <motion.span layoutId="view" className="absolute inset-0 rounded-full bg-ink" transition={{ duration: 0.2 }} />}
                <span className="relative">{v === "poster" ? "Countdown" : "Avatar"}</span>
              </button>
            ))}
          </div>}
          <div className="ml-auto flex">
            <button className="icon-btn hover:bg-surface" onClick={() => withUndo(randomize(design), "Shuffled")} aria-label="Random design"><Dices className="size-5" /></button>
            <button className="icon-btn hover:bg-surface" onClick={() => withUndo(createDesign(design.category), "Everything reset")} aria-label="Reset design"><RotateCcw className="size-5" /></button>
            <button className="icon-btn hover:bg-surface" onClick={() => (view === "poster" ? openLive(router) : setFull(true))} aria-label="Full screen"><Maximize2 className="size-5" /></button>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center px-4 py-2 lg:py-5">
          <div className="relative w-(--w) lg:w-(--wl)" style={{ "--w": width, "--wl": wide } as React.CSSProperties}>
            <DesignCanvas design={design} kind={view} ratio={ratio} live label={`Live preview: ${view === "profile" ? getProfile(design.profileId).name : getTheme(design.themeId).name}`} className={`shadow-card ${view === "profile" ? "rounded-full" : "rounded-xl"}`} />
            {view === "poster" && <Moments design={design} className="rounded-xl" />}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 px-3 pb-2.5 lg:justify-center lg:pb-5">
          {view === "poster" && (
            <label className="mr-auto lg:mr-3"><span className="sr-only">Shape</span>
              <select className="min-h-11 rounded-full border border-line bg-surface px-3 text-[15px] font-medium" value={shapeId} onChange={(e) => setShape(e.target.value as typeof shapeId)}>
                {SHAPES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </label>
          )}
          <button className="btn-quiet px-4 max-lg:ml-auto" onClick={onSave}><Bookmark className="size-[18px]" />Save</button>
          <button className="btn-primary px-4" onClick={() => setExporting(true)}><Download className="size-[18px]" />Download</button>
        </div>
      </section>

      <section aria-label="Editor" className="flex min-h-0 min-w-0 flex-col lg:border-r lg:border-line">
        <div role="tablist" aria-label="Editing tools" className="grid auto-cols-fr grid-flow-col border-b border-line">
          {PANELS.map(({ id, label, icon: Icon }, i) => (
            <button key={id} role="tab" id={`tab-${id}`} aria-selected={panel === id} aria-controls="panel" tabIndex={panel === id ? 0 : -1} onClick={() => open(id)}
              onKeyDown={(e) => { const n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (n) { const next = PANELS[(i + n + PANELS.length) % PANELS.length].id; open(next); document.getElementById(`tab-${next}`)?.focus(); } }}
              className="relative flex h-15 flex-col items-center justify-center gap-1 text-xs font-semibold text-muted aria-selected:text-accent">
              <Icon className="size-5" aria-hidden />{label}
              {panel === id && <motion.span layoutId="tab" className="absolute inset-x-2 bottom-0 h-[3px] rounded-full bg-accent" transition={{ duration: 0.2 }} />}
            </button>
          ))}
        </div>
        <div id="panel" role="tabpanel" aria-labelledby={`tab-${panel}`} className="p-4 lg:flex-1 lg:overflow-y-auto lg:p-5">
          {panel === "theme" && (
            <>
              <h2 className="label">Your status</h2>
              <CategoryChips value={design.category} onChange={(c) => c && setCategory(c)} className="-mx-4 mb-5 px-4 lg:-mx-5 lg:px-5" />
              <h2 className="label">Effect every minute and hour</h2>
              <EffectPicker value={design.effect} onChange={(effect) => update({ effect })} className="-mx-4 mb-5 overflow-x-auto px-4 pb-2 lg:-mx-5 lg:px-5" />
            </>
          )}
          {(panel === "theme" || panel === "frame" || panel === "profile") && <Picker kind={panel} design={design} update={update} />}
          {panel === "text" && <TextPanel design={design} update={update} />}
          {panel === "style" && <StylePanel design={design} update={update} />}
          {panel === "photo" && <PhotoPanel design={design} update={update} onAvatar={() => setView("profile")} onPoster={() => setView("poster")} />}
        </div>
      </section>

      {exporting && <ExportDialog design={design} open onClose={() => setExporting(false)} initial={view === "profile" ? "avatar" : shapeId} />}
      <Modal open={full} onClose={() => setFull(false)} title="Preview" full>
        <div className="grid flex-1 place-items-center bg-sunken p-4">
          <div style={{ width: `min(100%, calc((100dvh - 7rem) / ${ratio}))` }}>
            <DesignCanvas design={design} kind={view} ratio={ratio} live label="Full-screen preview" className={view === "profile" ? "rounded-full" : "rounded-xl"} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
