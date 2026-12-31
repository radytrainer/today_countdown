import { type Box, type Ctx, type FontSpec, alpha, at, digits, fill, fillBox, group, lin, mix, para, rng, shadow, text } from "@/lib/draw/core";
import { circle, glow, sparkle, stars } from "@/lib/draw/shapes";
import type { Picture, ThemeArgs } from "../../types";
import { headlineOf, namesOf, onPhoto, shade, units, yearOf } from "../2027/kit";
import type { Layout, Place } from "./layouts";

/* One-off layouts: each is built around a single landmark and used once. */

const MOUL: FontSpec = { family: "Moul" };
const KOULEN: FontSpec = { family: "Koulen" };
const footOf = (a: ThemeArgs) => [namesOf(a), a.text.milestone].filter(Boolean).join("  ·  ");
const clock = (a: ThemeArgs) => units(a).map(([n]) => n).join(":");
const labels = (a: ThemeArgs) => units(a).map(([, l]) => l).join("  /  ");

/** The landmark, or the user's own background photo, inside a shape. */
function photoIn(c: Ctx, a: ThemeArgs, d: Place, box: Box, path: () => void) {
  group(c, () => {
    c.beginPath();
    path();
    c.clip();
    if (a.own) return a.own(box);
    if (!a.photo) return fillBox(c, box, a.p.accent2);
    const { width, height } = a.photo;
    const k = Math.max(box.w / width, box.h / height);
    c.drawImage(a.photo, box.x - (width * k - box.w) * d.focus[0], box.y - (height * k - box.h) * d.focus[1], width * k, height * k);
  });
}
/** Closing lines, clock and headline, stacked up from the bottom edge. Returns the y of the top. */
function base(c: Ctx, a: ThemeArgs, o: { size: number; align?: "left" | "center"; width?: number; headline?: FontSpec }) {
  const { p, display, body } = a;
  const align = o.align ?? "left", x = align === "left" ? 0 : 500, w = o.width ?? 1000;
  let y = a.H;
  const foot = footOf(a);
  if (foot) { text(c, foot, x, y - 6, { font: body, size: 35, color: p.accent, align, max: 1000 }); y -= 54; }
  y -= para(c, a.text.message, x, y, { font: body, size: 35, color: p.ink, width: 1000, lines: 2, align, anchor: "bottom" }) + 32;
  const list = units(a);
  const col = w / list.length, x0 = align === "left" ? 0 : 500 - w / 2;
  list.forEach(([n, l], i) => {
    const cx = align === "left" ? x0 + col * i : x0 + col * (i + 0.5);
    digits(c, n, cx, y - 44 - o.size * 0.4, { font: display, size: o.size, color: p.ink, align, max: col - 26 });
    text(c, l, align === "left" ? cx + 3 : cx, y, { font: body, size: 31, color: p.accent, align });
  });
  y -= 44 + o.size * 0.8 + 30;
  return y - para(c, headlineOf(a), x, y, { font: o.headline ?? body, size: 48, color: p.ink, width: w, lines: 2, align, anchor: "bottom", lh: 1.12 });
}
/** Lays a picture across the full width of the bleed, `h` tall, starting at `y`. */
function across(c: Ctx, a: ThemeArgs, img: Picture | null, y: number, h: number, focus: number) {
  if (!img) return;
  const k = Math.max(a.bleed.w / img.width, h / img.height);
  c.drawImage(img, a.bleed.x - (img.width * k - a.bleed.w) * focus, y, img.width * k, img.height * k);
}

