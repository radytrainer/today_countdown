import { alpha, digits, lin, shadow } from "@/lib/draw/core";
import type { ThemeDef } from "../types";
import { shade, yearOf } from "./2027/kit";
import { type Stand, besidePhoto, closing, cornerPortrait, stand, standing, topLine } from "./2027/photo";

const standFor = (H: number): Stand => (H < 1150 ? { at: 0.49, keep: 0.84, above: 0 } : H < 1400 ? { at: 0.49, keep: 0.72, above: 0.1 } : { at: 0.49, keep: 0.56, above: 0.4 });

/** Two people walking into the blue hour. The year stands on the horizon behind them. */
export const coupleTheme: ThemeDef = {
  id: "theme-couple",
  category: "couple",
  name: "Blue Hour",
  description: "Holding hands on the hill after sunset, with the year standing in the sky behind.",
  tags: ["couple", "dusk", "blue", "orange", "silhouette", "romantic"],
  scene: { src: "/scenes/pair/walk.webp", front: "/scenes/pair/walk-front.webp", focus: [0.49, 0.6] },
  words: { headline: "One more year of us", message: "Take my hand. It is only a few hours away." },
  palette: { bg: "#16202F", bg2: "#5F88BE", ink: "#FFFFFF", accent: "#FFC48C", accent2: "#0E1016" },
  fonts: { display: { family: "Fraunces", weight: 900 }, body: { family: "Jost", weight: 500 } },
  portrait: cornerPortrait, beside: true,
  background(c, a) {
    if (a.beside && a.photo) return besidePhoto(c, a, a.photo, 0.49, 0.6, true);
    stand(c, a, standFor(a.H), "#41689D", a.p.accent2);
    shade(c, a, "top", 0.4, a.p.bg, 0.5);
  },
  draw(c, a) {
    const { H, p, display, body, time } = a;
    topLine(c, a, time.dateLong);
    const box = !a.beside && a.photo && !a.hasPhoto ? standing(a, a.photo, standFor(H)) : null;
    const y = Math.max(a.hasPortrait ? 400 : 262, box ? Math.min(box.y + box.h * 0.4, H * 0.4) : 262);
    shadow(c, 40, alpha(p.bg, 0.3), 0, 6, () => digits(c, yearOf(a), 500, y, { font: display, size: 440, max: 1010, color: lin(c, 0, y - 150, 0, y + 160, [[0, p.ink], [1, p.accent]]) }));
    if (box && a.cut) c.drawImage(a.cut, box.x, box.y, box.w, box.h);
    shade(c, a, "bottom", H < 1150 ? 0.56 : 0.44, p.accent2, 0.96);
    closing(c, a, { num: { ...body, weight: 300 }, numSize: 156, head: display, headSize: 76 });
  },
};
