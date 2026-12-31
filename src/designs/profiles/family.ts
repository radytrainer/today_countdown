import { alpha, at, fill, fillBox, lin, mix, shadow, stroke, text } from "@/lib/draw/core";
import { circle, glow, poly, rr } from "@/lib/draw/shapes";
import type { ProfileDef } from "../types";
import { ALL, KOULEN, inside, khmerIn, palm } from "./kit";

const WORD = "គ្រួសារ";
/** The house on stilts at dinner time, everyone at the window. */
export const familyProfile: ProfileDef = {
  id: "profile-family",
  photoStyle: { zoom: [1.6, 500, 450] },
  category: "family",
  name: "House on Stilts",
  description: "A wooden Khmer house at dinner time with everyone at the window. Put your family photo inside.",
  tags: ["khmer", "stilt house", "home", "warm", "village"],
  palette: { bg: "#1f6f78", bg2: "#ffb35c", ink: "#3a1a12", accent: "#c9402b", accent2: "#fff3d9" },
  fonts: { display: { family: "Fraunces", weight: 900 }, body: { family: "Fraunces", weight: 700 } },
  extraFont: { spec: KOULEN, sample: WORD },
  draw(c, { p, body, text: t, photo }) {
    fillBox(c, ALL, lin(c, 0, 0, 0, 760, [[0, p.bg], [0.55, mix(p.bg, p.bg2, 0.6)], [1, p.bg2]]));
    glow(c, 500, 420, 560, "#fff0b8", 0.6);
    const shade = mix(p.bg, p.ink, 0.55);
    palm(c, 96, 760, 560, shade, -3);
    palm(c, 916, 760, 500, shade, 4);
    fill(c, "#4f7d3a", () => { c.moveTo(0, 740); c.quadraticCurveTo(500, 700, 1000, 740); c.lineTo(1000, 1000); c.lineTo(0, 1000); });
    const wood = "#8a4b2a", dark = "#4c2414";
    // Under the house: posts, water jars, a hammock
    fillBox(c, { x: 206, y: 590, w: 588, h: 140 }, alpha(p.ink, 0.42));
    for (const x of [222, 354, 486, 618, 750]) { fillBox(c, { x, y: 580, w: 26, h: 164 }, dark); fillBox(c, { x: x - 6, y: 736, w: 38, h: 14 }, "#a9a093"); }
    stroke(c, p.accent2, 9, () => { c.moveTo(380, 616); c.quadraticCurveTo(436, 724, 490, 616); });
    fill(c, p.accent, () => { c.moveTo(384, 630); c.quadraticCurveTo(436, 742, 488, 630); c.quadraticCurveTo(436, 690, 384, 630); });
    for (const x of [548, 596]) { fill(c, "#b5643a", () => c.ellipse(x, 712, 25, 31, 0, 0, 7)); fillBox(c, { x: x - 14, y: 676, w: 28, h: 10 }, "#7d3d20"); }
    // Wall of planks
    fillBox(c, { x: 196, y: 330, w: 608, h: 262 }, lin(c, 0, 330, 0, 592, [[0, dark], [0.25, wood], [1, mix(wood, "#ffffff", 0.12)]]));
    stroke(c, alpha(dark, 0.6), 4, () => { for (let x = 226; x < 800; x += 30) { c.moveTo(x, 330); c.lineTo(x, 592); } });
    fillBox(c, { x: 180, y: 580, w: 640, h: 22 }, dark);
    // Big open window
    const win = { x: 270, y: 330, w: 460, h: 240 };
    shadow(c, 70, "#ffd36b", 0, 0, () => fill(c, "#ffdc84", () => rr(c, win.x, win.y, win.w, win.h, 14)));
    if (!photo(() => rr(c, win.x, win.y, win.w, win.h, 14), { ...win, y: 300, h: win.y + win.h - 300 }, { view: { ...win, y: 354, h: 216 } })) inside(c, () => rr(c, win.x, win.y, win.w, win.h, 14), () => {
      fillBox(c, win, lin(c, 0, win.y, 0, win.y + win.h, [[0, "#ffe9a8"], [1, "#ffb74f"]]));
      // Grandmother, father, mother, two kids
      const skin = "#d99a6a", hair = "#24120d";
      ([[330, 470, 38, "#dcd3c8", "#7f9c5b"], [430, 436, 45, hair, p.bg], [562, 446, 42, hair, p.accent], [664, 492, 32, hair, "#f0a92e"], [494, 516, 29, hair, "#e8628a"]] as const).forEach(([x, y, r, h, shirt], i) => {
        fill(c, shirt, () => rr(c, x - r * 1.35, y + r * 0.78, r * 2.7, 220, r * 0.9));
        fill(c, h, () => { circle(c, x, y - r * 0.16, r * 1.1); if (i === 2) rr(c, x - r * 1.1, y - r * 0.2, r * 2.2, r * 1.5, r * 0.5); if (!i) circle(c, x, y - r * 1.2, r * 0.42); });
        fill(c, skin, () => c.ellipse(x, y + r * 0.14, r * 0.84, r * 0.88, 0, 0, 7));
        fill(c, hair, () => { circle(c, x - r * 0.32, y + r * 0.06, r * 0.1); circle(c, x + r * 0.32, y + r * 0.06, r * 0.1); });
        c.lineCap = "round";
        stroke(c, hair, r * 0.1, () => c.arc(x, y + r * 0.28, r * 0.32, 0.35, 2.8));
      });
    });
    stroke(c, dark, 16, () => rr(c, win.x, win.y, win.w, win.h, 14));
    for (const s of [-1, 1]) at(c, 500 + s * 282, 444, 0, () => { fill(c, p.bg, () => poly(c, [[-s * 44, -126], [s * 40, -108], [s * 40, 132], [-s * 44, 140]])); stroke(c, mix(p.bg, "#ffffff", 0.4), 5, () => { for (let y = -90; y < 126; y += 24) { c.moveTo(-34, y); c.lineTo(34, y); } }); });
    // Tiled roof with curled gable ends
    const roof = () => { c.moveTo(108, 352); c.quadraticCurveTo(236, 306, 300, 132); c.quadraticCurveTo(290, 100, 268, 84); c.quadraticCurveTo(316, 88, 334, 116); c.lineTo(666, 116); c.quadraticCurveTo(684, 88, 732, 84); c.quadraticCurveTo(710, 100, 700, 132); c.quadraticCurveTo(764, 306, 892, 352); c.closePath(); };
    shadow(c, 30, alpha(p.ink, 0.6), 0, 14, () => fill(c, p.accent, roof));
    inside(c, roof, () => { for (let y = 116, j = 0; y < 370; y += 26, j++) for (let x = 90 + (j % 2) * 20; x < 920; x += 40) { fill(c, mix(p.accent, j % 2 ? "#000000" : p.bg2, 0.14), () => c.arc(x, y, 20, 0, Math.PI)); stroke(c, alpha(p.ink, 0.35), 3, () => c.arc(x, y, 20, 0, Math.PI)); } });
    stroke(c, p.bg2, 9, roof);
    // Sign board at the gate
    shadow(c, 22, alpha(p.ink, 0.6), 0, 8, () => fill(c, p.accent2, () => rr(c, 212, 756, 576, 178, 26)));
    stroke(c, p.accent, 7, () => rr(c, 226, 770, 548, 150, 18));
    khmerIn(c, WORD, 500, 822, 460, 92, KOULEN, p.accent);
    text(c, t.caption, 500, 906, { font: body, size: 44, color: p.ink, align: "center", max: 400 });
  },
};