/** The year stands behind the statue, as tall as the statue itself. */
export const giant: Layout = {
  fonts: { display: { family: "Anton" }, body: { family: "Space Grotesk", weight: 500 } },
  khmer: MOUL,
  portrait: ({ H }) => ({ x: 872, y: H - 452, r: 122 }),
  draw(c, a, d) {
    const { H, p, display, body } = a;
    shade(c, a, "top", 0.3, p.bg, 0.4);
    digits(c, yearOf(a), 500, Math.max(onPhoto(a, 0.235), 232), { font: display, size: 620, max: 1040, color: p.ink });
    a.scene("front");
    shade(c, a, "bottom", 0.6, p.bg, 0.98);
    const w = a.hasPortrait ? 720 : 1000;
    let y = H;
    const foot = footOf(a);
    if (foot) { text(c, foot, 0, y - 6, { font: body, size: 34, color: p.accent, max: 1000 }); y -= 52; }
    y -= para(c, a.text.message, 0, y, { font: body, size: 34, color: p.ink, width: 1000, lines: 2, anchor: "bottom" }) + 30;
    const list = units(a);
    const col = 1000 / list.length;
    list.forEach(([n, l], i) => {
      const dw = digits(c, n, col * i, y - 62, { font: display, size: 164, color: p.accent, align: "left", max: col - 120 });
      text(c, l, col * i + dw + 14, y, { font: body, size: 28, color: p.ink, max: col - dw - 24 });
    });
    y -= 170;
    text(c, `${d.place}, ${d.name}. ${headlineOf(a)}`, 0, y, { font: body, size: 36, color: p.ink, max: w });
    shadow(c, 24, alpha(p.bg, 0.9), 0, 3, () => text(c, d.khmer, 0, y - 104, { font: MOUL, size: 150, color: p.accent, max: w }));
  },
};

/** A frame from a film: letterbox, yellow subtitle, running timecode. */
export const cinema: Layout = {
  fonts: { display: { family: "Space Mono", weight: 700 }, body: { family: "Space Grotesk", weight: 500 } },
  khmer: KOULEN,
  flat: true,
  side: () => shore,
  portrait: ({ H }) => ({ x: 872, y: H - 444, r: 116 }),
  draw(c, a, d) {
    const { H, p, display, body, bleed: b } = a;
    const top = 220, bottom = H - 440;
    const box = { x: b.x, y: top, w: b.w, h: bottom - top };
    photoIn(c, a, d, box, () => c.rect(box.x, box.y, box.w, box.h));
    text(c, d.khmer, 0, 150, { font: KOULEN, size: 188, color: p.ink, max: 640 });
    digits(c, yearOf(a), 1000, 62, { font: display, size: 108, color: p.accent, align: "right" });
    text(c, d.place, 1000, 150, { font: body, size: 32, color: p.ink, align: "right", max: 340 });
    shadow(c, 10, "rgba(0,0,0,.95)", 0, 3, () => para(c, headlineOf(a), 500, bottom - 30, { font: body, size: 48, color: p.accent, width: a.hasPortrait ? 480 : 860, lines: 2, align: "center", anchor: "bottom", lh: 1.15 }));

    const foot = footOf(a);
    let y = H;
    if (foot) { text(c, foot, 0, y - 6, { font: body, size: 34, color: p.accent, max: 1000 }); y -= 54; }
    y -= para(c, a.text.message, 0, y, { font: body, size: 34, color: p.ink, width: 1000, lines: 2, anchor: "bottom" }) + 40;
    const w = a.hasPortrait ? 740 : 1000;
    text(c, labels(a), 0, y, { font: body, size: 30, color: alpha(p.ink, 0.75), max: w });
    digits(c, clock(a), 0, y - 110, { font: display, size: 214, color: p.ink, align: "left", max: w, sep: 0.6 });
  },
};

