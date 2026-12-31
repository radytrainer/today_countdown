import { alpha, digits, lin, shadow } from "@/lib/draw/core";
import type { ThemeDef } from "../../types";
import { shade, yearOf } from "./kit";
import { type Stand, besidePhoto, closing, cornerPortrait, stand, standing, topLine } from "./photo";

const STAND: Stand = { at: 0.505, keep: 0.6, above: 0.6 };

/** Two people holding on at dusk, with the sun between them and the year behind. */
export const inRelationship2027: ThemeDef = {
  id: "2027-in-relationship", collection: "2027", category: "in-relationship",
  name: "Dusk for Two",
  description: "A real sunset, two people holding on, and the year rising behind them.",
  tags: ["couple", "sunset", "dusk", "romantic", "silhouette"],
  scene: { src: "/scenes/love/dusk.webp", front: "/scenes/love/dusk-front.webp", focus: [0.505, 0.5] },
  words: { headline: "Still my favorite place", message: "Right here, with you, when the year turns." },
  palette: { bg: "#1A0E1C", bg2: "#6B5A8C", ink: "#FFF6EE", accent: "#FFB98A", accent2: "#0E060C" },
  fonts: { display: { family: "Anton" }, body: { family: "Space Grotesk", weight: 500 } },
  portrait: cornerPortrait, beside: true,
  background(c, a) {
    if (a.beside && a.photo) return besidePhoto(c, a, a.photo, 0.505);
    stand(c, a, STAND, "#5C527F", a.p.accent2);
    shade(c, a, "bottom", 0.42, a.p.accent2, 0.9);
  },
  draw(c, a) {
    const { H, p, display, time } = a;
    topLine(c, a, time.dateLong);
    const box = !a.beside && a.photo && !a.hasPhoto ? standing(a, a.photo, STAND) : null;
    // Low enough for the heads to overlap it
    const y = Math.max(a.hasPortrait ? 432 : 272, box ? Math.min(box.y + box.h * 0.27, H * 0.42) : H * 0.24);
    shadow(c, 40, alpha(p.bg, 0.35), 0, 8, () => digits(c, yearOf(a), 500, y, { font: display, size: 460, max: 1020, color: lin(c, 0, y - 150, 0, y + 150, [[0, p.ink], [1, p.accent]]) }));
    if (box && a.cut) c.drawImage(a.cut, box.x, box.y, box.w, box.h);
    if (box) shade(c, a, "bottom", H < 1150 ? 0.68 : 0.42, p.accent2, 0.94);
    closing(c, a, { num: { ...a.body, weight: 700 }, numSize: 146, head: { ...a.body, weight: 700 }, headSize: 68 });
  },
};
