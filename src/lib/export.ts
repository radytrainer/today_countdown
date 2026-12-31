import type { Design } from "./design";
import { designTitle } from "./design";
import type { Logo } from "./extras-types";
import { FEATURES } from "./features";
import { type RenderKind, prepareDesign, renderDesign } from "./render";

export interface Preset { id: string; label: string; hint: string; kind: RenderKind; w: number; h: number; circle?: boolean }
const ALL: Preset[] = [
  { id: "portrait", label: "Portrait post", hint: "Instagram, Facebook", kind: "poster", w: 1080, h: 1350 },
  { id: "story", label: "Story", hint: "Instagram, Facebook, Telegram", kind: "poster", w: 1080, h: 1920 },
  { id: "square", label: "Square post", hint: "Any feed", kind: "poster", w: 1080, h: 1080 },
  { id: "screen", label: "Slide or screen", hint: "PowerPoint, projector, TV", kind: "poster", w: 1920, h: 1080 },
  { id: "wide", label: "Link card", hint: "Facebook, Telegram, X", kind: FEATURES.profiles ? "wide" : "poster", w: 1200, h: 630 },
  { id: "avatar", label: "Profile picture", hint: "Square, crops to a circle", kind: "profile", w: 1080, h: 1080 },
  { id: "avatar-round", label: "Round sticker", hint: "Transparent corners", kind: "profile", w: 1080, h: 1080, circle: true },
];
export const PRESETS = ALL.filter((p) => p.kind !== "profile" || FEATURES.profiles);

export async function exportPng(design: Design, preset: Preset, scale = 1): Promise<Blob> {
  const assets = await prepareDesign(design, preset.kind, preset.w * scale);
  const canvas = document.createElement("canvas");
  canvas.width = preset.w * scale;
  canvas.height = preset.h * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser cannot create images.");
  renderDesign(ctx, canvas.width, canvas.height, { kind: preset.kind, design, now: new Date(), ...assets, circle: preset.circle });
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("The image was too large for this device. Try standard size."))), "image/png"));
}

export function fileName(design: Design, preset: Preset) {
  const slug = designTitle(design).toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  return `today-${slug || design.category}-${preset.id}.png`;
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/** Reads, orients and shrinks an upload so it draws fast and fits in local storage. */
export async function readPhoto(file: File, longest = 1300): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("That file is not an image. Choose a JPG, PNG or WebP.");
  if (file.size > 30 * 1024 * 1024) throw new Error("That photo is over 30 MB. Choose a smaller one.");
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("This browser cannot open that image format. Try a JPG or PNG.");
  }
  const k = Math.min(1, longest / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bmp.width * k));
  canvas.height = Math.max(1, Math.round(bmp.height * k));
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return canvas.toDataURL("image/jpeg", 0.84);
}

/** Reads a logo, trims the empty space around it, and measures what the drawing needs to know. Keeps see-through parts. */
export async function readLogo(file: File): Promise<Pick<Logo, "src" | "clear" | "tone">> {
  if (!file.type.startsWith("image/")) throw new Error("That file is not an image. Choose a PNG, SVG, JPG or WebP.");
  if (file.size > 15 * 1024 * 1024) throw new Error("That logo is over 15 MB. Choose a smaller one.");
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    try { await img.decode(); } catch { throw new Error("This browser cannot open that image. Try a PNG."); }
    // An SVG may not state its size
    const w = img.naturalWidth || 640, h = img.naturalHeight || 640;
    const k = Math.min(file.type.includes("svg") ? 8 : 1, 640 / Math.max(w, h));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(w * k));
    canvas.height = Math.max(1, Math.round(h * k));
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let l = canvas.width, t = canvas.height, r = -1, b = -1, seen = 0, light = 0;
    for (let y = 0, i = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++, i += 4) {
      if (data[i + 3] < 24) continue;
      if (x < l) l = x;
      if (x > r) r = x;
      if (y < t) t = y;
      if (y > b) b = y;
      seen++;
      light += (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255;
    }
    if (!seen) throw new Error("That logo is completely see-through.");
    const out = document.createElement("canvas");
    out.width = r - l + 1;
    out.height = b - t + 1;
    out.getContext("2d")!.drawImage(canvas, -l, -t);
    // Safari cannot write WebP and answers with a PNG, which is fine too
    return { src: out.toDataURL("image/webp", 0.92), clear: seen < out.width * out.height * 0.97, tone: light / seen };
  } finally {
    URL.revokeObjectURL(url);
  }
}