/** A huge sun with the lady standing in it and the year either side of her. */
export const sunrise: Layout = {
  fonts: { display: { family: "Bodoni Moda", weight: 700 }, body: { family: "Jost", weight: 500 } },
  khmer: MOUL,
  portrait: () => ({ x: 884, y: 116, r: 112 }),
  backdrop(c, a) {
    const { p, bleed: b, H } = a;
    fillBox(c, b, lin(c, 0, b.y, 0, b.y + b.h, [[0, p.bg2], [0.55, mix(p.bg2, p.accent2, 0.55)], [1, p.bg]]));
    const y = sunY(H), r = sunR(H);
    for (let i = 0; i < 40; i++) at(c, 500, y, i * 9, () => fill(c, alpha(p.accent, 0.13), () => { c.moveTo(0, 0); c.lineTo(-62, -1900); c.lineTo(62, -1900); c.closePath(); }));
    glow(c, 500, y, 900, p.accent, 0.7);
    fill(c, lin(c, 0, y - r, 0, y + r, [[0, mix(p.accent, "#ffffff", 0.35)], [0.45, p.accent], [1, p.accent2]]), () => circle(c, 500, y, r));
  },
  draw(c, a, d) {
    const { H, p, display, body, cut } = a;
    const y = sunY(H);
    if (cut) {
      const h = Math.min(1290, H - 190), w = (h * cut.width) / cut.height, r = sunR(H) - 14;
      // Each half of the year fits between the rim of the sun and the statue
      const side = r - w / 2 + 14, off = r - side / 2;
      digits(c, yearOf(a).slice(0, 2), 500 - off, y, { font: display, size: 420, color: p.bg, max: side });
      digits(c, yearOf(a).slice(2), 500 + off, y, { font: display, size: 420, color: p.bg, max: side });
      shadow(c, 40, alpha(p.bg, 0.45), 0, 10, () => c.drawImage(cut, 500 - w / 2 + 8, 6, w, h));
      // The pedestal sinks into the ground colour before the lettering starts
      fillBox(c, { x: a.bleed.x, y: h * 0.76, w: a.bleed.w, h: a.bleed.h }, lin(c, 0, h * 0.76, 0, h * 0.93, [[0, alpha(p.bg, 0)], [1, p.bg]]));
    } else digits(c, yearOf(a), 500, y, { font: display, size: 420, color: p.ink, max: 1000 });
    shade(c, a, "bottom", 0.56, p.bg, 1);
    const top = base(c, a, { size: 118, align: "center", width: 760, headline: { family: "Bodoni Moda", weight: 600, style: "italic" } });
    shadow(c, 24, alpha(p.bg, 0.9), 0, 3, () => text(c, d.khmer, 500, top - 52, { font: MOUL, size: Math.min(124, Math.max(74, top - 162 - y)), color: p.accent, align: "center", max: 960 }));
    text(c, d.name, 0, 34, { font: body, size: 38, color: p.ink, max: 250 });
  },
};
const sunY = (H: number) => Math.min(560, H * 0.36);
const sunR = (H: number) => Math.min(490, sunY(H) + 58);

