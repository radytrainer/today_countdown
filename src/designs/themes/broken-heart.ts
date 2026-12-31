import { type Pt, alpha, digits, fill, fillBox, group, lin, measure, mix, para, rad, radial, rng, stroke, text } from "@/lib/draw/core";
import { glow, heart, poly, speckle } from "@/lib/draw/shapes";
import type { ThemeDef } from "../types";

/** One fault line runs through the heart and through the countdown itself. */
export const brokenHeartTheme: ThemeDef = {
  id: "theme-broken-heart",
  category: "broken-heart",
  name: "Fault Line",
  description: "A heart and a clock split by the same crack. Still beating, still counting.",
  tags: ["dark", "emotional", "healing", "dramatic"],
  palette: { bg: "#0B090C", bg2: "#2A0710", ink: "#F6EEF0", accent: "#E0122F", accent2: "#FF8A5C" },
  fonts: { display: { family: "Syne", weight: 800 }, body: { family: "Syne", weight: 600 } },
  background(c, { bleed: b, p }) {
    fillBox(c, b, p.bg);
    fillBox(c, b, radial(c, b.x + b.w / 2, b.y + b.h * 0.42, 0, b.w * 0.85, [[0, p.bg2], [1, alpha(p.bg2, 0)]]));
    speckle(c, b, 900, 11, "#ffffff", 0.16, 2);
  },
  draw(c, { H, p, display, body, time, text: t }) {
    const cy = H * 0.41;
    const s = Math.min(800, H * 0.68);
    glow(c, 500, cy, s * 0.75, p.accent, 0.35);
    const zig: Pt[] = [[30, -0.62], [-34, -0.36], [40, -0.2], [-46, -0.02], [28, 0.12], [-22, 0.27], [16, 0.4], [-8, 0.64]].map(([x, y]) => [500 + x, cy + y * s]);

    const half = (side: -1 | 1) => group(c, () => {
      c.translate(500, cy + s * 0.5);
      c.rotate(rad(side * 4.2));
      c.translate(-500 + side * 16, -cy - s * 0.5 + (side > 0 ? 26 : -6));
      c.beginPath();
      poly(c, [...zig, [500 + side * 1400, cy + s], [500 + side * 1400, cy - s]]);
      c.clip();
      fill(c, lin(c, 200, cy - s / 2, 760, cy + s / 2, [[0, mix(p.accent, "#ffffff", 0.18)], [0.45, p.accent], [1, mix(p.accent, "#000000", 0.62)]]), () => heart(c, 500, cy, s));
      stroke(c, alpha(mix(p.accent, "#ffffff", 0.6), 0.9), 5, () => zig.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))));
      digits(c, `${time.hh}:${time.mm}:${time.ss}`, 500, cy - s * 0.04, { font: display, size: 200, color: p.ink, max: 960, sep: 0.42 });
    });
    half(-1);
    half(1);

    // Splinters falling out of the crack
    const r = rng(8);
    for (let i = 0; i < 16; i++) {
      const y = cy + s * r.range(0.3, 0.62);
      const x = 500 + r.range(-150, 150);
      const q = r.range(6, 22);
      fill(c, mix(p.accent, i % 3 ? "#000000" : "#ffffff", r.range(0.1, 0.5)), () => poly(c, [[x, y - q], [x + q * r.range(0.4, 1), y + q * 0.4], [x - q * 0.6, y + q * r.range(0.4, 1)]]));
    }

    // Yesterday, crossed out
    const w = measure(c, time.yesterday, body, 38);
    text(c, time.yesterday, 30, 48, { font: body, size: 38, color: alpha(p.ink, 0.5) });
    stroke(c, p.accent, 5, () => { c.moveTo(22, 40); c.lineTo(38 + w, 32); });
    text(c, `${time.weekday} ${time.day}`, 970, 48, { font: body, size: 38, color: p.ink, align: "right" });

    const h = para(c, t.message, 40, H - (t.milestone ? 62 : 16), { font: body, size: 35, color: alpha(p.ink, 0.86), width: 760, lines: 3, anchor: "bottom" });
    para(c, t.headline, 38, H - (t.milestone ? 62 : 16) - h - 16, { font: display, size: 78, color: p.ink, width: 900, lines: 2, lh: 1.04, anchor: "bottom" });
    text(c, [t.nameA, t.nameB].filter(Boolean).join(" & "), 970, H - 24, { font: body, size: 32, color: p.accent2, align: "right", max: 280 });
    text(c, t.milestone, 40, H - 18, { font: body, size: 32, color: p.accent2, max: 640 });
  },
};
