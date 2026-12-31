import { type Ctx, alpha, at, digits, fill, fillBox, para, readable, rng, shadow, stroke, text } from "@/lib/draw/core";
import { circle, poly, rr, scallop, star } from "@/lib/draw/shapes";
import type { ThemeDef } from "../types";

function sticker(c: Ctx, x: number, y: number, deg: number, color: string, path: () => void, inside: () => void) {
  at(c, x, y, deg, () => {
    c.lineJoin = "round";
    shadow(c, 18, "rgba(10,5,50,.4)", 0, 10, () => stroke(c, "#ffffff", 30, path));
    fill(c, color, path);
    inside();
  });
}

/** A slapped-together sticker sheet: burst, flower and pill, each holding one unit. */
export const friendTheme: ThemeDef = {
  id: "theme-friend",
  category: "friend",
  name: "Sticker Bomb",
  description: "Three oversized stickers, loud colours and confetti. Group-chat energy.",
  tags: ["fun", "colorful", "stickers", "playful"],
  palette: { bg: "#5A3DF0", bg2: "#FF5FB1", ink: "#17103F", accent: "#FFD91F", accent2: "#22DDB8" },
  fonts: { display: { family: "Bungee" }, body: { family: "Fredoka", weight: 600 } },
  background(c, { bleed: b, p }) {
    fillBox(c, b, p.bg);
    // Checker floor + squiggles
    const s = b.w / 12;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) fillBox(c, { x: b.x + i * s, y: b.y + b.h - s * (j + 1), w: s, h: s }, alpha(p.ink, 0.35));
    const r = rng(12);
    const colors = [p.accent, p.accent2, p.bg2, "#ffffff"];
    c.lineCap = "round";
    for (let i = 0; i < 46; i++) {
      at(c, b.x + r() * b.w, b.y + r() * b.h, r.range(0, 360), () => {
        const col = r.pick(colors);
        const k = Math.floor(r() * 4);
        if (k === 0) fill(c, col, () => circle(c, 0, 0, 11));
        else if (k === 1) stroke(c, col, 8, () => { c.moveTo(-34, 0); c.bezierCurveTo(-20, -30, -10, 30, 4, 0); c.bezierCurveTo(16, -30, 26, 26, 38, 0); });
        else if (k === 2) stroke(c, col, 7, () => poly(c, [[0, -16], [15, 12], [-15, 12]]));
        else fill(c, col, () => rr(c, -20, -6, 40, 12, 6));
      });
    }
  },
  draw(c, { H, bleed: b, p, display, body, time, text: t }) {
    // Speech bubble headline
    at(c, 500, 128, -2, () => {
      shadow(c, 0, alpha(p.ink, 0.9), 10, 12, () => fill(c, "#ffffff", () => { rr(c, -460, -100, 920, 196, 46); poly(c, [[-330, 80], [-350, 152], [-240, 84]]); }));
      para(c, t.headline, 0, 0, { font: display, size: 74, color: p.ink, width: 840, lines: 2, align: "center", anchor: "middle", lh: 1.08 });
    });
    text(c, `${time.weekday} ${time.day} ${time.month}`, 950, 282, { font: body, size: 38, color: "#ffffff", align: "right", stroke: { color: p.bg, width: 22 } });

    const y0 = 300;
    const span = H - 210 - y0;
    const k = Math.min(1, span / 720);
    const unit = (n: string, l: string, bg: string, size: number, dy = 0) => {
      const col = readable(bg, p.ink);
      digits(c, n, 0, dy - 12 * k, { font: display, size: size * k, color: col });
      text(c, l, 0, dy + size * k * 0.52 + 8, { font: body, size: 40 * k, color: col, align: "center" });
    };
    sticker(c, 268, y0 + span * 0.27, -9, p.accent, () => star(c, 0, 0, 258 * k, 0.8, 16), () => unit(time.hh, "hours", p.accent, 190));
    sticker(c, 712, y0 + span * 0.46, 7, p.bg2, () => scallop(c, 0, 0, 262 * k, 8, 0.1), () => unit(time.mm, "minutes", p.bg2, 200));
    sticker(c, 300, y0 + span * 0.8, 4, p.accent2, () => rr(c, -232 * k, -124 * k, 464 * k, 248 * k, 124 * k), () => unit(time.ss, "seconds", p.accent2, 158, -14 * k));

    // Ticker tape
    at(c, 500, H - 104, -3, () => {
      fillBox(c, { x: b.x - 600, y: -52, w: b.w + 1200, h: 104 }, p.ink);
      para(c, t.message, 0, 0, { font: body, size: 44, color: p.accent, width: 940, lines: 2, align: "center", anchor: "middle", lh: 1.06 });
    });
    const names = [t.nameA, t.nameB].filter(Boolean).join(" + ");
    text(c, [names, t.milestone].filter(Boolean).join("  /  "), 500, H - 6, { font: display, size: 34, color: "#ffffff", align: "center", max: 940, stroke: { color: p.ink, width: 12 } });
  },
};