/** Night. The pot is open, and the new year is on its way out. */
export const nightglow: Layout = {
  fonts: { display: { family: "Fraunces", weight: 900 }, body: { family: "Quicksand", weight: 700 } },
  khmer: MOUL,
  portrait: ({ H }) => (H < 1150 ? { x: 112, y: H - 488, r: 92 } : { x: 122, y: potY(H) + 150, r: 108 }),
  backdrop(c, a) {
    const { p, bleed: b, H } = a;
    fillBox(c, b, lin(c, 0, b.y, 0, b.y + b.h, [[0, mix(p.bg, "#000000", 0.35)], [0.5, p.bg2], [1, p.bg]]));
    stars(c, { ...b, h: b.h * 0.6 }, 130, 7, p.ink);
    glow(c, 500, potY(H), 760, p.accent, 0.5);
  },
  draw(c, a, d) {
    const { H, p, display, body, cut, bleed: b } = a;
    const mouth = potY(H);
    if (cut) {
      // Light fanning out of the mouth
      fill(c, lin(c, 0, mouth + 30, 0, b.y, [[0, alpha("#fffbe0", 0.85)], [0.35, alpha(p.accent, 0.34)], [1, alpha(p.accent, 0)]]), () => { c.moveTo(420, mouth + 30); c.lineTo(-160, b.y); c.lineTo(1160, b.y); c.lineTo(580, mouth + 30); c.closePath(); });
      glow(c, 500, mouth + 10, 300, "#fffbe0", 0.95);
      const r = rng(27);
      for (let i = 0; i < 46; i++) {
        const t = r();
        fill(c, alpha(i % 3 ? "#fffbe0" : p.accent, 0.5 + r() * 0.5), () => sparkle(c, 500 + (r() - 0.5) * (180 + (1 - t) * 1060), b.y + (mouth - b.y) * t, r.range(5, 17)));
      }
    }
    shadow(c, 70, alpha(p.accent, 0.9), 0, 0, () => digits(c, yearOf(a), 500, mouth - 176, { font: display, size: 400, max: 990, color: lin(c, 0, -170, 0, 170, [[0, "#ffffff"], [0.55, p.ink], [1, p.accent]]) }));
    if (cut) {
      const w = 1180, k = w / cut.width;
      c.drawImage(cut, 500 - w * 0.4766, mouth - cut.height * k * 0.062, w, cut.height * k);
    }
    shade(c, a, "bottom", 0.62, p.bg, 1);
    const top = base(c, a, { size: 124, align: "center", width: 800 });
    text(c, d.khmer, 0, 116, { font: MOUL, size: 124, color: p.ink, max: 640 });
    text(c, d.name, 1000, 40, { font: body, size: 40, color: p.ink, align: "right", max: 330 });
    fill(c, p.accent, () => { sparkle(c, 500, top - 34, 18); });
  },
};
const potY = (H: number) => Math.max(H * 0.38 + 34, 470);

/** The year stands on the horizon like an island, with its own reflection in the sea. */
export const reflection: Layout = {
  fonts: { display: { family: "Anton" }, body: { family: "Space Grotesk", weight: 500 } },
  khmer: KOULEN,
  side: () => shore,
  portrait: ({ H }) => ({ x: 874, y: H - 432, r: 118 }),
  backdrop(c, a, d) {
    const b = a.bleed;
    fillBox(c, b, a.p.bg);
    fillBox(c, { ...b, h: b.h * SKY + 2 }, a.p.accent2);
    across(c, a, a.photo, b.y + b.h * SKY, b.h * SEA, d.focus[0]);
  },
  draw(c, a, d) {
    const { H, p, display, body, bleed: b } = a;
    const horizon = b.y + b.h * (SKY + SEA * 0.4127);
    const size = Math.min(520, (horizon - 186) / 0.87);
    const year = (color: string | CanvasGradient) => digits(c, yearOf(a), 0, 0, { font: display, size, max: 1030, color, baseline: "alphabetic" });
    at(c, 500, horizon, 0, () => {
      year(p.ink);
      // Broken up by the waves, wider apart with distance
      group(c, () => {
        c.beginPath();
        for (let y = 0, i = 0; y < 300; i++) { const h = 13 - i * 0.35; c.rect(-700, y, 1400, Math.max(3, h)); y += 15 + i * 0.9; }
        c.clip();
        c.scale(1, -0.82);
        year(lin(c, 0, 0, 0, -300, [[0, alpha(p.ink, 0.72)], [1, alpha(p.accent, 0)]]));
      });
    });
    across(c, a, a.cut, b.y + b.h * SKY, b.h * SEA, d.focus[0]);
    const deep = b.y + b.h * (SKY + SEA);
    fillBox(c, { x: b.x, y: deep - b.h * 0.24, w: b.w, h: b.h * 0.241 }, lin(c, 0, deep - b.h * 0.24, 0, deep, [[0, alpha(p.bg, 0)], [0.8, alpha(p.bg, 0.94)], [1, p.bg]]));
    if (!a.cut) shade(c, a, "bottom", 0.5, p.bg, 0.95);
    shadow(c, 18, alpha(p.bg, 0.55), 0, 2, () => {
      text(c, d.khmer, -6, 140, { font: KOULEN, size: 176, color: p.ink, max: 600 });
      text(c, d.name, 1000, 32, { font: body, size: 42, color: p.ink, align: "right", max: 370 });
      text(c, d.place, 1000, 82, { font: body, size: 34, color: p.ink, align: "right", max: 370 });
    });
    base(c, a, { size: 128, width: a.hasPortrait ? 730 : 1000, headline: { family: "Space Grotesk", weight: 700 } });
  },
};
/** The lettering of `reflection` for other pictures: the year stands in the sky, the landmark below it stays free. */
export const shore: Layout = {
  fonts: reflection.fonts,
  khmer: KOULEN,
  portrait: reflection.portrait,
  draw(c, a, d) {
    const { H, p, display, body, bleed: b } = a;
    // A welcome or names above push the layout down; in its own column it need not follow the photo
    const line = Math.max(b.y + b.h * 0.375, a.beside ? 430 : 0);
    shade(c, a, "top", 0.42, p.bg, 0.62);
    shade(c, a, "bottom", 0.56, p.bg, 0.98);
    const size = Math.min(500, (line - 186) / 0.87);
    shadow(c, 34, alpha(p.bg, 0.6), 0, 6, () => digits(c, yearOf(a), 500, line, { font: display, size, max: 1030, color: p.ink, baseline: "alphabetic" }));
    shadow(c, 18, alpha(p.bg, 0.6), 0, 2, () => {
      text(c, d.khmer, -6, 140, { font: KOULEN, size: 176, color: p.ink, max: 600 });
      text(c, d.name, 1000, 32, { font: body, size: 42, color: p.ink, align: "right", max: 370 });
      text(c, d.place, 1000, 82, { font: body, size: 34, color: p.accent, align: "right", max: 370 });
    });
    base(c, a, { size: H < 1150 ? 112 : 128, width: a.hasPortrait ? 730 : 1000, headline: { family: "Space Grotesk", weight: 700 } });
  },
};
/** Shares of the height: extra sky on top, then the photo. The sea runs into plain colour below it. */
const SKY = 0.1;
const SEA = 0.73;

