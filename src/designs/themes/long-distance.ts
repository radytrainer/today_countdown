import { type Ctx, alpha, digits, fill, fillBox, group, lin, mix, para, radial, shadow, stroke, text } from "@/lib/draw/core";
import { circle, glow, plane, rr, stars } from "@/lib/draw/shapes";
import type { FontSpec } from "@/lib/draw/core";
import type { ThemeDef } from "../types";

function flap(c: Ctx, d: string, x: number, y: number, w: number, h: number, font: FontSpec, tile: string, ink: string) {
  shadow(c, 26, "rgba(0,0,0,.45)", 0, 12, () => fill(c, lin(c, 0, y, 0, y + h, [[0, mix(tile, "#ffffff", 0.13)], [0.5, tile], [0.5, mix(tile, "#000000", 0.2)], [1, mix(tile, "#ffffff", 0.05)]]), () => rr(c, x, y, w, h, 16)));
  digits(c, d, x + w / 2, y + h / 2, { font, size: h * 0.92, color: ink, max: w * 0.8 });
  fillBox(c, { x, y: y + h / 2 - 2, w, h: 4 }, "rgba(0,0,0,.6)");
  fill(c, mix(tile, "#ffffff", 0.35), () => { rr(c, x - 3, y + h / 2 - 11, 7, 22, 3); rr(c, x + w - 4, y + h / 2 - 11, 7, 22, 3); });
}

/** Night flight: today's progress is a plane crossing the arc between two cities. */
export const longDistanceTheme: ThemeDef = {
  id: "theme-long-distance",
  category: "long-distance",
  name: "Night Flight",
  description: "A split-flap board under the stars. The plane moves closer as the day passes.",
  tags: ["stars", "travel", "night", "missing you"],
  palette: { bg: "#070C24", bg2: "#23408E", ink: "#EAF1FF", accent: "#FFC857", accent2: "#5CE1E6" },
  fonts: { display: { family: "Space Mono", weight: 700 }, body: { family: "Space Mono", weight: 400 } },
  background(c, { bleed: b, p }) {
    fillBox(c, b, lin(c, 0, b.y, 0, b.y + b.h, [[0, p.bg], [0.6, mix(p.bg, p.bg2, 0.35)], [1, p.bg2]]));
    stars(c, { ...b, h: b.h * 0.85 }, 260, 21);
    // The curve of the earth, with its thin line of dawn
    const R = b.w * 1.5;
    const cx = b.x + b.w * 0.5;
    const cy = b.y + b.h * 0.84 + R;
    c.fillStyle = radial(c, cx, cy, R * 0.985, R * 1.12, [[0, alpha(p.accent2, 0.6)], [0.25, alpha(p.accent2, 0.2)], [1, alpha(p.accent2, 0)]]);
    c.fillRect(b.x, b.y, b.w, b.h);
    group(c, () => {
      c.beginPath();
      circle(c, cx, cy, R);
      c.fillStyle = lin(c, 0, cy - R, 0, b.y + b.h, [[0, mix(p.bg, p.bg2, 0.4)], [1, p.bg]]);
      c.fill();
      c.clip();
      for (let i = -9; i <= 9; i++) stroke(c, alpha(p.accent2, 0.16), 2, () => c.ellipse(cx, cy, Math.abs(i) * R * 0.09 + 1, R, 0, 0, Math.PI * 2));
      for (let i = 1; i < 6; i++) stroke(c, alpha(p.accent2, 0.16), 2, () => c.ellipse(cx, cy - R + i * i * 11, R, R * 0.09, 0, 0, Math.PI));
      stars(c, { x: b.x, y: cy - R, w: b.w, h: b.h * 0.2 }, 60, 5, p.accent);
    });
  },
  draw(c, { H, p, display, body, time, text: t }) {
    const lab = { font: body, size: 28, color: alpha(p.ink, 0.75) };
    text(c, "From", 40, 40, lab);
    text(c, "To", 960, 40, { ...lab, align: "right" });
    text(c, t.nameA, 40, 100, { font: display, size: 56, color: p.ink, max: 430 });
    text(c, t.nameB, 960, 100, { font: display, size: 56, color: p.ink, max: 430, align: "right" });

    // Flight arc
    const y0 = H * 0.34;
    const P0 = [90, y0], P1 = [500, y0 - Math.min(330, H * 0.27)], P2 = [910, y0];
    const q = (u: number) => [0, 1].map((i) => (1 - u) ** 2 * P0[i] + 2 * u * (1 - u) * P1[i] + u * u * P2[i]);
    group(c, () => {
      c.setLineDash([4, 16]);
      c.lineCap = "round";
      stroke(c, alpha(p.ink, 0.6), 5, () => { c.moveTo(P0[0], P0[1]); c.quadraticCurveTo(P1[0], P1[1], P2[0], P2[1]); });
    });
    stroke(c, p.accent, 5, () => {
      for (let i = 0; i <= 40; i++) { const [x, y] = q((i / 40) * time.progress); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
    });
    for (const [x, y] of [P0, P2]) {
      glow(c, x, y, 80, p.accent, 0.7);
      fill(c, p.accent, () => circle(c, x, y, 13));
      stroke(c, alpha(p.accent, 0.7), 3, () => circle(c, x, y, 28));
    }
    const u = Math.min(0.94, Math.max(0.06, time.progress));
    const [px, py] = q(u);
    const [nx, ny] = q(u + 0.01);
    glow(c, px, py, 110, p.ink, 0.35);
    plane(c, px, py, 92, (Math.atan2(ny - py, nx - px) * 180) / Math.PI, p.ink);
    text(c, `${time.weekday} ${time.month.slice(0, 3)} ${time.day}`, 500, y0 + 4, { font: body, size: 32, color: p.accent2, align: "center" });

    // Split-flap board
    const th = Math.min(220, H * 0.17);
    const ty = H * 0.42;
    const w = 138;
    let x = 36;
    ([[time.hh, "Hours"], [time.mm, "Minutes"], [time.ss, "Seconds"]] as const).forEach(([n, label]) => {
      flap(c, n[0], x, ty, w, th, display, "#1B1F2E", p.accent);
      flap(c, n[1], x + w + 8, ty, w, th, display, "#1B1F2E", p.accent);
      text(c, label, x + w + 4, ty + th + 44, { ...lab, align: "center" });
      x += w * 2 + 8 + 38;
    });

    const top = ty + th + 84;
    const h = para(c, t.headline, 40, top, { font: display, size: 66, color: p.ink, width: 920, lines: 2, lh: 1.15 });
    para(c, t.message, 40, top + h + 14, { font: body, size: 33, color: alpha(p.ink, 0.88), width: 860, lines: 3, lh: 1.4 });
    text(c, t.milestone, 40, H - 16, { font: display, size: 32, color: p.accent, max: 920 });
  },
};
