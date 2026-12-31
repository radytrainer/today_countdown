import { CATEGORIES, getCategory } from "@/designs/categories";
import { FRAMES, PROFILES, THEMES, getTheme, themeOf } from "@/designs/registry";
import { CATEGORY_IDS, type CategoryId, type DesignText, PHOTO_LOOKS, type Palette, type PhotoLook } from "@/designs/types";
import { EFFECTS, type EffectChoice } from "./effects";
import { FEATURES } from "./features";
import { LOGO_PLATES, LOGO_SPOTS, type Logo, NAME_STYLES, type NameStyle } from "./extras-types";
import { FONT_CHOICES } from "./fonts";
import { DEFAULT_LINK, type Link, normalizeLink } from "./link";
import { describeMilestone } from "./time";

export type Layer = "theme" | "frame" | "profile";
export type TextField = "headline" | "message" | "nameA" | "nameB" | "caption";
export interface Photo { src: string; zoom: number; x: number; y: number }
/** More than this and faces get too small to recognise, and saves too big for local storage. */
export const MAX_PHOTOS = 6;
export interface Background {
  kind: "theme" | "solid" | "gradient" | "photo";
  from: string;
  to: string;
  angle: number;
  /** How strongly the theme colour covers a photo, 0..1 */
  dim: number;
}
export interface Design {
  id: string;
  name: string;
  category: CategoryId;
  themeId: string;
  /** Which of the theme's own pictures is behind it. Empty for the first one. */
  view: string;
  /** "none" shows the theme edge to edge. */
  frameId: string;
  profileId: string;
  /** Missing fields fall back to the category's own words; an empty string hides the text. */
  text: Partial<Record<TextField, string>>;
  milestone: { date: string; label: string };
  fontId: string | null;
  colors: Record<Layer, Partial<Palette>>;
  background: Background;
  /** In the order the user wants them. Designs for two give the first name the first photo. */
  photos: Photo[];
  /** Where two people live, for the map theme. */
  link: Link;
  /** How they sit in the avatar. "auto" follows the style of the avatar. */
  photoLook: "auto" | PhotoLook;
  /** What plays over the live countdown when the minute or hour changes. */
  effect: EffectChoice;
  /** Quotes that fit the theme take turns with the message on the live countdown. */
  quotes: boolean;
  /** Border around the names. "auto" follows the theme, once the user has typed a name. */
  nameStyle: NameStyle;
  nameSpot: "top" | "bottom";
  /** A company logo or any small picture. */
  logo: Logo | null;
  updatedAt: number;
}

export const TEXT_LIMITS: Record<TextField, number> = { headline: 60, message: 140, nameA: 28, nameB: 28, caption: 18 };
export const DEFAULT_BACKGROUND: Background = { kind: "theme", from: "#ff7a9e", to: "#5b3df0", angle: 135, dim: 0.5 };

