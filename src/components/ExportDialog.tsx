"use client";
import { Copy, Download, Link2, Share2 } from "lucide-react";
import { useMemo, useState } from "react";
import { type Design, designTitle, encodeDesign } from "@/lib/design";
import { PRESETS, downloadBlob, exportPng, fileName } from "@/lib/export";
import { toast } from "@/store";
import { DesignCanvas } from "./DesignCanvas";
import { Modal } from "./ui";

const NETWORKS: { name: string; preset: string; url: (link: string, text: string) => string }[] = [
  { name: "Facebook", preset: "portrait", url: (l) => `https://www.facebook.com/sharer/sharer.php?u=${l}` },
  { name: "Instagram", preset: "story", url: () => "https://www.instagram.com/" },
  { name: "Telegram", preset: "portrait", url: (l, t) => `https://t.me/share/url?url=${l}&text=${t}` },
  { name: "WhatsApp", preset: "portrait", url: (l, t) => `https://wa.me/?text=${t}%20${l}` },
  { name: "X", preset: "wide", url: (l, t) => `https://x.com/intent/post?text=${t}&url=${l}` },
];

export function ExportDialog({ design, open, onClose, initial = "portrait" }: { design: Design; open: boolean; onClose: () => void; initial?: string }) {
  const [presetId, setPreset] = useState(initial);
  const [scale, setScale] = useState(1);
  const [busy, setBusy] = useState(false);
  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const canShare = useMemo(() => {
    try { return typeof navigator !== "undefined" && !!navigator.canShare?.({ files: [new File([""], "a.png", { type: "image/png" })] }); } catch { return false; }
  }, []);
  const link = () => `${location.origin}/studio?d=${encodeDesign(design)}`;

  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    try { await job(); } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) toast(e instanceof Error ? e.message : "Something went wrong. Try again.", "error");
    }
    setBusy(false);
  };
  const download = (p = preset, s = scale) => run(async () => {
    downloadBlob(await exportPng(design, p, s), fileName(design, p));
    toast("Image downloaded");
  });
  const share = () => run(async () => {
    const file = new File([await exportPng(design, preset, 1)], fileName(design, preset), { type: "image/png" });
    await navigator.share({ files: [file], text: designTitle(design) });
  });
  const copyImage = () => run(async () => {
    // Safari needs the promise itself, created during the click
    await navigator.clipboard.write([new ClipboardItem({ "image/png": exportPng(design, preset, 1) })]);
    toast("Image copied. Paste it anywhere.");
  });
  const copyLink = () => run(async () => {
    await navigator.clipboard.writeText(link());
    toast(design.photos.length || design.logo ? "Link copied. Your photos and logo are not included." : "Link copied");
  });
  const openNetwork = (n: (typeof NETWORKS)[number]) => {
    window.open(n.url(encodeURIComponent(link()), encodeURIComponent(designTitle(design))), "_blank", "noopener");
    void download(PRESETS.find((p) => p.id === n.preset), 1);
  };

  return (
    <Modal open={open} onClose={onClose} title="Download or share" wide>
      <div className="grid gap-6 p-5 pt-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="grid place-items-center rounded-2xl bg-sunken p-4">
          <DesignCanvas design={design} kind={preset.kind} ratio={preset.h / preset.w} live label={`${preset.label} preview`}
            className={`shadow-card ${preset.circle ? "rounded-full" : "rounded-lg"} ${preset.h > preset.w * 1.5 ? "w-36 md:w-56" : preset.h > preset.w ? "w-44 md:w-72" : "w-full max-w-64 md:max-w-80"}`} />
        </div>
        <div className="flex flex-col gap-5">
          <fieldset>
            <legend className="label">Size</legend>
            <div className="grid grid-cols-2 gap-2">
              {PRESETS.map((p) => (
                <button key={p.id} aria-pressed={p.id === presetId} onClick={() => setPreset(p.id)} className="rounded-xl border border-line px-3 py-2.5 text-left transition-colors hover:bg-sunken aria-pressed:border-accent aria-pressed:bg-accent-soft">
                  <span className="block text-[15px] font-semibold">{p.label}</span>
                  <span className="block text-sm text-muted">{p.w} × {p.h}</span>
                  <span className="block text-sm text-muted">{p.hint}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <label className="flex min-h-11 items-center gap-3 text-[15px]">
            <input type="checkbox" className="size-5 accent-(--accent)" checked={scale === 2} onChange={(e) => setScale(e.target.checked ? 2 : 1)} />
            Double resolution ({preset.w * 2} × {preset.h * 2})
          </label>
          <div className="grid gap-2 sm:grid-cols-2">
            <button className="btn-primary" disabled={busy} onClick={() => void download()}><Download className="size-5" />{busy ? "Working…" : "Download PNG"}</button>
            {canShare
              ? <button className="btn-quiet" disabled={busy} onClick={() => void share()}><Share2 className="size-5" />Share image</button>
              : <button className="btn-quiet" disabled={busy} onClick={() => void copyImage()}><Copy className="size-5" />Copy image</button>}
          </div>
          <div>
            <h3 className="label">Post it</h3>
            <div className="flex flex-wrap gap-2">
              {NETWORKS.map((n) => <button key={n.name} className="chip" disabled={busy} onClick={() => openNetwork(n)}>{n.name}</button>)}
              <button className="chip" onClick={() => void copyLink()}><Link2 className="size-4" />Copy link</button>
            </div>
            <p className="mt-2 text-sm text-muted">These open the site and download your image in the right size, ready to attach.</p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
