import { type Box, type Ctx, type FontSpec, type Pt, alpha, at, fill, fillBox, group, lin, mix, rng, shadow, stroke, text } from "@/lib/draw/core";
import { circle, glow, poly, rr } from "@/lib/draw/shapes";
import { CREDITS } from "../themes/cambodia/credits";
import { PROVINCES, type Province } from "../themes/cambodia";
import { KOULEN, MOUL, byline, cover, dusk, khmerIn, pale, panorama, stand } from "../themes/cambodia/landmark";
import type { FrameArgs, FrameDef, FrameWindow } from "../types";

interface Build {
  fonts: FrameDef["fonts"];
  khmer: FontSpec;
  about(d: Province): string;
  tags: string[];
  window(H: number): FrameWindow;
  back(c: Ctx, a: FrameArgs, d: Province): void;
  front(c: Ctx, a: FrameArgs, d: Province): void;
}
const whole = (H: number) => ({ x: 0, y: 0, w: 1000, h: H });
const lift = (c: Ctx, a: FrameArgs, fn: () => void) => shadow(c, 22, alpha(dusk(a.p), 0.95), 0, 3, fn);
/** Darkens the bottom edge so the name reads over any ground. */
const ground = (c: Ctx, { H, p }: FrameArgs, h: number) => fillBox(c, { x: 0, y: H - h, w: 1000, h }, lin(c, 0, H - h, 0, H, [[0, alpha(dusk(p), 0)], [0.55, alpha(dusk(p), 0.7)], [1, alpha(dusk(p), 0.95)]]));
/** Khmer name on the left, Latin name and landmark on the right, along the bottom. */
function names(c: Ctx, a: FrameArgs, d: Province, khmer: FontSpec, size: number) {
  lift(c, a, () => {
    khmerIn(c, d.khmer, 48, a.H - 78, 430, size, khmer, a.p.accent, "left");
    text(c, d.name, 952, a.H - 82, { font: a.display, size: 44, color: a.p.ink, align: "right", max: 370 });
    text(c, d.place, 952, a.H - 44, { font: a.body, size: 25, color: a.p.ink, align: "right", max: 370 });
  });
}

/** Height kept for the landmark under the window: more on tall shapes, where there is room to spare. */
const foot = (H: number) => Math.min(372, Math.max(276, 276 + (H - 1000) * 0.4));

/** Cusped arch, wide at the shoulder so nothing inside gets clipped. */
const archPath = (c: Ctx, H: number, g = 0) => {
  const l = 96 - g, r = 904 + g, b = H - foot(H) + 68 + g, s = 236;
  c.moveTo(l, b);
  c.lineTo(l, s);
  c.bezierCurveTo(l, 150 - g, 150 - g, 116 - g, 236, 110 - g);
  c.bezierCurveTo(360, 104 - g, 452, 92 - g, 500, 32 - g * 1.4);
  c.bezierCurveTo(548, 92 - g, 640, 104 - g, 764, 110 - g);
  c.bezierCurveTo(850 + g, 116 - g, r, 150 - g, r, s);
  c.lineTo(r, b);
  c.closePath();
};
/** A temple doorway with the landmark at its foot. */
const gate: Build = {
  fonts: { display: { family: "Bodoni Moda", weight: 700 }, body: { family: "Jost", weight: 500 } },
  khmer: MOUL, tags: ["arch", "gold"],
  about: (d) => `A gilded temple arch. ${d.place} stands at its foot.`,
  window: (H) => ({ path: (c) => archPath(c, H), bleed: { x: 96, y: 32, w: 808, h: H - foot(H) + 36 }, safe: { x: 176, y: 132, w: 648, h: H - 132 - foot(H) } }),
  back(c, { H, p }) {
    fillBox(c, whole(H), lin(c, 0, 0, 0, H, [[0, mix(p.bg, p.bg2, 0.25)], [0.7, p.bg2], [1, p.accent]]));
    // Fish-scale carving
    for (let y = 0, i = 0; y < H; y += 32, i++) for (let x = (i % 2) * 32; x <= 1000; x += 64) stroke(c, alpha(p.accent, 0.2), 2, () => { c.arc(x, y, 32, 0, Math.PI); c.moveTo(x + 15, y); c.arc(x, y, 15, 0, Math.PI); });
  },
  front(c, a, d) {
    const { H, p, art } = a;
    stroke(c, alpha(dusk(p), 0.5), 26, () => archPath(c, H, 6));
    stroke(c, p.accent, 9, () => archPath(c, H, 8));
    stroke(c, p.ink, 2.5, () => archPath(c, H, 22));
    stroke(c, p.accent, 4, () => archPath(c, H, 34));
    fill(c, p.accent, () => { for (const [x, y, r] of [[62, 62, 13], [938, 62, 13], [104, 62, 6], [896, 62, 6], [62, 104, 6], [938, 104, 6]]) circle(c, x, y, r); });
    shadow(c, 26, alpha(dusk(p), 0.7), 0, -4, () => panorama(c, art.front, d, H - foot(H) + 4));
    ground(c, a, 176);
    names(c, a, d, MOUL, 84);
    byline(c, d, p, 952, H - 14);
  },
};

