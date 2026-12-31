import { alpha, digits, fill, fillBox, group, lin, mix, para, rng, stroke, text } from "@/lib/draw/core";
import { circle, glow, sitter, stars } from "@/lib/draw/shapes";
import type { ThemeDef } from "../types";

const HORIZON = 0.6;

/** Mostly silence: a moon that wanes with the day, still water, and one person on a pier. */
export const loveAloneTheme: ThemeDef = {
  id: "theme-love-alone",
  category: "love-alone",
  name: "Still Water",
  description: "One figure, one moon, a lot of quiet. The moon empties as today runs out.",
  tags: ["moon", "poetic", "solitude", "calm"],
  palette: { bg: "#1D2740", bg2: "#6E83A3", ink: "#F1F3F6", accent: "#F5EBD0", accent2: "#0E1424" },
  fonts: { display: { family: "Italiana" }, body: { family: "EB Garamond", weight: 400, style: "italic" } },
  background(c, { bleed: b, p }) {
    const hz = b.y + b.h * HORIZON;
    fillBox(c, b, lin(c, 0, b.y, 0, hz, [[0, p.bg], [0.65, mix(p.bg, p.bg2, 0.55)], [1, p.bg2]]));
    stars(c, { ...b, h: b.h * 0.4 }, 60, 77);
    fillBox(c, { ...b, y: hz, h: b.y + b.h - hz }, lin(c, 0, hz, 0, b.y + b.h, [[0, mix(p.bg, p.bg2, 0.5)], [0.3, mix(p.bg, p.bg2, 0.15)], [1, p.accent2]]));
    fillBox(c, { ...b, y: hz - 1, h: 3 }, alpha(p.ink, 0.35));
  },
  draw(c, { H, bleed: b, p, display, body, time, text: t }) {
    const hz = b.y + b.h * HORIZON;
    const mx = 690;
    const my = H * 0.25;
    const R = Math.min(190, H * 0.16);
    glow(c, mx, my, R * 2.8, p.accent, 0.4);
    // Waning moon
    group(c, () => {
      c.beginPath();
      circle(c, mx, my, R);
      c.clip();
      fillBox(c, { x: mx - R, y: my - R, w: R * 2, h: R * 2 }, p.accent);
      [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.28], [0.35, -0.4, 0.13], [-0.15, 0.45, 0.12]].forEach(([x, y, r]) => fill(c, alpha(p.bg2, 0.22), () => circle(c, mx + x * R, my + y * R, r * R)));
      const k = 1 - time.progress * 2; // 1 = full, -1 = new
      fill(c, alpha(mix(p.bg, p.bg2, 0.32), 0.93), () => {
        c.arc(mx, my, R + 1, -Math.PI / 2, Math.PI / 2, false);
        c.ellipse(mx, my, Math.abs(k) * (R + 1), R + 1, 0, Math.PI / 2, -Math.PI / 2, k > 0);
      });
    });
    // Moonlight on the water
    const r = rng(14);
    for (let i = 0; i < 22; i++) {
      const y = hz + 12 + i * i * 0.55 + i * 5;
      const w = 34 + i * 9 * r.range(0.5, 1.2);
      c.lineCap = "round";
      stroke(c, alpha(p.accent, 0.62 - i * 0.025), 2.5 + i * 0.12, () => { const x = mx + r.range(-24, 24); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); });
    }
    // Pier and figure
    const py = hz + 26;
    fill(c, p.accent2, () => {
      c.rect(b.x, py, 330 - b.x, 13);
      for (let x = 290; x > b.x; x -= 105) c.rect(x, py, 11, 76);
    });
    sitter(c, 290, py, 128, p.accent2);

    text(c, `${time.weekday}, ${time.month} ${time.day}`, 30, 46, { font: body, size: 40, color: p.ink });
    para(c, t.headline, 30, 78, { font: display, size: 82, color: p.ink, width: 470, lines: 4, lh: 1.08 });

    const nameLine = [[t.nameA, t.nameB].filter(Boolean).join(" & "), t.milestone].filter(Boolean).join(", ");
    text(c, nameLine, 30, H - 16, { font: body, size: 34, color: p.ink, max: 900 });
    para(c, t.message, 30, H - (nameLine ? 62 : 14), { font: body, size: 40, color: p.ink, width: 800, lines: 2, lh: 1.15, anchor: "bottom" });
    const y = Math.max(py + 160, H - 236);
    digits(c, `${time.hh}  ${time.mm}  ${time.ss}`, 30, y, { font: display, size: 150, color: p.ink, align: "left" });
  },
};
