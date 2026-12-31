import { alpha, fill, fillBox, lin, mix, stroke } from "@/lib/draw/core";
import { circle, glow, heart, stars } from "@/lib/draw/shapes";
import type { ProfileDef } from "../types";
import { ALL, KOULEN, around, palm, ripples, sign, stiltHouse } from "./kit";

const WORD = "នឹកណាស់";
/** Two lit windows on opposite banks of the Mekong, under the same moon. */
export const longDistanceProfile: ProfileDef = {
  id: "profile-long-distance",
  photoStyle: { zoom: [1.35, 500, 300] },
  category: "long-distance",
  name: "Two Shores",
  description: "Two stilt houses on opposite banks of the Mekong, each with a light on, sharing one moon.",
  tags: ["khmer", "mekong", "moon", "night", "initials"],
  palette: { bg: "#0b1f4b", bg2: "#2f6f9f", ink: "#f6fbff", accent: "#ffd27a", accent2: "#050d24" },
  fonts: { display: { family: "Space Grotesk", weight: 700 }, body: { family: "Space Grotesk", weight: 700 } },
  extraFont: { spec: KOULEN, sample: WORD },
  draw(c, { p, display, body, text: t, a, b, photo, photos }) {
    fillBox(c, ALL, lin(c, 0, 0, 0, 620, [[0, p.accent2], [0.5, p.bg], [1, p.bg2]]));
    stars(c, { x: 0, y: 0, w: 1000, h: 480 }, 90, 12, p.ink);
    glow(c, 500, 300, 460, p.accent, 0.5);
    // Two photos: one over each bank
    if (photos === 2) [300, 700].forEach((x, i) => { photo(() => circle(c, x, 262, 160), around(x, 262, 160), { only: i }); stroke(c, p.accent, 11, () => circle(c, x, 262, 162)); });
    else if (photo(() => circle(c, 500, 300, 222), around(500, 300, 222))) stroke(c, p.accent, 11, () => circle(c, 500, 300, 224));
    else {
      fill(c, lin(c, 0, 90, 0, 510, [[0, "#fffaf0"], [1, p.accent]]), () => circle(c, 500, 300, 206));
      fill(c, alpha(mix(p.accent, p.bg2, 0.4), 0.32), () => { circle(c, 432, 250, 44); circle(c, 560, 350, 62); circle(c, 556, 214, 26); circle(c, 440, 380, 30); });
    }
    // River between the banks
    fillBox(c, { x: 0, y: 600, w: 1000, h: 400 }, lin(c, 0, 600, 0, 1000, [[0, mix(p.bg2, p.accent, 0.3)], [0.2, p.bg], [0.55, p.accent2]]));
    ripples(c, 500, 612, 790, 110, 330, p.accent, 0.95);
    palm(c, 92, 640, 330, p.accent2, -4);
    palm(c, 912, 640, 350, p.accent2, 4);
    fill(c, p.accent2, () => { c.moveTo(-20, 600); c.quadraticCurveTo(260, 606, 372, 662); c.quadraticCurveTo(180, 716, -20, 722); c.closePath(); c.moveTo(1020, 600); c.quadraticCurveTo(740, 606, 628, 662); c.quadraticCurveTo(820, 716, 1020, 722); c.closePath(); });
    const wood = "#2a1726", roof = "#7d3a38";
    stiltHouse(c, 214, 640, 1.22, wood, roof, p.accent, a, display);
    stiltHouse(c, 786, 640, 1.22, wood, roof, p.accent, b, display);
    // The line between them
    c.lineCap = "round";
    c.setLineDash([2, 22]);
    stroke(c, p.ink, 8, () => { c.moveTo(262, 486); c.quadraticCurveTo(500, 640, 738, 486); });
    c.setLineDash([]);
    fill(c, "#ff5d73", () => heart(c, 500, 566, 62));
    sign(c, WORD, t.caption, { font: KOULEN, body, color: p.ink, sub: p.accent, halo: p.accent2, h: 134 });
  },
};
