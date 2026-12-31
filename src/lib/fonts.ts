import type { FontSpec } from "./draw/core";

/** Every weight each family ships with. Must match the imports in app/fonts.ts. */
const FILES: Record<string, string[]> = {
  Anton: ["400"],
  "Space Grotesk": ["500", "700"],
  "Cormorant Garamond": ["600", "700", "italic 500", "italic 700"],
  Syne: ["600", "800"],
  "Space Mono": ["400", "700"],
  Caveat: ["600", "700"],
  "Great Vibes": ["400"],
  Italiana: ["400"],
  "EB Garamond": ["italic 400", "italic 500"],
  Fraunces: ["700", "900"],
  Nunito: ["700"],
  Bungee: ["400"],
  Fredoka: ["600"],
  "Bodoni Moda": ["600", "700", "italic 600", "italic 700"],
  Jost: ["200", "300", "500"],
  Quicksand: ["600", "700"],
  Moul: ["400"],
  Koulen: ["400"],
  Battambang: ["700"],
  Angkor: ["400"],
  Bokor: ["400"],
  Fasthand: ["400"],
  Preahvihear: ["400"],
  "Kantumruy Pro": ["500", "700"],
};

export interface FontChoice { id: string; label: string; spec: FontSpec }
export const FONT_CHOICES: FontChoice[] = [
  { id: "anton", label: "Poster", spec: { family: "Anton" } },
  { id: "bodoni", label: "Magazine", spec: { family: "Bodoni Moda", weight: 700 } },
  { id: "cormorant", label: "Romance", spec: { family: "Cormorant Garamond", weight: 500, style: "italic" } },
  { id: "vibes", label: "Signature", spec: { family: "Great Vibes" } },
  { id: "caveat", label: "Handwritten", spec: { family: "Caveat", weight: 700 } },
  { id: "italiana", label: "Whisper", spec: { family: "Italiana" } },
  { id: "fraunces", label: "Storybook", spec: { family: "Fraunces", weight: 700 } },
  { id: "bungee", label: "Arcade", spec: { family: "Bungee" } },
  { id: "fredoka", label: "Bubbly", spec: { family: "Fredoka", weight: 600 } },
  { id: "syne", label: "Gallery", spec: { family: "Syne", weight: 800 } },
  { id: "mono", label: "Ticket", spec: { family: "Space Mono", weight: 700 } },
  { id: "grotesk", label: "Modern", spec: { family: "Space Grotesk", weight: 700 } },
];
export const getFont = (id: string | null) => FONT_CHOICES.find((f) => f.id === id) ?? null;

/** Canvas text silently falls back if a webfont is not ready, so wait for it before drawing. */
export async function ensureFonts(families: Iterable<string>, sample = ""): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) return;
  // Khmer names need a Khmer face, whatever the design itself is set in
  const all = new Set(families);
  if (/[\u1780-\u17ff]/.test(sample)) all.add("Battambang");
  const jobs = [...all].flatMap((family) =>
    (FILES[family] ?? ["400"]).map((v) => document.fonts.load(`${v} 40px "${family}"`, `Ag0123456789&${sample}`)));
  await Promise.allSettled(jobs);
}
