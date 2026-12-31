import { alpha, digits, fillBox, lin, mix, para, radial, stroke, text } from "@/lib/draw/core";
import { circle, speckle } from "@/lib/draw/shapes";
import type { ThemeDef } from "../types";

/** Two interlocked gold rings hold the hours and minutes; the seconds live where they overlap. */
export const coupleTheme: ThemeDef = {
  id: "theme-couple",
  category: "couple",
  name: "Two Rings",
  description: "Interlocked gold rings on burgundy silk. The seconds beat where you overlap.",
  tags: ["romantic", "elegant", "gold", "dark"],
  palette: { bg: "#6E1230", bg2: "#2B0614", ink: "#FBEBDD", accent: "#E9B872", accent2: "#FF9C8A" },
  fonts: { display: { family: "Cormorant Garamond", weight: 500, style: "italic" }, body: { family: "Cormorant Garamond", weight: 600 } },
  background(c, { bleed: b, p }) {
    fillBox(c, b, radial(c, b.x + b.w * 0.5, b.y + b.h * 0.42, 0, Math.hypot(b.w, b.h) * 0.62, [[0, p.bg], [1, p.bg2]]));
    // Silk folds
    for (let i = 0; i < 7; i++) {
      const x = b.x + (b.w * (i + 0.3)) / 6.5;
      stroke(c, alpha(mix(p.bg, "#ffffff", 0.5), 0.05), b.w * 0.07, () => {
        c.moveTo(x, b.y - 60);
        c.bezierCurveTo(x - 200, b.y + b.h * 0.35, x + 210, b.y + b.h * 0.6, x - 70, b.y + b.h + 60);
      });
    }
    speckle(c, b, 260, 4, p.accent, 0.5, 3);
  },
  draw(c, { H, p, display, body, time, text: t }) {
    const cy = H * 0.5;
    const R = 262;
    const off = 168;
    const gold = lin(c, 100, cy - R, 900, cy + R, [
      [0, mix(p.accent, "#ffffff", 0.55)], [0.35, p.accent], [0.6, mix(p.accent, "#4a1d00", 0.4)], [1, mix(p.accent, "#ffffff", 0.35)],
    ]);
    const ring = (x: number, a0 = 0, a1 = Math.PI * 2) => {
      stroke(c, alpha(p.bg2, 0.75), 38, () => c.arc(x, cy, R, a0, a1));
      stroke(c, gold, 22, () => c.arc(x, cy, R, a0, a1));
      stroke(c, alpha("#ffffff", 0.45), 2.5, () => c.arc(x, cy, R - 6, a0, a1));
    };
    ring(500 - off);
    ring(500 + off);
    ring(500 - off, -1.15, -0.6); // left ring passes back over at the upper crossing

    text(c, `${time.weekday}, ${time.month} ${time.day}`, 500, 42, { font: body, size: 40, color: p.accent, align: "center", max: 900 });
    para(c, t.headline, 500, (72 + cy - R) / 2, { font: display, size: Math.min(116, (cy - R - 60) * 0.5), color: p.ink, width: 900, lines: 2, align: "center", lh: 0.98, anchor: "middle" });

    const num = { font: display, color: p.ink };
    digits(c, time.hh, 500 - R + 12, cy - 8, { ...num, size: 210 });
    digits(c, time.mm, 500 + R - 12, cy - 8, { ...num, size: 210 });
    digits(c, time.ss, 500, cy - 8, { ...num, size: 122, color: p.accent2 });
    const label = { font: body, size: 32, color: alpha(p.ink, 0.85), align: "center" as const };
    text(c, "hours", 500 - R + 12, cy + 146, label);
    text(c, "minutes", 500 + R - 12, cy + 146, label);
    text(c, "seconds", 500, cy + 88, { ...label, size: 28 });

    const names = [t.nameA, t.nameB].filter(Boolean).join(" & ");
    const y0 = cy + R + 34;
    const space = H - y0;
    text(c, names, 500, y0 + space * 0.3, { font: display, size: 80, color: p.accent, align: "center", max: 900 });
    para(c, t.message, 500, y0 + space * (t.milestone ? 0.62 : 0.72), { font: body, size: 40, color: p.ink, width: 780, lines: 2, align: "center", lh: 1.12, anchor: "middle" });
    if (t.milestone) {
      stroke(c, p.accent, 2, () => circle(c, 500, H - 62, 4));
      text(c, t.milestone, 500, H - 14, { font: body, size: 34, color: p.accent, align: "center", max: 900 });
    }
  },
};