const PANE = { x: 40, y: 40, w: 690 };
/** The landmark towers over the right-hand side, half hidden by the window. */
const tower: Build = {
  fonts: { display: { family: "Space Grotesk", weight: 700 }, body: { family: "Space Grotesk", weight: 500 } },
  khmer: KOULEN, tags: ["tall", "modern", "sun"],
  about: (d) => `${d.place} looks out from behind the window, full height, against a rising sun.`,
  window: (H) => {
    const b = { ...PANE, h: H - 80 };
    return { path: (c) => rr(c, b.x, b.y, b.w, b.h, 30), bleed: b, safe: { x: b.x + 34, y: b.y + 40, w: b.w - 68, h: b.h - 80 } };
  },
  back(c, { H, p, art }, d) {
    fillBox(c, whole(H), lin(c, 0, 0, 0, H, [[0, p.bg], [0.45, p.bg2], [1, p.accent]]));
    glow(c, 800, H * 0.46, 560, p.accent, 0.65);
    fill(c, lin(c, 0, H * 0.46 - 300, 0, H * 0.46 + 300, [[0, mix(p.accent, "#ffffff", 0.5)], [1, p.accent]]), () => circle(c, 800, H * 0.46, 300));
    const [x, h] = ({ "banteay-meanchey": [866, H - 270], kandal: [866, H - 240], kampot: [668, Math.min(775, H * 0.62)] } as Record<string, [number, number]>)[d.id] ?? [850, H * 0.7];
    shadow(c, 30, alpha(dusk(p), 0.55), 0, 0, () => stand(c, art.front, d, x, H, 9999, h));
  },
  front(c, a, d) {
    const { H, p } = a;
    shadow(c, 30, alpha(dusk(p), 0.6), 0, 0, () => stroke(c, p.ink, 8, () => rr(c, PANE.x, PANE.y, PANE.w, H - 80, 30)));
    lift(c, a, () => {
      khmerIn(c, d.khmer, 865, 98, 226, 104, KOULEN, p.ink);
      text(c, d.name, 974, 198, { font: a.display, size: 34, color: p.ink, align: "right", max: 218 });
    });
    byline(c, d, p, 988, H - 13);
  },
};

const oval = (H: number): Box => ({ x: 60, y: 60, w: 880, h: H - foot(H) + 8 });
const seaBox = (H: number): Box => ({ x: 0, y: H - foot(H) - 285, w: 1000, h: 700 });
/** Poster frame: a broad window with the landmark spread along the whole bottom edge. */
const skyline: Build = {
  fonts: { display: { family: "Anton" }, body: { family: "Space Grotesk", weight: 500 } },
  khmer: KOULEN, tags: ["bold", "poster"],
  about: (d) => `A bold open window. ${d.place} breaks out across the bottom edge.`,
  window: (H) => {
    const b = oval(H);
    return { path: (c) => rr(c, b.x, b.y, b.w, b.h, 280), bleed: b, safe: { x: 176, y: 128, w: 648, h: H - 134 - foot(H) } };
  },
  back(c, { H, p, art }, d) {
    fillBox(c, whole(H), lin(c, 0, 0, 0, H, [[0, p.bg2], [1, p.bg]]));
    // The boat sits in its own sea, so its photo stays behind it
    if (d.id === "kep") { fillBox(c, whole(H), p.accent2); cover(c, art.photo, seaBox(H), [0.7, 1]); }
    // Light spreading from the window
    for (let i = 6; i > 0; i--) stroke(c, alpha(p.accent, 0.1 + (6 - i) * 0.05), 3, () => rr(c, 60 - i * 24, 60 - i * 24, 880 + i * 48, oval(H).h + i * 48, 280 + i * 24));
  },
  front(c, a, d) {
    const { H, p, art } = a;
    stroke(c, p.ink, 12, () => rr(c, 60, 60, 880, oval(H).h, 280));
    if (d.id === "kep") group(c, () => { c.beginPath(); c.rect(0, H - foot(H) + 9, 1000, 400); c.clip(); cover(c, art.front, seaBox(H), [0.7, 1]); });
    else shadow(c, 26, alpha(dusk(p), 0.7), 0, 0, () => (d.id === "pursat" ? stand(c, art.front, d, 500, H + 100, 1400, foot(H) + 96) : panorama(c, art.front, d, H - foot(H) + 4)));
    ground(c, a, 176);
    names(c, a, d, KOULEN, 96);
    byline(c, d, p, 952, H - 14);
  },
};