export const newId = () => `d${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export function createDesign(category: CategoryId): Design {
  return {
    id: newId(),
    name: "",
    category,
    themeId: `2027-${category}`,
    view: "",
    frameId: "none",
    profileId: `profile-${category}`,
    text: {},
    milestone: { date: "", label: "" },
    fontId: null,
    colors: { theme: {}, frame: {}, profile: {} },
    background: { ...DEFAULT_BACKGROUND },
    photos: [],
    link: DEFAULT_LINK,
    photoLook: "auto",
    effect: "auto",
    quotes: true,
    nameStyle: "auto",
    nameSpot: "bottom",
    logo: null,
    updatedAt: 0,
  };
}

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

/** Shuffles the look but never the user's words or photos. */
export function randomize(d: Design): Design {
  const category = pick(CATEGORIES.filter((c) => c.id !== d.category));
  return {
    ...d,
    id: newId(), // saving a shuffle must not overwrite the design it came from
    category: category.id,
    themeId: pick(THEMES.filter((t) => t.id !== d.themeId)).id,
    view: "",
    frameId: FEATURES.frames ? pick(["none", "none", ...FRAMES.map((f) => f.id)]) : "none",
    profileId: `profile-${category.id}`,
    text: { message: pick(category.quotes), ...d.text },
    fontId: null,
    colors: { theme: {}, frame: {}, profile: {} },
    background: d.background.kind === "photo" ? d.background : { ...DEFAULT_BACKGROUND },
  };
}

export function resolveText(d: Design, now: Date): DesignText {
  const c = getCategory(d.category);
  const words = themeOf(d).words;
  return {
    headline: d.text.headline ?? words?.headline ?? c.headline,
    message: d.text.message ?? words?.message ?? c.quotes[0],
    nameA: d.text.nameA ?? words?.nameA ?? c.nameA,
    nameB: d.text.nameB ?? words?.nameB ?? c.nameB,
    caption: d.text.caption ?? c.caption,
    milestone: describeMilestone(d.milestone.date, d.milestone.label, now),
  };
}

export const designTitle = (d: Design) => d.name || resolveText(d, new Date()).headline || getCategory(d.category).label;

/* ---------- untrusted input: share links and old saves ---------- */
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : undefined);
const num = (v: unknown, lo: number, hi: number, dflt: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : dflt);
const hex = (v: unknown) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : undefined);

/** Effects that were replaced. Saved designs and links may still name them. */
const RENAMED: Record<string, string> = { birds: "butterflies", clouds: "smoke" };

export function normalizeDesign(input: unknown): Design | null {
  if (!isObj(input)) return null;
  const category = CATEGORY_IDS.find((c) => c === input.category);
  if (!category) return null;
  const base = createDesign(category);
  const text: Design["text"] = {};
  if (isObj(input.text)) for (const k of Object.keys(TEXT_LIMITS) as TextField[]) { const v = str(input.text[k], TEXT_LIMITS[k]); if (v !== undefined) text[k] = v; }
  const colors: Design["colors"] = { theme: {}, frame: {}, profile: {} };
  if (isObj(input.colors)) {
    for (const layer of ["theme", "frame", "profile"] as const) {
      const src = input.colors[layer];
      if (isObj(src)) for (const k of ["bg", "bg2", "ink", "accent", "accent2"] as const) { const v = hex(src[k]); if (v) colors[layer][k] = v; }
    }
  }
  const bg = isObj(input.background) ? input.background : {};
  // Saves from before several photos were possible hold a single `photo`
  const photos = (Array.isArray(input.photos) ? input.photos : [input.photo]).filter(isObj).flatMap((ph): Photo[] => (
    typeof ph.src === "string" && ph.src.startsWith("data:image/") ? [{ src: ph.src, zoom: num(ph.zoom, 1, 3, 1), x: num(ph.x, -1, 1, 0), y: num(ph.y, -1, 1, 0) }] : [])).slice(0, MAX_PHOTOS);
  const lg = isObj(input.logo) ? input.logo : {};
  const logo: Logo | null = typeof lg.src === "string" && lg.src.startsWith("data:image/")
    ? { src: lg.src, spot: LOGO_SPOTS.find((s) => s === lg.spot) ?? "auto", plate: LOGO_PLATES.find((s) => s === lg.plate) ?? "auto", size: num(lg.size, 0.5, 2, 1), clear: lg.clear === true, tone: num(lg.tone, 0, 1, 0.5) } : null;
  const kind = (["theme", "solid", "gradient", "photo"] as const).find((k) => k === bg.kind) ?? "theme";
  const ms = isObj(input.milestone) ? input.milestone : {};
  const known = (list: { id: string }[], id: unknown, dflt: string) => (list.some((x) => x.id === id) ? (id as string) : dflt);
  const themeId = known(THEMES, input.themeId, base.themeId);
  return {
    ...base,
    id: str(input.id, 40) || base.id,
    name: str(input.name, 40) ?? "",
    themeId,
    view: known(getTheme(themeId).views ?? [], input.view, ""),
    frameId: input.frameId === "none" ? "none" : known(FRAMES, input.frameId, base.frameId),
    profileId: known(PROFILES, input.profileId, base.profileId),
    text,
    milestone: { date: /^\d{4}-\d{2}-\d{2}$/.test(String(ms.date)) ? String(ms.date) : "", label: str(ms.label, 28) ?? "" },
    fontId: FONT_CHOICES.find((f) => f.id === input.fontId)?.id ?? null,
    colors,
    background: {
      kind: kind === "photo" && !photos.length ? "theme" : kind,
      from: hex(bg.from) ?? DEFAULT_BACKGROUND.from,
      to: hex(bg.to) ?? DEFAULT_BACKGROUND.to,
      angle: num(bg.angle, 0, 360, 135),
      dim: num(bg.dim, 0, 0.9, 0.5),
    },
    photos,
    link: normalizeLink(input.link),
    photoLook: PHOTO_LOOKS.find((l) => l === input.photoLook) ?? "auto",
    effect: input.effect === "off" ? "off" : EFFECTS.find((x) => x.id === (RENAMED[String(input.effect)] ?? input.effect))?.id ?? "auto",
    quotes: input.quotes !== false,
    nameStyle: NAME_STYLES.find((s) => s.id === input.nameStyle)?.id ?? "auto",
    nameSpot: input.nameSpot === "top" ? "top" : "bottom",
    logo,
    updatedAt: num(input.updatedAt, 0, Number.MAX_SAFE_INTEGER, 0),
  };
}

/** Photos and the logo are left out: links stay short and pictures stay on the device. */
export function encodeDesign(d: Design): string {
  const { photos: _photos, logo: _logo, id: _id, updatedAt: _at, ...rest } = d;
  const bytes = new TextEncoder().encode(JSON.stringify(rest));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function decodeDesign(code: string): Design | null {
  try {
    const bin = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
    return normalizeDesign(JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))));
  } catch {
    return null;
  }
}
