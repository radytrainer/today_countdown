import { PROFILES, THEMES } from "@/designs/registry";
import type { AnyDef } from "@/designs/registry";
import type { FontSpec } from "./draw/core";
import type { NameStyle } from "./extras-types";

/* Which border and which fonts a design's names get. borders.ts draws the borders.
   Every theme has a look of its own, and another one of its own in each family the user can switch to. */

export const FAMILIES = ["khmer", "modern", "professional", "clean"] as const;
export type Family = (typeof FAMILIES)[number];
export type Border = Family | "gradient" | "glass" | "neon" | "ribbon" | "signature";
export interface NameLook {
  border: Border;
  /** Which border of the family. For Khmer ones it also picks the ornaments and the metal. */
  variant: number;
  /** For names in Latin letters. */
  font: FontSpec;
  /** For names in Khmer letters. */
  khmer: FontSpec;
}

const f = (family: string, weight?: number, style?: "italic"): FontSpec => ({ family, ...(weight && { weight }), ...(style && { style }) });
const MOUL = f("Moul"), ANGKOR = f("Angkor"), BOKOR = f("Bokor"), KOULEN = f("Koulen"), HAND = f("Fasthand"), VIHEAR = f("Preahvihear"), SANS = f("Kantumruy Pro", 700), LIGHT = f("Kantumruy Pro", 500), TEXT = f("Battambang", 700);

/** How many borders each family has. */
export const BORDERS: Record<Family, number> = { khmer: 9, modern: 8, professional: 7, clean: 7 };
/** Font pairs that suit each family: Latin, Khmer. */
const FONTS: Record<Family, [FontSpec, FontSpec][]> = {
  khmer: [[f("Bodoni Moda", 700), MOUL], [f("Cormorant Garamond", 700), ANGKOR], [f("Fraunces", 700), KOULEN], [f("Bodoni Moda", 700, "italic"), BOKOR], [f("Italiana"), VIHEAR], [f("Cormorant Garamond", 700, "italic"), HAND], [f("Fraunces", 900), TEXT]],
  modern: [[f("Space Grotesk", 700), SANS], [f("Syne", 800), KOULEN], [f("Quicksand", 700), TEXT], [f("Anton"), BOKOR], [f("Space Mono", 700), LIGHT], [f("Fredoka", 600), VIHEAR], [f("Bungee"), ANGKOR]],
  professional: [[f("Jost", 500), SANS], [f("Bodoni Moda", 600), VIHEAR], [f("Space Grotesk", 500), LIGHT], [f("Cormorant Garamond", 700), TEXT], [f("Syne", 600), KOULEN], [f("Fraunces", 700), ANGKOR], [f("Italiana"), MOUL]],
  clean: [[f("Jost", 300), LIGHT], [f("Quicksand", 600), TEXT], [f("Cormorant Garamond", 500, "italic"), VIHEAR], [f("Space Grotesk", 500), SANS], [f("Italiana"), KOULEN], [f("Nunito", 700), BOKOR], [f("EB Garamond", 500, "italic"), HAND]],
};

const own = (border: Border, variant: number, font: FontSpec, khmer: FontSpec): NameLook => ({ border, variant, font, khmer });
/** Chosen by hand to go with each theme's picture and type. Themes about a place are Khmer, see below. */
const OWN: Record<string, NameLook> = {
  "2027-single": own("modern", 0, f("Space Grotesk", 700), KOULEN),
  "2027-couple": own("professional", 2, f("EB Garamond", 500, "italic"), VIHEAR),
  "2027-broken-heart": own("modern", 7, f("Jost", 500), BOKOR),
  "2027-long-distance": own("clean", 2, f("Jost", 300), LIGHT),
  "2027-crush": own("modern", 5, f("Quicksand", 700), TEXT),
  "2027-fall-in-love": own("professional", 5, f("Bodoni Moda", 600, "italic"), MOUL),
  "2027-love-alone": own("clean", 0, f("EB Garamond", 500, "italic"), HAND),
  "2027-family": own("professional", 3, f("Fraunces", 900), ANGKOR),
  "2027-friend": own("modern", 2, f("Space Grotesk", 700), SANS),
  "2027-in-relationship": own("professional", 0, f("Space Grotesk", 500), MOUL),
  "theme-single": own("modern", 3, f("Jost", 500), BOKOR),
  "theme-couple": own("professional", 1, f("Fraunces", 700), ANGKOR),
  "theme-broken-heart": own("professional", 4, f("Space Grotesk", 700), KOULEN),
  "theme-long-distance": own("modern", 6, f("Space Mono", 700), LIGHT),
  "theme-crush": own("clean", 1, f("Caveat", 700), HAND),
  "theme-fall-in-love": own("clean", 6, f("Cormorant Garamond", 700, "italic"), VIHEAR),
  "theme-love-alone": own("clean", 5, f("Italiana"), VIHEAR),
  "theme-family": own("clean", 3, f("Nunito", 700), TEXT),
  "theme-friend": own("modern", 4, f("Bungee"), KOULEN),
  "theme-province-map": own("clean", 4, f("Fraunces", 700), KOULEN),
  "theme-in-relationship": own("professional", 6, f("Italiana"), BOKOR),
};
/** The character of each status, for avatars. */
const CHARACTER: Record<string, Family> = { couple: "clean", crush: "modern", "fall-in-love": "clean", "in-relationship": "professional", "long-distance": "clean", "love-alone": "clean", "broken-heart": "professional", family: "professional", friend: "modern", single: "modern" };

const inFamily = (family: Family, i: number): NameLook => {
  const n = BORDERS[family], fonts = FONTS[family], [font, khmer] = fonts[((i % n) + 3 * Math.floor(i / n)) % fonts.length];
  return { border: family, variant: family === "khmer" ? i : i % n, font, khmer };
};
/** Position among designs of the same kind. A province's avatar counts as its theme, so the two match. */
function indexOf(def: AnyDef): number {
  const id = def.id.replace("profile-cambodia-", "cambodia-");
  const places = THEMES.filter((t) => t.place);
  const at = places.findIndex((t) => t.id === id);
  if (at >= 0) return at;
  const theme = THEMES.filter((t) => !t.place).findIndex((t) => t.id === id);
  return places.length + (theme >= 0 ? theme : PROFILES.findIndex((p) => p.id === def.id));
}

export function lookOfNames(def: AnyDef, style: Exclude<NameStyle, "classic">): NameLook {
  const i = indexOf(def);
  const auto = OWN[def.id] ?? inFamily(def.place && def.collection !== "tech" ? "khmer" : def.collection === "tech" ? "modern" : CHARACTER[def.category], i);
  if (style === "auto") return auto;
  if ((FAMILIES as readonly string[]).includes(style)) return inFamily(style as Family, i);
  return { ...auto, border: style, variant: 0, ...(style === "signature" && { font: f("Great Vibes"), khmer: HAND }) };
}