/** The photo itself is the frame, seen around a crisp paper mount. */
const mount: Build = {
  fonts: { display: { family: "Fraunces", weight: 700 }, body: { family: "Quicksand", weight: 700 } },
  khmer: MOUL, tags: ["photo", "clean", "scenery"],
  about: (d) => `${d.place} all the way around a clean paper mount.`,
  window: (H) => {
    const b = { x: 132, y: 118, w: 736, h: H - 340 };
    return { path: (c) => rr(c, b.x, b.y, b.w, b.h, [190, 190, 20, 20]), bleed: b, safe: { x: 178, y: 162, w: 644, h: H - 416 } };
  },
  back(c, { H, p, art }, d) {
    fillBox(c, whole(H), p.bg2);
    cover(c, art.photo, whole(H), d.focus);
    shadow(c, 60, alpha(dusk(p), 0.75), 0, 14, () => fill(c, p.ink, () => rr(c, 104, 90, 792, H - 154, [218, 218, 20, 20])));
  },
  front(c, a, d) {
    const { H, p } = a;
    stroke(c, alpha(p.bg, 0.55), 2.5, () => rr(c, 122, 108, 756, H - 320, [200, 200, 26, 26]));
    text(c, d.khmer, 500, H - 142, { font: MOUL, size: 54, color: p.bg, align: "center", max: 700 });
    text(c, `${d.name}, ${d.place}`, 500, H - 90, { font: a.body, size: 28, color: mix(p.bg, p.ink, 0.12), align: "center", max: 700 });
    byline(c, d, p, 984, H - 16);
  },
};

/** Ragged hole torn through a print. */
function rip(H: number, seed: number, grow: number): Pt[] {
  const r = rng(seed);
  const l = 104 - grow, t = 96 - grow, w = 792 + grow * 2, h = H - 262 + grow * 2;
  const pts: Pt[] = [];
  const j = () => r.range(-11, 11);
  const nx = 34, ny = Math.round(h / 24);
  for (let i = 0; i < nx; i++) pts.push([l + (w * i) / nx, t + j() + Math.sin(i / 4) * 8]);
  for (let i = 0; i < ny; i++) pts.push([l + w + j() + Math.sin(i / 5) * 8, t + (h * i) / ny]);
  for (let i = 0; i < nx; i++) pts.push([l + w - (w * i) / nx, t + h + j() + Math.sin(i / 3) * 8]);
  for (let i = 0; i < ny; i++) pts.push([l + j() + Math.sin(i / 6) * 8, t + h - (h * i) / ny]);
  return pts;
}
/** A travel print torn open, with a label taped across the corner. */
const torn: Build = {
  fonts: { display: { family: "Space Mono", weight: 700 }, body: { family: "Space Mono", weight: 400 } },
  khmer: KOULEN, tags: ["torn paper", "scrapbook", "nature"],
  about: (d) => `A print of ${d.place} torn open, with the name on a strip of tape.`,
  window: (H) => ({ path: (c) => poly(c, rip(H, 9, 0)), bleed: { x: 80, y: 72, w: 840, h: H - 214 }, safe: { x: 156, y: 148, w: 688, h: H - 366 } }),
  back(c, { H, p, art }, d) {
    fillBox(c, whole(H), p.bg2);
    cover(c, art.photo, whole(H), d.focus);
    shadow(c, 26, alpha(dusk(p), 0.8), 0, 8, () => fill(c, "#fbf7ee", () => poly(c, rip(H, 31, 21))));
    fill(c, "#e6dfd0", () => poly(c, rip(H, 9, 5)));
  },
  front(c, a, d) {
    const { H, p } = a;
    // Inner shadow, so the print sits above what is inside
    group(c, () => { c.beginPath(); poly(c, rip(H, 9, 0)); c.clip(); shadow(c, 26, alpha(dusk(p), 0.75), 0, 10, () => stroke(c, "#fbf7ee", 5, () => poly(c, rip(H, 9, 3)))); });
    at(c, 330, H - 118, -3.2, () => {
      shadow(c, 18, alpha(dusk(p), 0.6), 0, 6, () => fill(c, p.accent, () => {
        c.moveTo(-292, -64);
        c.lineTo(292, -64);
        for (let i = 0; i <= 8; i++) c.lineTo(i % 2 ? 280 : 292, -64 + i * 16);
        c.lineTo(-292, 64);
        for (let i = 8; i >= 0; i--) c.lineTo(i % 2 ? -280 : -292, -64 + i * 16);
      }));
      khmerIn(c, d.khmer, -258, 0, 250, 94, KOULEN, p.bg, "left");
      text(c, d.name, 258, -4, { font: a.display, size: 34, color: p.bg, align: "right", max: 246 });
      text(c, d.place, 258, 34, { font: a.body, size: 24, color: p.bg, align: "right", max: 246 });
    });
    byline(c, d, p, 984, H - 18);
  },
};