/** The province in giant ceremonial Khmer, rising behind the temple tower at dusk. */
export const lettering: Layout = {
  fonts: { display: { family: "Bodoni Moda", weight: 700 }, body: { family: "Cormorant Garamond", weight: 700 } },
  khmer: MOUL,
  portrait: ({ H }) => ({ x: 878, y: H - 448, r: 114 }),
  backdrop(c, a, d) {
    const b = a.bleed;
    fillBox(c, b, "#2b0f3f");
    across(c, a, a.photo, b.y + b.h * DUSK, b.h * (1 - DUSK), d.focus[0]);
  },
  draw(c, a, d) {
    const { p, bleed: b, body, cut } = a;
    const y = Math.max(b.y + b.h * (DUSK + 0.125), 330);
    shadow(c, 60, alpha(p.accent2, 0.8), 0, 0, () => text(c, d.khmer, 500, y, { font: MOUL, size: 380, max: 1020, color: lin(c, 0, -260, 0, 60, [[0, "#fff3cf"], [0.6, p.accent], [1, p.accent2]]), align: "center" }));
    if (cut) across(c, a, cut, b.y + b.h * DUSK, b.h * (1 - DUSK), d.focus[0]);
    shade(c, a, "bottom", 0.62, p.bg, 1);
    text(c, `${d.place}, ${d.name}`, 0, 34, { font: body, size: 42, color: p.ink, max: 335 });
    digits(c, yearOf(a), 1000, 22, { font: a.display, size: 84, color: p.accent, align: "right" });
    base(c, a, { size: 142, width: a.hasPortrait ? 740 : 1000, headline: { family: "Cormorant Garamond", weight: 700, style: "italic" } });
  },
};
const DUSK = 0.19;

