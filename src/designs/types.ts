import type { Box, Ctx, FontSpec } from "@/lib/draw/core";
import type { ProvinceId } from "@/lib/cambodia-map";
import type { DayTime } from "@/lib/time";

export const CATEGORY_IDS = [
  "single", "couple", "broken-heart", "long-distance", "crush",
  "fall-in-love", "love-alone", "family", "friend", "in-relationship",
] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

/** Five named colours. Every design maps them to its own parts, so the studio can recolour anything. */
export interface Palette { bg: string; bg2: string; ink: string; accent: string; accent2: string }

interface BaseDef {
  /** Unique id, by convention "<kind>-<category>". */
  id: string;
  category: CategoryId;
  name: string;
  description: string;
  tags: string[];
  palette: Palette;
  fonts: { display: FontSpec; body: FontSpec };
  collection?: "2027" | "cambodia" | "tech";
  /** Shown instead of the status, for designs about a place or a field rather than a status. */
  place?: string;
  credit?: PhotoCredit;
  /** A second script used in the artwork. The sample makes the browser fetch the right subset. */
  extraFont?: { spec: FontSpec; sample: string };
}
/** What decides which extras suit a design. */
export type BaseLook = Pick<BaseDef, "category" | "collection">;
export type Picture = CanvasImageSource & { width: number; height: number };
/** Loaded pictures of a design: its photo and the landmark cut out of it. */
export interface Art { photo: Picture | null; front: Picture | null }

export interface DesignText {
  headline: string;
  message: string;
  nameA: string;
  nameB: string;
  caption: string;
  milestone: string;
}

/** Pictures from the owner may only carry a name. */
export interface PhotoCredit { by: string; license?: string; title: string; url?: string }

/** A real photograph behind a theme. */
export interface Scene {
  src: string;
  /** Cut-out of the foreground, same size as the photo, drawn over the type for depth. */
  front?: string;
  /** Which part stays in view when the photo is cropped, 0..1. */
  focus: [number, number];
}

/** One end of the line on the map. `paint` covers a box with the photo of that person, or else of the province. */
export interface LinkPin { id: ProvinceId; /** The name of that person, also when the names stand on a plate of their own. */ who: string; paint?: (box: Box) => void; /** Set while the photo of the province is shown. */ credit?: PhotoCredit }

export interface ThemeArgs {
  /** Safe area: always 1000 wide and `H` tall, origin top left. */
  H: number;
  /** Everything visible around the safe area. Backgrounds must cover it. */
  bleed: Box;
  p: Palette;
  display: FontSpec;
  body: FontSpec;
  time: DayTime;
  text: DesignText;
  /** Paints the scene photo, or its foreground cut-out, over the whole bleed. Does nothing without one. */
  scene(layer?: "photo" | "front"): void;
  /** Fills a path with frosted glass made from what is behind it. */
  frost(path: () => void, tint: string): void;
  /** The decoded scene photo, for designs that place it by hand. */
  photo: Picture | null;
  /** The cut-out, for designs that place it by hand. Null when the user picked another background. */
  cut: Picture | null;
  /** True when the user's photo will be placed as a small portrait, see ThemeDef.portrait. */
  hasPortrait: boolean;
  /** Paints the user's own photo over a box. Only set for themes with `photoInside`. */
  own?: (box: Box) => void;
  /** The two provinces the user chose. Only set for themes with `link`. */
  link?: LinkPin[];
  /** Where the names or logo below the layout end. Unset when nothing is there. */
  under?: number;
  /** Wide screens: the layout stands in a column on the left and the photo fills the rest. See ThemeDef.beside. */
  beside: boolean;
  /** True when the user replaced the background with a photo. */
  hasPhoto: boolean;
}
export interface ThemeDef extends BaseDef {
  /** A user's background photo goes into the layout's own picture window instead of behind everything. */
  photoInside?: boolean;
  /** The user picks two provinces on a map, and the first two photos go inside them. */
  link?: boolean;
  /** On wide screens the words move to the left, so nothing covers the photo. */
  beside?: boolean;
  scene?: Scene;
  /** Other pictures to choose from. Each is the whole theme again, with colours, words and credit that suit its picture. */
  views?: { id: string; label: string; theme: ThemeDef }[];
  /** Where a round portrait of the user fits in this layout. Null when there is no room at this size. */
  portrait?(a: ThemeArgs): { x: number; y: number; r: number } | null;
  /** Wording that suits this theme better than the status default. */
  words?: Partial<Pick<DesignText, "headline" | "message" | "nameA" | "nameB">>;
  background(c: Ctx, a: ThemeArgs): void;
  draw(c: Ctx, a: ThemeArgs): void;
}

export interface FrameArgs { H: number; p: Palette; display: FontSpec; body: FontSpec; time: DayTime; text: DesignText; art: Art }
export interface FrameWindow {
  /** Adds the window outline to the current path. */
  path(c: Ctx): void;
  /** Bounding box of the outline. */
  bleed: Box;
  /** Area inside the outline where text is never cut off. */
  safe: Box;
  /** Rotation of the window around its centre, in degrees. */
  rotate?: number;
}
export interface FrameDef extends BaseDef {
  scene?: Scene;
  /** The canvas is 1000 wide and H tall. */
  window(H: number): FrameWindow;
  back(c: Ctx, a: FrameArgs): void;
  front(c: Ctx, a: FrameArgs): void;
}

export interface PhotoSpot {
  /** Just this photo, counted from 0. */
  only?: number;
  /** The part nothing else covers. Three or more photos keep to it, so that no face is hidden. */
  view?: Box;
  /** Colour of what is left outside `view`. */
  rest?: string;
}
export interface ProfileArgs {
  p: Palette;
  display: FontSpec;
  body: FontSpec;
  text: DesignText;
  art: Art;
  /** First letters of the two names, always uppercase. */
  a: string;
  b: string;
  /** How many photos the user added. */
  photos: number;
  /** The year on the calendar. */
  year: number;
  /** Fills `path` with the user's photos side by side, or with one of them. Returns false when there is none. */
  photo(path: () => void, box: Box, spot?: PhotoSpot): boolean;
}
/** How the user's photos sit in an avatar: inside the design, dissolved into it, or sharp in front of it. */
export const PHOTO_LOOKS = ["fit", "blend", "blur"] as const;
export type PhotoLook = (typeof PHOTO_LOOKS)[number];
export interface PhotoStyle {
  /** What suits this artwork best. "fit" when left out. */
  look?: PhotoLook;
  /** For "fit": enlarge by this much, with this point of the design in the middle. */
  zoom?: [k: number, x: number, y: number];
  /** For "blend": scale and shift of the artwork, to make room for the person. */
  scene?: [k: number, x: number, y: number];
  /** For "blend": centre and radius of the photo. */
  at?: [x: number, y: number, r: number];
  /** For "blend": the photo becomes the sky and the dark figures stand in front of it, appearing between these heights. `dark` is the brightest a figure may be, 0..255. */
  figures?: [from: number, to: number, dark?: number];
}
export interface ProfileDef extends BaseDef {
  photoStyle?: PhotoStyle;
  /** Words under a large photo, when they are not the Khmer sample and the user's quote. */
  sign?: { word: string; under: string };
  /** For artwork put together from several photos. */
  credits?: PhotoCredit[];
  scene?: Scene;
  /** 1000 x 1000. Everything important stays inside the circle of radius 500. */
  draw(c: Ctx, a: ProfileArgs): void;
}
