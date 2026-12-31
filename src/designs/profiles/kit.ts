import { type Box, type Ctx, type FontSpec, alpha, at, fill, fillBox, group, mix, shadow, stroke, text } from "@/lib/draw/core";
import { circle, poly } from "@/lib/draw/shapes";
import { KOULEN, MOUL, khmerIn } from "../themes/cambodia/landmark";

/* Khmer motifs shared by the status avatars. */

export { KOULEN, MOUL, khmerIn };
export const ALL: Box = { x: 0, y: 0, w: 1000, h: 1000 };
export const around = (x: number, y: number, r: number): Box => ({ x: x - r, y: y - r, w: r * 2, h: r * 2 });

/** The status in Khmer with the user's short quote under it, sized to stay inside the circle. */
export function sign(c: Ctx, word: string, caption: string, o: { font: FontSpec; body: FontSpec; color: string; sub: string; halo: string; y?: number; w?: number; h?: number }) {
  const y = o.y ?? 810;
  shadow(c, 26, alpha(o.halo, 0.95), 0, 3, () => {
    khmerIn(c, word, 500, y, o.w ?? 600, o.h ?? 124, o.font, o.color);
    // The circle narrows quickly down here
    const max = Math.min(420, 1.85 * Math.sqrt(470 ** 2 - (y - 380) ** 2));
    text(c, caption, 500, y + 120, { font: o.body, size: 50, color: o.sub, align: "center", max });
  });
}

/** Woven krama check: two sets of translucent stripes that darken where they cross. */
export function krama(c: Ctx, b: Box, color: string, light: string, s: number) {
  fillBox(c, b, light);
  const tint = alpha(color, 0.56);
  for (let x = b.x; x < b.x + b.w; x += s * 2) fillBox(c, { x, y: b.y, w: s, h: b.h }, tint);
  for (let y = b.y; y < b.y + b.h; y += s * 2) fillBox(c, { x: b.x, y, w: b.w, h: s }, tint);
  for (let x = b.x + s * 1.5; x < b.x + b.w; x += s * 2) fillBox(c, { x: x - 1.5, y: b.y, w: 3, h: b.h }, tint);
  for (let y = b.y + s * 1.5; y < b.y + b.h; y += s * 2) fillBox(c, { x: b.x, y: y - 1.5, w: b.w, h: 3 }, tint);
}

/** Sugar palm, the tree of every Cambodian horizon. (x, y) is the foot of the trunk. */
export function palm(c: Ctx, x: number, y: number, h: number, color: string, lean = 0) {
  at(c, x, y, lean, () => {
    const r = h * 0.21, top = -h + r;
    fill(c, color, () => {
      c.moveTo(-h * 0.027, 0);
      c.quadraticCurveTo(-h * 0.008, -h * 0.12, -h * 0.013, top);
      c.lineTo(h * 0.013, top);
      c.quadraticCurveTo(h * 0.008, -h * 0.12, h * 0.027, 0);
      c.closePath();
    });
    // Each leaf is a stalk ending in a spiky half-round fan; the old ones hang down
    const leaf = (deg: number, k: number) => at(c, 0, top, deg, () => {
      stroke(c, color, h * 0.009, () => { c.moveTo(0, 0); c.lineTo(0, -r * 0.7 * k); });
      fill(c, color, () => {
        const y = -r * 0.62 * k;
        c.moveTo(0, y + r * 0.06);
        for (let i = 0; i <= 16; i++) {
          const a = (-182 + (i / 16) * 184) * (Math.PI / 180), q = r * k * (i % 2 ? 0.3 : 0.58);
          c.lineTo(Math.cos(a) * q * 0.82, y + Math.sin(a) * q);
        }
        c.closePath();
      });
    });
    ([[0, 1.06], [-44, 1], [45, 1.02], [-88, 0.98], [90, 0.96], [-128, 0.84], [130, 0.86], [-162, 0.6], [164, 0.62]] as const).forEach(([deg, k]) => leaf(deg, k));
    fill(c, color, () => circle(c, 0, top, r * 0.5));
  });
}

/** Small wooden house on stilts, one lit window. Origin is the middle of the ground line, about 200 wide. */
export function stiltHouse(c: Ctx, x: number, y: number, k: number, wood: string, roof: string, light: string, letter: string, font: FontSpec) {
  at(c, x, y, 0, () => {
    for (const p of [-70, -24, 24, 70]) fillBox(c, { x: p - 4, y: -76, w: 8, h: 90 }, wood);
    stroke(c, wood, 5, () => { c.moveTo(-88, 12); c.lineTo(-54, -76); c.moveTo(-72, 14); c.lineTo(-38, -76); for (let i = 1; i < 5; i++) { c.moveTo(-88 + i * 7.4, 12 - i * 17); c.lineTo(-72 + i * 7.4, 12 - i * 17); } });
    fillBox(c, { x: -84, y: -82, w: 168, h: 9 }, wood);
    fillBox(c, { x: -76, y: -164, w: 152, h: 84 }, mix(wood, roof, 0.35));
    shadow(c, 40, light, 0, 0, () => fillBox(c, { x: -30, y: -152, w: 60, h: 60 }, light));
    text(c, letter, 0, -122, { font, size: 46, color: wood, align: "center", baseline: "mid", max: 46 });
    fill(c, roof, () => poly(c, [[-104, -156], [-58, -228], [-66, -240], [66, -240], [58, -228], [104, -156]]));
    stroke(c, alpha(light, 0.35), 3, () => { for (let i = 1; i < 4; i++) { c.moveTo(-62 - i * 10, -228 + i * 18); c.lineTo(62 + i * 10, -228 + i * 18); } });
  }, k);
}

/** Still water: dashes of light that widen towards the viewer. */
export function ripples(c: Ctx, x: number, y0: number, y1: number, w0: number, w1: number, color: string, a = 0.7) {
  const n = 13;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), y = y0 + (y1 - y0) * t ** 1.25, w = (w0 + (w1 - w0) * t) * (0.62 + 0.38 * Math.sin(i * 2.4));
    fill(c, alpha(color, a * (1 - t * 0.75)), () => c.ellipse(x + Math.sin(i * 1.9) * 12, y, w / 2, 3 + t * 5, 0, 0, 7));
  }
}
/** Clips everything drawn by `fn` to a path. */
export function inside(c: Ctx, path: () => void, fn: () => void) {
  group(c, () => { c.beginPath(); path(); c.clip(); fn(); });
}