const wave = (c: Ctx, y: number, amp: number, phase: number) => { for (let x = 0; x <= 1000; x += 20) c.lineTo(x, y + Math.sin(x / 80 + phase) * amp); };
const TIDE = 176;
/** Edge to edge between two banks of water. */
const river: Build = {
  fonts: { display: { family: "Italiana" }, body: { family: "Jost", weight: 500 } },
  khmer: MOUL, tags: ["water", "waves", "panorama"],
  about: (d) => `${d.place} above and below, with waves lapping at an edge-to-edge window.`,
  window: (H) => ({
    path: (c) => { c.moveTo(0, TIDE); wave(c, TIDE, 15, 0); c.lineTo(1000, H - TIDE); for (let x = 1000; x >= 0; x -= 20) c.lineTo(x, H - TIDE + Math.sin(x / 80 + 2) * 15); c.closePath(); },
    bleed: { x: 0, y: TIDE - 16, w: 1000, h: H - TIDE * 2 + 32 },
    safe: { x: 66, y: TIDE + 34, w: 868, h: H - TIDE * 2 - 64 },
  }),
  back(c, { H, p, art }, d) {
    fillBox(c, whole(H), p.bg2);
    cover(c, art.photo, { x: 0, y: 0, w: 1000, h: 560 }, [d.focus[0], 0.36]);
    group(c, () => { c.beginPath(); c.rect(0, H - 330, 1000, 330); c.clip(); cover(c, art.photo, { x: 0, y: H - 620, w: 1000, h: 620 }, [d.focus[0], 1]); });
    fillBox(c, { x: 0, y: 0, w: 1000, h: 230 }, lin(c, 0, 0, 0, 230, [[0, alpha(dusk(p), 0.62)], [1, alpha(dusk(p), 0.2)]]));
    fillBox(c, { x: 0, y: H - 230, w: 1000, h: 230 }, alpha(dusk(p), 0.45));
  },
  front(c, a, d) {
    const { H, p } = a;
    const light = pale(p);
    ([[0, light, 7], [14, p.accent, 5], [27, alpha(light, 0.55), 3]] as const).forEach(([o, col, w]) => {
      stroke(c, col, w, () => wave(c, TIDE - o, 15, o / 30));
      stroke(c, col, w, () => wave(c, H - TIDE + o, 15, 2 - o / 30));
    });
    lift(c, a, () => {
      khmerIn(c, d.khmer, 500, 78, 880, 92, MOUL, light);
      text(c, d.name, 500, H - 72, { font: a.display, size: 66, color: light, align: "center", max: 860 });
      text(c, d.place, 500, H - 34, { font: a.body, size: 27, color: light, align: "center", max: 700 });
    });
    byline(c, d, p, 988, H - 9);
  },
};

const BUILDS = { gate, tower, skyline, mount, torn, river };
export const FRAME_OF: Record<string, keyof typeof BUILDS> = {
  "phnom-penh": "gate", "siem-reap": "skyline", battambang: "gate", "preah-sihanouk": "mount", kampot: "tower",
  kep: "skyline", "koh-kong": "river", takeo: "gate", kandal: "tower", "kampong-speu": "torn",
  "kampong-chhnang": "river", "kampong-thom": "mount", pursat: "skyline", "kampong-cham": "gate", "tboung-khmum": "river",
  "prey-veng": "mount", "svay-rieng": "river", kratie: "torn", "stung-treng": "mount", ratanakiri: "torn",
  mondulkiri: "mount", "preah-vihear": "gate", "oddar-meanchey": "river", "banteay-meanchey": "tower", pailin: "skyline",
};

/** One frame per province, built from the same landmark photos as the themes. */
export const CAMBODIA_FRAMES: FrameDef[] = PROVINCES.map((d) => {
  const b = BUILDS[FRAME_OF[d.id]];
  const [bg, bg2, ink, accent, accent2] = d.palette;
  return {
    id: `frame-cambodia-${d.id}`, collection: "cambodia", category: "family",
    name: d.name, place: d.place, description: b.about(d), credit: CREDITS[d.id],
    tags: ["cambodia", "province", d.khmer, ...b.tags, ...d.tags.split(" ")],
    palette: { bg, bg2, ink, accent, accent2 }, fonts: b.fonts,
    extraFont: { spec: b.khmer, sample: d.khmer },
    scene: { src: `/scenes/cambodia/${d.id}.webp`, focus: d.focus, front: d.cut && `/scenes/cambodia/${d.id}-front.webp` },
    window: b.window,
    back: (c, a) => b.back(c, a, d),
    front: (c, a) => b.front(c, a, d),
  };
});
