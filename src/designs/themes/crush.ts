import { type Ctx, alpha, at, digits, fill, fillBox, para, rng, stroke, text } from "@/lib/draw/core";
import { circle, heart, sparkle } from "@/lib/draw/shapes";
import type { ThemeDef } from "../types";

function scribbleHeart(c: Ctx, x: number, y: number, s: number, deg: number, color: string, filled = false) {
  at(c, x, y, deg, () => {
    c.lineJoin = "round";
    if (filled) fill(c, alpha(color, 0.35), () => heart(c, 5, 6, s));
    stroke(c, color, 5, () => heart(c, 0, 0, s));
  });
}
function doodleButterfly(c: Ctx, x: number, y: number, s: number, deg: number, color: string) {
  at(c, x, y, deg, () => {
    c.lineCap = "round";
    for (const k of [-1, 1]) {
      stroke(c, color, 5, () => {
        c.moveTo(0, 0);
        c.bezierCurveTo(k * s * 0.2, -s * 0.7, k * s * 0.9, -s * 0.6, k * s * 0.6, -s * 0.05);
        c.bezierCurveTo(k * s * 0.75, s * 0.4, k * s * 0.2, s * 0.5, 0, s * 0.1);
        c.moveTo(0, -s * 0.12);
        c.quadraticCurveTo(k * s * 0.05, -s * 0.4, k * s * 0.18, -s * 0.46);
      });
    }
    stroke(c, color, 8, () => { c.moveTo(0, -s * 0.12); c.lineTo(0, s * 0.3); });
  });
}

/** A note passed in class: ruled paper, marker, and a thought bubble holding the countdown. */
export const crushTheme: ThemeDef = {
  id: "theme-crush",
  category: "crush",
  name: "Passed Note",
  description: "Ruled paper, felt-tip doodles and a daydream bubble that keeps the time.",
  tags: ["sweet", "handwritten", "butterflies", "shy"],
  palette: { bg: "#FFF7FB", bg2: "#BFE3F7", ink: "#4A3A9C", accent: "#F2528D", accent2: "#FFD84D" },
  fonts: { display: { family: "Caveat", weight: 700 }, body: { family: "Caveat", weight: 600 } },
  background(c, { bleed: b, p }) {
    fillBox(c, b, p.bg);
    for (let y = b.y + 130; y < b.y + b.h; y += 62) stroke(c, p.bg2, 2.5, () => { c.moveTo(b.x, y); c.lineTo(b.x + b.w, y); });
    stroke(c, alpha(p.accent, 0.5), 3, () => { const x = b.x + b.w * 0.075; c.moveTo(x, b.y); c.lineTo(x, b.y + b.h); });
  },
  draw(c, { H, p, display, body, time, text: t }) {
    text(c, [t.milestone, `${time.weekday}, ${time.month} ${time.day}`].filter(Boolean).join("  ·  "), 950, 50, { font: body, size: 48, color: alpha(p.ink, 0.85), align: "right", max: 880 });
    at(c, 60, 84, -2.5, () => {
      para(c, t.headline, 0, 0, { font: display, size: 122, color: p.ink, width: 850, lines: 2, lh: 0.88 });
    });

    // Daydream bubble, hand-wobbled
    const cy = H * 0.47;
    const rx = 430;
    const ry = Math.min(200, H * 0.165);
    const bubble = () => {
      const n = 13;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        const m = ((i - 0.5) / n) * Math.PI * 2;
        const x = 500 + Math.cos(a) * rx;
        const y = cy + Math.sin(a) * ry;
        if (i) c.quadraticCurveTo(500 + Math.cos(m) * rx * 1.17, cy + Math.sin(m) * ry * 1.28, x, y);
        else c.moveTo(x, y);
      }
    };
    c.lineJoin = "round";
    at(c, 12, 14, 0, () => fill(c, alpha(p.accent2, 0.85), bubble));
    fill(c, "#ffffff", bubble);
    stroke(c, p.ink, 6, bubble);
    [[196, 1.13, 24], [146, 1.27, 15], [112, 1.38, 9]].forEach(([x, k, r]) => { fill(c, "#ffffff", () => circle(c, x, cy + ry * k, r)); stroke(c, p.ink, 5, () => circle(c, x, cy + ry * k, r)); });
    ([[time.hh, "hours"], [time.mm, "minutes"], [time.ss, "seconds"]] as const).forEach(([n, l], i) => {
      const x = 238 + i * 262;
      digits(c, n, x, cy - 26, { font: display, size: 218, color: i === 2 ? p.accent : p.ink, rotate: [-4, 2, -3][i] });
      text(c, l, x, cy + 98, { font: body, size: 44, color: alpha(p.ink, 0.85), align: "center" });
    });

    // Names in a scribbled heart
    const hy = H * 0.755;
    scribbleHeart(c, 760, hy, 330, 7, p.accent, true);
    text(c, t.nameA, 762, hy - 34, { font: display, size: 66, color: p.ink, align: "center", max: 230 });
    text(c, "+", 762, hy + 14, { font: display, size: 50, color: p.accent, align: "center" });
    text(c, t.nameB, 760, hy + 58, { font: display, size: 66, color: p.ink, align: "center", max: 180 });

    para(c, t.message, 66, H * 0.805, { font: body, size: 56, color: p.ink, width: 480, lines: 4, lh: 0.95, anchor: "middle" });

    // The question everybody writes
    const y = H - 24;
    text(c, "say hi today?", 66, y, { font: body, size: 46, color: p.ink });
    [["yes", 345], ["also yes", 490]].forEach(([l, x], i) => {
      stroke(c, p.ink, 5, () => c.roundRect(+x, y - 32, 34, 34, 5));
      text(c, String(l), +x + 48, y, { font: body, size: 46, color: p.ink });
      if (i) { c.lineCap = "round"; stroke(c, p.accent, 8, () => { c.moveTo(+x + 4, y - 18); c.lineTo(+x + 15, y - 5); c.lineTo(+x + 44, y - 46); }); }
    });

    doodleButterfly(c, 905, cy - ry * 1.42, 78, 18, p.accent);
    const r = rng(3);
    [[70, cy - ry * 1.32], [948, cy + ry * 1.3], [560, hy + 88], [600, hy - 100]].forEach(([x, yy]) => fill(c, r() > 0.5 ? p.accent2 : p.accent, () => sparkle(c, x, yy, 24)));
  },
};