/** Dusk under the sleeping mountain: the year rises behind the ridge, a boat goes home between clay pot lanterns. */
export const dusk: Layout = {
  fonts: { display: { family: "Bricolage Grotesque", weight: 800 }, body: { family: "Space Grotesk", weight: 500 } },
  khmer: MOUL,
  portrait: ({ H }) => ({ x: 884, y: H - 292, r: 106 }),
  backdrop(c, a) {
    const { p, bleed: b } = a, { ridge } = river(a);
    fillBox(c, b, lin(c, 0, b.y, 0, ridge + 60, [[0, p.accent2], [0.45, mix(p.accent2, p.bg2, 0.7)], [0.8, p.bg2], [1, mix(p.accent, p.bg2, 0.25)]]));
    glow(c, 330, ridge + 20, 640, p.accent, 0.85);
    stars(c, { ...b, h: (ridge - b.y) * 0.45 }, 46, 12, p.ink);
  },
  draw(c, a, d) {
    const { H, p, display, body, cut, bleed: b } = a;
    const { top, h, ridge, name } = river(a);
    shadow(c, 26, alpha(p.accent2, 0.9), 0, 4, () => text(c, d.khmer, 500, name * 0.97 + 8, { font: MOUL, size: name, color: p.ink, align: "center", max: 960 }));
    // The foot of the digits goes down behind the ridge, never far enough to lose one
    const tall = ridge - name * 1.5 - 14;
    const size = Math.min(tall / 0.7, 470);
    shadow(c, 50, alpha(p.accent, 0.7), 0, 0, () => digits(c, yearOf(a), 500, ridge - size * 0.35, { font: display, size, max: 1010, color: lin(c, 0, -size * 0.36, 0, size * 0.36, [[0, "#ffffff"], [0.5, p.ink], [1, p.accent]]) }));
    if (cut) {
      const w = (h * cut.width) / cut.height;
      const x0 = 500 - w * BOAT;
      // Very wide screens see it mirrored past its edges; the second boat is far out of view
      for (const [edge, dir] of [[x0, -1], [x0 + w - 1, -1], [x0, 1]]) if (dir > 0 || (edge === x0 ? edge > b.x : edge < b.x + b.w)) group(c, () => {
        c.translate(edge, 0);
        c.scale(dir, 1);
        c.drawImage(cut, dir > 0 ? 0 : edge === x0 ? -1 : -w, top, w, h);
      });
      // Last light on the water, then the river runs into the ground colour
      group(c, () => { c.globalCompositeOperation = "screen"; glow(c, 330, top + h * 0.52, h * 0.42, p.bg2, 0.4); });
      const deep = top + h;
      if (deep < b.y + b.h) fillBox(c, { x: b.x, y: deep - 1, w: b.w, h: b.y + b.h - deep + 1 }, p.bg);
      fillBox(c, { x: b.x, y: top + h * 0.7, w: b.w, h: h * 0.3 + 1 }, lin(c, 0, top + h * 0.7, 0, deep, [[0, alpha(p.bg, 0)], [0.75, alpha(p.bg, 0.94)], [1, p.bg]]));
      const u = h / 850;
      for (const [x, y, s] of POTS) lantern(c, 500 + x * u, top + h * y, s * u, p.accent);
    }
    shade(c, a, "bottom", cut ? 0.36 : 0.6, p.bg, 0.96);
    const end = base(c, a, { size: 150, width: a.hasPortrait ? 740 : 1000, headline: { family: "Space Grotesk", weight: 700 } });
    if (H > 1150) text(c, `${d.place}, ${d.name}`, 0, end - 16, { font: body, size: 34, color: p.accent, max: a.hasPortrait ? 740 : 1000 });
  },
};
/** Where the middle of the boat is in the panorama, from the left. */
const BOAT = 0.48;
/** The panorama: its top and height, the line the year stands on, and the size of the name above it. */
function river({ H }: ThemeArgs) {
  const small = H < 1150;
  const name = small ? 124 : 164;
  // The boat has to stay clear of the words at the bottom
  const top = H * (small ? 0.12 : 0.2);
  const h = (H - (small ? 330 : 390) - top) / 0.76;
  return { top, h, ridge: top + h * (small ? 0.225 : 0.24), name };
}
/** Clay pots with a flame inside, drifting around the boat: left or right of it, height in the picture, size. */
const POTS: [number, number, number][] = [[-452, 0.62, 25], [404, 0.6, 22], [-476, 0.745, 33], [462, 0.75, 36], [-90, 0.55, 14], [250, 0.53, 13], [-640, 0.72, 30], [660, 0.66, 26], [-880, 0.64, 24], [900, 0.76, 32]];
function lantern(c: Ctx, x: number, y: number, s: number, light: string) {
  glow(c, x, y - s * 0.5, s * 4.6, light, 0.5);
  at(c, x, y, 0, () => {
    // Its light in the water
    for (let i = 0; i < 6; i++) fill(c, alpha(light, 0.5 - i * 0.075), () => c.ellipse((i % 2 ? 0.12 : -0.1) * s, s * (0.78 + i * 0.27), s * (0.8 - i * 0.1), s * 0.06, 0, 0, Math.PI * 2));
    // Flame, then the pot in front of its foot
    fill(c, lin(c, 0, -s * 1.7, 0, -s * 0.5, [[0, "#ffd37a"], [1, "#fffbe6"]]), () => { c.moveTo(0, -s * 1.75); c.bezierCurveTo(s * 0.42, -s * 1.15, s * 0.32, -s * 0.5, 0, -s * 0.5); c.bezierCurveTo(-s * 0.32, -s * 0.5, -s * 0.42, -s * 1.15, 0, -s * 1.75); });
    fill(c, lin(c, 0, -s * 0.6, 0, s * 0.7, [[0, "#f0a05c"], [0.4, "#b5562c"], [1, "#4c1c14"]]), () => { c.moveTo(-s * 0.72, -s * 0.62); c.bezierCurveTo(-s * 0.55, -s * 0.4, -s * 1.15, -s * 0.2, -s * 1.02, s * 0.15); c.bezierCurveTo(-s * 0.9, s * 0.6, -s * 0.4, s * 0.68, 0, s * 0.68); c.bezierCurveTo(s * 0.4, s * 0.68, s * 0.9, s * 0.6, s * 1.02, s * 0.15); c.bezierCurveTo(s * 1.15, -s * 0.2, s * 0.55, -s * 0.4, s * 0.72, -s * 0.62); c.closePath(); });
    fill(c, "#ffd9a0", () => c.ellipse(0, -s * 0.62, s * 0.72, s * 0.15, 0, 0, Math.PI * 2));
  });
}

