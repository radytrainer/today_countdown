import { alpha, arcText, fill, fillBox, lin, mix, stroke } from "@/lib/draw/core";
import { glow, stars } from "@/lib/draw/shapes";
import type { FrameDef } from "../types";

const geo = (H: number) => ({ cy: H * 0.485, rx: 424, ry: H * 0.435 });

/** An oval eclipse with a thin crescent of light. Nothing else. */
export const loveAloneFrame: FrameDef = {
  id: "frame-love-alone",
  category: "love-alone",
  name: "Eclipse",
  description: "A single oval opening, rimmed by one crescent of moonlight.",
  tags: ["moon", "minimal", "night", "oval"],
  palette: { bg: "#0C0F18", bg2: "#262D40", ink: "#C9D2E3", accent: "#F4EAD2", accent2: "#7C8AA8" },
  fonts: { display: { family: "Italiana" }, body: { family: "EB Garamond", weight: 400, style: "italic" } },
  window: (H) => {
    const { cy, rx, ry } = geo(H);
    return {
      path: (c) => c.ellipse(500, cy, rx, ry, 0, 0, Math.PI * 2),
      bleed: { x: 500 - rx, y: cy - ry, w: rx * 2, h: ry * 2 },
      safe: { x: 500 - rx * 0.735, y: cy - ry * 0.7, w: rx * 1.47, h: ry * 1.4 },
    };
  },
  back(c, { H, p }) {
    const { cy, rx, ry } = geo(H);
    fillBox(c, { x: 0, y: 0, w: 1000, h: H }, lin(c, 0, 0, 0, H, [[0, p.bg], [1, p.bg2]]));
    stars(c, { x: 0, y: 0, w: 1000, h: H }, 70, 52, p.ink);
    glow(c, 500 - rx * 0.62, cy + ry * 0.55, 470, p.accent, 0.4);
    // Crescent: offset ellipse peeking out on the lower left
    fill(c, lin(c, 40, cy + ry, 700, cy - ry * 0.4, [[0, p.accent], [0.55, mix(p.accent, p.accent2, 0.55)], [1, alpha(p.accent2, 0)]]), () => c.ellipse(500 - 32, cy + 28, rx, ry, 0, 0, Math.PI * 2));
  },
  front(c, { H, p, body, text: t }) {
    const { cy, rx, ry } = geo(H);
    stroke(c, alpha(p.ink, 0.45), 1.5, () => c.ellipse(500, cy, rx, ry, 0, 0, Math.PI * 2));
    if (t.nameA) arcText(c, t.nameA, 500, H - 30 - 1600, 1600, 90, { font: body, size: 34, color: p.ink, inside: true, maxDeg: 24 });
  },
};
