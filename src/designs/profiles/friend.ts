import { alpha, at, fill, fillBox, lin, mix, shadow, stroke, text } from "@/lib/draw/core";
import { circle, rr, star } from "@/lib/draw/shapes";
import type { ProfileDef } from "../types";
import { ALL, KOULEN, inside, khmerIn } from "./kit";

const WORD = "មិត្តភក្តិ";
/** Everyone squeezed into one tuk-tuk, no plan at all. */
export const friendProfile: ProfileDef = {
  id: "profile-friend",
  photoStyle: { zoom: [1.38, 500, 410] },
  category: "friend",
  name: "Tuk-tuk Crew",
  description: "The whole crew squeezed into one tuk-tuk. Your photo goes behind the windscreen.",
  tags: ["khmer", "tuk-tuk", "loud", "fun", "street"],
  palette: { bg: "#ffd21f", bg2: "#ff5a3c", ink: "#1a1240", accent: "#0fa88f", accent2: "#fffaf0" },
  fonts: { display: { family: "Bungee" }, body: { family: "Bungee" } },
  extraFont: { spec: KOULEN, sample: WORD },
  draw(c, { p, body, text: t, photo }) {
    fillBox(c, ALL, p.bg);
    for (let i = 0; i < 18; i++) at(c, 500, 480, i * 20, () => fill(c, p.bg2, () => { c.moveTo(0, 0); c.lineTo(-62, -900); c.lineTo(62, -900); c.closePath(); }));
    // Road
    fill(c, mix(p.ink, "#ffffff", 0.14), () => c.rect(0, 860, 1000, 140));
    fillBox(c, { x: 0, y: 852, w: 1000, h: 12 }, p.accent2);
    c.lineJoin = "round";
    const line = (w = 12) => (path: () => void) => stroke(c, p.ink, w, path);
    const edge = line();
    // Wheels
    for (const x of [222, 778]) { fill(c, p.ink, () => rr(c, x - 44, 730, 88, 170, 30)); fill(c, "#6d6789", () => rr(c, x - 18, 752, 36, 126, 14)); }
    // Cabin and roof
    const cabin = () => { c.moveTo(212, 250); c.lineTo(788, 250); c.quadraticCurveTo(812, 480, 850, 600); c.lineTo(850, 760); c.quadraticCurveTo(850, 812, 800, 812); c.lineTo(200, 812); c.quadraticCurveTo(150, 812, 150, 760); c.lineTo(150, 600); c.quadraticCurveTo(188, 480, 212, 250); c.closePath(); };
    shadow(c, 0, alpha(p.ink, 0.9), 14, 16, () => fill(c, p.accent, cabin));
    fill(c, lin(c, 0, 250, 0, 812, [[0, mix(p.accent, "#ffffff", 0.25)], [1, mix(p.accent, "#000000", 0.15)]]), cabin);
    edge(cabin);
    const glass = () => { c.moveTo(262, 268); c.lineTo(738, 268); c.quadraticCurveTo(756, 420, 786, 566); c.lineTo(214, 566); c.quadraticCurveTo(244, 420, 262, 268); c.closePath(); };
    fill(c, "#bdeef5", glass);
    if (!photo(glass, { x: 214, y: 222, w: 572, h: 398 }, { view: { x: 226, y: 288, w: 548, h: 278 } })) inside(c, glass, () => {
      fillBox(c, { x: 200, y: 260, w: 600, h: 310 }, lin(c, 0, 268, 0, 566, [[0, "#6d3fa8"], [1, "#ff8fa3"]]));
      const hair = "#1f1017";
      ([[330, 452, 72, "#e3a877", p.bg, 0], [500, 420, 78, "#c98755", p.bg2, 1], [668, 456, 72, "#edb98a", "#ffffff", 2]] as const).forEach(([x, y, r, skin, shirt, i]) => {
        fill(c, shirt, () => rr(c, x - r * 1.25, y + r * 0.8, r * 2.5, 200, 44));
        fill(c, hair, () => { circle(c, x, y - r * 0.2, r * 1.08); if (i === 0) rr(c, x - r * 1.08, y - r * 0.2, r * 2.16, r * 1.5, 24); if (i === 2) { circle(c, x - r * 0.8, y - r * 0.95, r * 0.4); circle(c, x + r * 0.8, y - r * 0.95, r * 0.4); } });
        fill(c, skin, () => c.ellipse(x, y + r * 0.12, r * 0.86, r * 0.88, 0, 0, 7));
        if (i === 1) { fill(c, p.ink, () => { rr(c, x - 60, y - 16, 52, 36, 13); rr(c, x + 8, y - 16, 52, 36, 13); c.rect(x - 14, y - 8, 28, 8); }); }
        else for (const s of [-1, 1]) stroke(c, hair, 9, () => c.arc(x + s * r * 0.36, y + 6, 14, Math.PI * 1.1, Math.PI * 1.9));
        fill(c, "#ffffff", () => { c.arc(x, y + r * 0.38, r * 0.38, 0, Math.PI); c.closePath(); });
        stroke(c, hair, 5, () => { c.arc(x, y + r * 0.38, r * 0.38, 0, Math.PI); c.closePath(); });
      });
      at(c, 586, 470, 14, () => { fill(c, "#e3a877", () => { rr(c, -34, 0, 52, 70, 18); rr(c, -32, -62, 19, 76, 9); rr(c, 0, -62, 19, 76, 9); }); });
    });
    inside(c, glass, () => fill(c, "rgba(255,255,255,.22)", () => { c.moveTo(300, 260); c.lineTo(380, 260); c.lineTo(296, 580); c.lineTo(216, 580); c.closePath(); }));
    edge(glass);
    // Name board, with bunting under the roof edge
    for (let i = 0; i < 12; i++) fill(c, [p.bg, p.bg2, p.accent2][i % 3], () => { c.moveTo(226 + i * 46, 246); c.lineTo(270 + i * 46, 246); c.lineTo(248 + i * 46, 296); c.closePath(); });
    const board = () => rr(c, 176, 92, 648, 162, 44);
    fill(c, p.ink, board);
    stroke(c, p.accent2, 9, () => rr(c, 192, 108, 616, 130, 32));
    khmerIn(c, WORD, 500, 173, 540, 100, KOULEN, p.bg);
    // Nose, lights and number plate
    fill(c, p.bg, () => { c.moveTo(166, 622); c.lineTo(834, 622); c.lineTo(846, 664); c.lineTo(154, 664); c.closePath(); });
    for (const x of [262, 738]) { fill(c, p.ink, () => circle(c, x, 714, 62)); fill(c, "#fff6c2", () => circle(c, x, 714, 46)); fill(c, "#ffffff", () => circle(c, x - 14, 700, 15)); }
    fill(c, p.bg, () => star(c, 500, 643, 46));
    line(7)(() => star(c, 500, 643, 46));
    fill(c, p.accent2, () => rr(c, 340, 704, 320, 92, 16));
    line(9)(() => rr(c, 340, 704, 320, 92, 16));
    text(c, t.caption, 500, 750, { font: body, size: 54, color: p.ink, align: "center", baseline: "mid", max: 280 });
    fill(c, p.ink, () => rr(c, 446, 800, 108, 134, 40));
    fill(c, "#6d6789", () => rr(c, 480, 818, 40, 100, 18));
    edge(() => { c.moveTo(150, 430); c.lineTo(196, 440); c.moveTo(850, 430); c.lineTo(804, 440); });
    for (const x of [122, 878]) { fill(c, p.accent2, () => rr(c, x - 32, 372, 64, 92, 24)); line(9)(() => rr(c, x - 32, 372, 64, 92, 24)); }
  },
};