/** The giant name of `lettering` for other pictures: it hangs in the sky and the landmark stands free below it. */
export const banner: Layout = {
  fonts: lettering.fonts,
  khmer: MOUL,
  portrait: lettering.portrait,
  draw(c, a, d) {
    const { H, p, body } = a, small = H < 1150;
    shade(c, a, "top", 0.44, p.bg, 0.66);
    shade(c, a, "bottom", 0.5, p.bg, 1);
    shadow(c, 34, alpha(p.bg, 0.7), 0, 6, () => text(c, d.khmer, 500, small ? 262 : 330, { font: MOUL, size: small ? 250 : 380, max: 1020, color: lin(c, 0, -260, 0, 60, [[0, "#ffffff"], [0.5, "#fff0c4"], [1, p.accent]]), align: "center" }));
    text(c, `${d.place}, ${d.name}`, 0, 34, { font: body, size: 42, color: p.ink, max: 335 });
    digits(c, yearOf(a), 1000, 22, { font: a.display, size: 84, color: p.accent, align: "right" });
    base(c, a, { size: small ? 124 : 142, width: a.hasPortrait ? 740 : 1000, headline: { family: "Cormorant Garamond", weight: 700, style: "italic" } });
  },
};

export const SIGNATURE = { giant, sunrise, nightglow, cinema, reflection, lettering, dusk, shore, banner };
