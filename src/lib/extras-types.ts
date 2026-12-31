/* Choices for the names and the logo a user adds to a theme. extras.ts draws them. */

export const NAME_STYLES = [
  // The theme's own border and font. The next four pick another one made for that theme.
  { id: "auto", label: "Made for this theme" },
  { id: "khmer", label: "Khmer culture" },
  { id: "modern", label: "Modern" },
  { id: "professional", label: "Professional" },
  { id: "clean", label: "Clean" },
  { id: "gradient", label: "Gradient border" },
  { id: "glass", label: "Glass" },
  { id: "neon", label: "Neon" },
  { id: "ribbon", label: "Ribbon" },
  { id: "signature", label: "Signature" },
  { id: "classic", label: "Plain text" },
] as const;
export type NameStyle = (typeof NAME_STYLES)[number]["id"];
export const LOGO_SPOTS = ["auto", "top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"] as const;
export type LogoSpot = (typeof LOGO_SPOTS)[number];
export const LOGO_PLATES = ["auto", "none", "card", "circle"] as const;
export type LogoPlate = (typeof LOGO_PLATES)[number];
export interface Logo {
  src: string;
  spot: LogoSpot;
  plate: LogoPlate;
  /** 0.5 to 2. */
  size: number;
  /** Has see-through parts, so it can stand on the picture without a box. */
  clear: boolean;
  /** Average brightness of what is not see-through, 0..1. */
  tone: number;
}
