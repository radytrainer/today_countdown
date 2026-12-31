import { type Ctx, alpha, at, fill, fillBox, group, lin, shadow, stroke, text } from "@/lib/draw/core";
import { circle, poly, rr, star } from "@/lib/draw/shapes";
import type { FrameDef } from "../types";

function polaroid(c: Ctx, x: number, y: number, deg: number, scene: (c: Ctx) => void) {
  at(c, x, y, deg, () => {
    shadow(c, 22, "rgba(10,20,40,.4)", 0, 8, () => fill(c, "#ffffff", () => rr(c, -145, -160, 290, 340, 6)));
    group(c, () => { c.beginPath(); c.rect(-125, -140, 250, 250); c.clip(); scene(c); });
  });
}
const sunset = (c: Ctx) => {
  fillBox(c, { x: -125, y: -140, w: 250, h: 250 }, lin(c, 0, -140, 0, 60, [[0, "#6A3FC2"], [0.6, "#FF6F91"], [1, "#FFD36E"]]));
  fill(c, "#FFF3C4", () => circle(c, 0, 20, 46));
  fillBox(c, { x: -125, y: 34, w: 250, h: 80 }, "#22307A");
};
const peaks = (c: Ctx) => {
  fillBox(c, { x: -125, y: -140, w: 250, h: 250 }, "#8FE0E8");
  fill(c, "#3C7A89", () => poly(c, [[-150, 110], [-40, -70], [60, 110]]));
  fill(c, "#255562", () => poly(c, [[-30, 110], [62, -28], [160, 110]]));
  fill(c, "#ffffff", () => poly(c, [[-40, -70], [-66, -28], [-40, -38], [-16, -26]]));
};
const smile = (c: Ctx) => {
  fillBox(c, { x: -125, y: -140, w: 250, h: 250 }, "#FF8AC4");
  fill(c, "#FFE14D", () => circle(c, 0, -14, 84));
  fill(c, "#2B1B3D", () => { c.ellipse(-28, -34, 9, 16, 0, 0, 7); c.moveTo(37, -34); c.ellipse(28, -34, 9, 16, 0, 0, 7); });
  c.lineCap = "round";
  stroke(c, "#2B1B3D", 9, () => c.arc(0, -8, 48, 0.35, Math.PI - 0.35));
};
const party = (c: Ctx) => {
  fillBox(c, { x: -125, y: -140, w: 250, h: 250 }, "#1F1147");
  [["#FFD91F", -60, -60], ["#22DDB8", 40, -90], ["#FF5FB1", 66, 10], ["#ffffff", -34, 34]].forEach(([col, x, y], i) => fill(c, String(col), () => star(c, +x, +y, 40 - i * 4, 0.25, 8)));
};

/** Camera roll dumped on the desk, best shot on top. */
export const friendFrame: FrameDef = {
  id: "frame-friend",
  category: "friend",
  name: "Polaroid Pile",
  description: "The best shot on top of a messy pile of instant photos.",
  tags: ["polaroid", "collage", "memories", "fun"],
  palette: { bg: "#21B8B0", bg2: "#FFFFFF", ink: "#23204A", accent: "#FFCB2E", accent2: "#FF5D73" },
  fonts: { display: { family: "Fredoka", weight: 600 }, body: { family: "Caveat", weight: 700 } },
  window: (H) => {
    const b = { x: 134, y: 112, w: 732, h: H - 330 };
    return { path: (c) => c.rect(b.x, b.y, b.w, b.h), bleed: b, safe: { x: b.x + 22, y: b.y + 22, w: b.w - 44, h: b.h - 44 }, rotate: 2.2 };
  },
  back(c, { H, p }) {
    fillBox(c, { x: 0, y: 0, w: 1000, h: H }, p.bg);
    for (let x = 0; x < 1000; x += 50) for (let y = (x / 50) % 2 ? 25 : 0; y < H; y += 50) fill(c, alpha("#ffffff", 0.28), () => circle(c, x + 12, y + 12, 5));
    polaroid(c, 108, 156, -16, sunset);
    polaroid(c, 902, 200, 17, smile);
    polaroid(c, 96, H - 190, 12, peaks);
    polaroid(c, 906, H - 176, -13, party);
    const win = this.window(H).bleed;
    at(c, win.x + win.w / 2, win.y + win.h / 2, 2.2, () => shadow(c, 40, "rgba(10,20,40,.5)", 0, 14, () => fill(c, p.bg2, () => rr(c, -win.w / 2 - 40, -win.h / 2 - 40, win.w + 80, win.h + 184, 8))));
  },
  front(c, { H, p, body, time, text: t }) {
    const b = this.window(H).bleed;
    at(c, b.x + b.w / 2, b.y + b.h / 2, 2.2, () => {
      stroke(c, alpha("#000000", 0.18), 3, () => c.rect(-b.w / 2, -b.h / 2, b.w, b.h));
      const who = [t.nameA, t.nameB].filter(Boolean).join(" + ");
      text(c, who || time.dateLong, 0, b.h / 2 + 74, { font: body, size: 76, color: p.ink, align: "center", baseline: "mid", max: b.w - 180 });
      at(c, 0, -b.h / 2 - 42, -3, () => fillBox(c, { x: -110, y: -28, w: 220, h: 56 }, alpha(p.accent, 0.88)));
    });
    at(c, 868, H - 196, 12, () => { shadow(c, 10, "rgba(0,0,0,.35)", 0, 5, () => fill(c, p.accent2, () => star(c, 0, 0, 74, 0.52, 5))); stroke(c, "#ffffff", 6, () => star(c, 0, 0, 74, 0.52, 5)); });
  },
};
