import { alpha, at, digits, fill, fillBox, lin, mix, para, shadow, text } from "@/lib/draw/core";
import { circle, glow, petal, scatter } from "@/lib/draw/shapes";
import type { ThemeDef } from "../types";

/** A 24-petal bloom. Every hour that passes colours in another petal. */
export const fallInLoveTheme: ThemeDef = {
  id: "theme-fall-in-love",
  category: "fall-in-love",
  name: "Hour Bloom",
  description: "A flower with one petal for every hour, blushing deeper as the day goes by.",
  tags: ["pink", "flowers", "magical", "dreamy"],
  palette: { bg: "#FFE3EA", bg2: "#FF9DB8", ink: "#6B0F38", accent: "#E8316E", accent2: "#FFC46B" },
  fonts: { display: { family: "Great Vibes" }, body: { family: "Quicksand", weight: 600 } },
  background(c, { bleed: b, p }) {
    fillBox(c, b, lin(c, b.x, b.y, b.x + b.w * 0.5, b.y + b.h, [[0, "#FFF6F0"], [0.4, p.bg], [1, p.bg2]]));
    scatter(b, 4, 5, 9, (x, y, r) => glow(c, x, y, r.range(90, 230), r() > 0.4 ? "#ffffff" : p.accent2, r.range(0.15, 0.4)));
    // Drifting petals, larger near the viewer
    scatter(b, 6, 8, 31, (x, y, r) => {
      const s = r.range(22, 66);
      at(c, x, y, r.range(0, 360), () => {
        c.globalAlpha = r.range(0.35, 0.8);
        fill(c, lin(c, 0, 0, 0, -s, [[0, p.accent], [1, mix(p.bg2, "#ffffff", 0.5)]]), () => petal(c, s, s * 0.5));
      }, 1, r.range(0.5, 1));
    });
  },
  draw(c, { H, p, display, body, time, text: t }) {
    const cy = H * 0.525;
    const R = Math.min(400, H * 0.33);
    const passed = time.progress * 24;
    glow(c, 500, cy, R * 1.5, "#ffffff", 0.7);
    for (const layer of [0, 1]) {
      for (let i = layer; i < 24; i += 2) {
        const f = Math.min(1, Math.max(0, passed - i));
        at(c, 500, cy, i * 15 + 7.5, () => {
          shadow(c, 14, alpha(p.ink, 0.25), 0, 5, () => fill(c, mix("#FFFFFF", p.bg2, 0.18 + layer * 0.12), () => petal(c, R, R * 0.19)));
          if (f > 0) {
            c.globalAlpha = 0.25 + f * 0.75;
            fill(c, lin(c, 0, -R * 0.4, 0, -R, [[0, mix(p.accent, p.ink, 0.35)], [1, mix(p.accent, "#ffffff", layer ? 0.22 : 0.05)]]), () => petal(c, R, R * 0.19));
          }
        });
      }
    }
    const r = R * 0.6;
    shadow(c, 40, alpha(p.ink, 0.35), 0, 10, () => fill(c, "#FFFDFB", () => circle(c, 500, cy, r)));
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
      fill(c, i < 60 - time.seconds ? p.accent2 : alpha(p.accent, 0.25), () => circle(c, 500 + Math.cos(a) * r * 0.91, cy + Math.sin(a) * r * 0.91, i % 5 ? 3.5 : 6));
    }
    const num = { font: { family: "Quicksand", weight: 700 }, color: p.ink };
    digits(c, `${time.hh}:${time.mm}`, 500, cy - r * 0.13, { ...num, size: r * 0.62, sep: 0.45 });
    digits(c, time.ss, 500, cy + r * 0.36, { ...num, size: r * 0.36, color: p.accent });
    text(c, "left in today", 500, cy + r * 0.67, { font: body, size: r * 0.12, color: p.ink, align: "center" });

    text(c, `${time.weekday}, ${time.month} ${time.day}`, 500, 40, { font: body, size: 34, color: p.ink, align: "center" });
    text(c, t.headline, 500, 54 + (cy - R - 54) * 0.68, { font: display, size: 138, color: p.accent, align: "center", max: 940 });
    const y0 = cy + R;
    const names = [t.nameA, t.nameB].filter(Boolean).join(" & ");
    const room = H - 80 - y0;
    text(c, names, 500, y0 + room * 0.75, { font: display, size: Math.min(82, room), color: p.ink, align: "center", max: 860 });
    para(c, [t.message, t.milestone].filter(Boolean).join("  ·  "), 500, H - 2, { font: body, size: 33, color: p.ink, width: 900, lines: 2, align: "center", anchor: "bottom", lh: 1.22 });
  },
};
