import { type Ctx, type Pt, alpha, at, fill, fillBox, group, lin, mix, rad, radial, rng, shadow, stroke, text } from "@/lib/draw/core";
import { circle, glow, poly, rr } from "@/lib/draw/shapes";
import type { Palette, ProfileArgs, ProfileDef } from "../types";
import { ALL, KOULEN, around, inside, khmerIn, krama } from "./kit";

/* Avatars for people who work or study in technology. Each has a screen, badge or ring that takes the user's photos. */

const MONO = { family: "Space Mono", weight: 700 };
const GROTESK = { family: "Space Grotesk", weight: 700 };
const BITS = "០១";

interface Tech {
  id: string;
  /** How far to zoom in on the photo, and on which point. */
  zoom: [number, number, number];
  name: string;
  /** Printed under the Khmer word until the user types a name or quote. */
  label: string;
  khmer: string;
  about: string;
  tags: string[];
  palette: [string, string, string, string, string];
  /** Paints everything above the words, roughly y 60 to 710. */
  draw(c: Ctx, a: ProfileArgs): void;
}

const night = (c: Ctx, p: Palette, y = 400) => fillBox(c, ALL, radial(c, 500, y, 40, 720, [[0, mix(p.bg, p.accent2, 0.3)], [0.55, p.bg], [1, p.bg2]]));
/** Neon line: a wide soft pass under a thin bright one. */
function neon(c: Ctx, color: string, w: number, path: () => void) {
  shadow(c, w * 4, color, 0, 0, () => stroke(c, color, w, path));
  stroke(c, alpha("#ffffff", 0.75), w * 0.32, path);
}
/** Perspective grid running to the horizon. */
function floor(c: Ctx, y: number, color: string) {
  group(c, () => {
    c.beginPath(); c.rect(0, y, 1000, 1000 - y); c.clip();
    stroke(c, alpha(color, 0.45), 2.5, () => {
      for (let i = -14; i <= 14; i++) { c.moveTo(500 + i * 26, y); c.lineTo(500 + i * 190, 1000); }
      for (let i = 0; i < 9; i++) { const v = y + (1000 - y) * (i / 9) ** 1.9; c.moveTo(0, v); c.lineTo(1000, v); }
    });
  });
}

const TECH: Tech[] = [
  {
    id: "ai", zoom: [1.7, 500, 390], name: "Neural Sphere", label: "AI", khmer: "បញ្ញាសិប្បនិម្មិត",
    about: "A thinking sphere of connected nodes with AI at its core. Your photos take the place of the core.",
    tags: ["ai", "artificial intelligence", "machine learning", "neural network", "neon"],
    palette: ["#1b1147", "#070414", "#f3efff", "#5ce1ff", "#8b4dff"],
    draw(c, a) {
      const { p } = a, x = 500, y = 386, R = 300;
      night(c, p);
      glow(c, x, y, 430, p.accent2, 0.7);
      // Points spread evenly over a sphere, joined to their neighbours
      const pts = Array.from({ length: 92 }, (_, i) => {
        const v = 1 - (2 * (i + 0.5)) / 92, q = Math.sqrt(1 - v * v), t = i * 2.39996 + 0.5;
        const sx = Math.cos(t) * q, sz = Math.sin(t) * q;
        return { x: x + sx * R, y: y + (v * 0.94 + sz * 0.3) * R, z: sz * 0.94 - v * 0.3, sx, v, sz };
      });
      c.lineCap = "round";
      pts.forEach((m, i) => pts.slice(i + 1).forEach((n) => {
        const d = Math.hypot(m.sx - n.sx, m.v - n.v, m.sz - n.sz);
        if (d < 0.46) stroke(c, alpha(mix(p.accent2, p.accent, (m.z + 1) / 2), 0.16 + ((m.z + n.z) / 2 + 1) * 0.3), 2.6, () => { c.moveTo(m.x, m.y); c.lineTo(n.x, n.y); });
      }));
      pts.forEach((m, i) => { const r = 4 + (m.z + 1) * 4.4; if (i % 5 === 0) glow(c, m.x, m.y, r * 4.5, p.accent, 0.75); fill(c, i % 5 ? mix(p.accent2, p.accent, (m.z + 1) / 2) : "#ffffff", () => circle(c, m.x, m.y, r)); });
      const r = a.photos ? 196 : 158;
      shadow(c, 60, p.accent2, 0, 0, () => fill(c, radial(c, x, y - 40, 10, r * 1.2, [[0, mix(p.accent2, "#ffffff", 0.25)], [0.7, mix(p.bg, p.accent2, 0.5)], [1, p.bg2]]), () => circle(c, x, y, r)));
      if (!a.photo(() => circle(c, x, y, r), around(x, y, r))) shadow(c, 36, p.accent, 0, 0, () => text(c, "AI", x, y + 4, { font: a.display, size: 196, color: p.ink, align: "center", baseline: "mid", max: 220 }));
      neon(c, p.accent, 8, () => circle(c, x, y, r));
    },
  },
  {
    id: "cyber", zoom: [1.3, 500, 375], name: "Khmer Firewall", label: "CYBER SECURITY", khmer: "សន្តិសុខសាយប័រ",
    about: "A glowing shield in a rain of Khmer zeros and ones. Your photos go behind the shield, safe.",
    tags: ["cyber", "security", "hacker", "shield", "lock", "matrix"],
    palette: ["#04241c", "#010a08", "#e9fff4", "#2dffa2", "#0fa36b"],
    draw(c, a) {
      const { p } = a, r = rng(8);
      night(c, p);
      for (let i = 0; i < 27; i++) {
        const x = 14 + i * 38, head = r.range(120, 940), n = 8 + Math.floor(r() * 9);
        for (let j = 0; j < n; j++) text(c, BITS[Math.floor(r() * 2)], x, head - j * 42, { font: KOULEN, size: 34, color: j ? alpha(p.accent, 0.62 * (1 - j / n)) : p.ink, align: "center", baseline: "mid" });
      }
      const shield = (k: number) => () => {
        const X = (v: number) => 500 + v * k, Y = (v: number) => 390 + v * k;
        c.moveTo(X(0), Y(-306)); c.quadraticCurveTo(X(120), Y(-226), X(252), Y(-222)); c.bezierCurveTo(X(262), Y(40), X(196), Y(212), X(0), Y(314));
        c.bezierCurveTo(X(-196), Y(212), X(-262), Y(40), X(-252), Y(-222)); c.quadraticCurveTo(X(-120), Y(-226), X(0), Y(-306)); c.closePath();
      };
      shadow(c, 70, p.accent, 0, 0, () => fill(c, lin(c, 0, 80, 0, 710, [[0, mix(p.accent2, p.bg2, 0.25)], [1, p.bg2]]), shield(1.08)));
      neon(c, p.accent, 8, shield(1.08));
      const mine = a.photo(shield(0.96), { x: 254, y: 96, w: 492, h: 596 }, { view: { x: 262, y: 170, w: 476, h: 380 }, rest: p.bg });
      if (!mine) {
        inside(c, shield(0.96), () => {
          fillBox(c, ALL, lin(c, 250, 90, 750, 700, [[0, mix(p.accent2, p.accent, 0.35)], [0.5, p.accent2], [1, mix(p.accent2, p.bg2, 0.6)]]));
          stroke(c, alpha(p.ink, 0.2), 3, () => { for (let j = 0; j < 12; j++) for (let i = 0; i < 9; i++) { const x = 230 + i * 70 + (j % 2) * 35, y = 90 + j * 60; for (let k = 0; k <= 6; k++) { const d = rad(k * 60 + 30); if (k) c.lineTo(x + Math.cos(d) * 40, y + Math.sin(d) * 40); else c.moveTo(x + Math.cos(d) * 40, y + Math.sin(d) * 40); } } });
          fillBox(c, { x: 500, y: 0, w: 500, h: 1000 }, alpha(p.bg2, 0.2));
        });
        shadow(c, 26, alpha(p.bg2, 0.8), 0, 10, () => {
          stroke(c, p.ink, 38, () => { c.moveTo(422, 372); c.lineTo(422, 304); c.arc(500, 304, 78, Math.PI, 0); c.lineTo(578, 372); });
          fill(c, p.ink, () => rr(c, 372, 362, 256, 200, 34));
        });
        fill(c, mix(p.accent2, p.bg2, 0.6), () => { circle(c, 500, 442, 31); poly(c, [[486, 450], [514, 450], [525, 516], [475, 516]]); });
      }
      neon(c, p.ink, 5, shield(0.96));
    },
  },
  {
    id: "code", zoom: [1.32, 500, 420], name: "Clean Code", label: "CODER", khmer: "អ្នកសរសេរកូដ",
    about: "A code editor at two in the morning, everything compiling. Your photos open in the window.",
    tags: ["code", "coder", "developer", "programmer", "software", "editor"],
    palette: ["#1d2540", "#0a0e1c", "#eef3ff", "#ffb454", "#3d6bff"],
    draw(c, a) {
      const { p } = a, w = { x: 150, y: 150, w: 700, h: 500 }, body = { x: 150, y: 212, w: 700, h: 438 };
      night(c, p);
      // Huge brackets behind the window
      const b = (s: number) => () => { c.moveTo(500 + s * 330, 220); c.lineTo(500 + s * 468, 400); c.lineTo(500 + s * 330, 580); };
      c.lineCap = "round"; c.lineJoin = "round";
      for (const s of [-1, 1]) neon(c, s < 0 ? p.accent2 : p.accent, 22, b(s));
      const win = () => rr(c, w.x, w.y, w.w, w.h, 30);
      shadow(c, 60, "rgba(0,0,0,.75)", 0, 24, () => fill(c, "#10162a", win));
      inside(c, win, () => {
        const mine = a.photo(() => c.rect(body.x, body.y, body.w, body.h), body);
        fillBox(c, { x: w.x, y: w.y, w: w.w, h: 62 }, "#232c4a");
        ["#ff5f57", "#febc2e", "#28c840"].forEach((col, i) => fill(c, col, () => circle(c, 192 + i * 42, 181, 13)));
        text(c, "today.ts", 500, 182, { font: MONO, size: 28, color: alpha(p.ink, 0.75), align: "center", baseline: "mid" });
        if (mine) return;
        const K = "#ff7ab8", S = "#a6e36e", F = "#6cc7ff", N = p.accent, T = p.ink, C = "#7c88ad";
        const lines: [number, [string, string][]][] = [
          [0, [[`// ${a.year}`, C]]],
          [0, [["const ", K], ["me", F], [" = {", T]]],
          [1, [["from", T], [": ", T], ["\"Cambodia\"", S], [",", T]]],
          [1, [["coffee", T], [": ", T], ["Infinity", N], [",", T]]],
          [0, [["};", T]]],
          [0, [["while ", K], ["(alive) {", T]]],
          [1, [["build", F], ["(dream);", T]]],
          [0, [["}", T]]],
        ];
        lines.forEach(([tab, parts], i) => {
          const y = 250 + i * 50;
          text(c, String(i + 1), 206, y, { font: MONO, size: 26, color: alpha(C, 0.7), align: "right", baseline: "mid" });
          let x = 238 + tab * 48;
          for (const [s, color] of parts) { text(c, s, x, y + 13, { font: MONO, size: 38, color }); x += s.length * 38 * 0.612; }
          if (i === 7) fillBox(c, { x: x + 10, y: y - 21, w: 19, h: 42 }, p.accent);
        });
      });
      stroke(c, alpha(p.ink, 0.3), 3, win);
    },
  },
  {
    id: "data", zoom: [1.6, 500, 390], name: "Good Numbers", label: "DATA", khmer: "ទិន្នន័យ",
    about: "A ring chart with rising bars inside. Your photos sit in the middle of the ring.",
    tags: ["data", "analytics", "chart", "database", "science"],
    palette: ["#0d2f4f", "#04101f", "#f1f8ff", "#ffcf4a", "#ff5d7a"],
    draw(c, a) {
      const { p } = a, x = 500, y = 384;
      night(c, p);
      stroke(c, alpha(p.ink, 0.08), 2, () => { for (let i = 0; i <= 1000; i += 50) { c.moveTo(i, 0); c.lineTo(i, 1000); c.moveTo(0, i); c.lineTo(1000, i); } });
      glow(c, x, y, 440, "#2f9bff", 0.4);
      // Tick marks, then the ring
      for (let i = 0; i < 72; i++) at(c, x, y, i * 5, () => fillBox(c, { x: -2, y: i % 6 ? -330 : -338, w: 4, h: i % 6 ? 12 : 22 }, alpha(p.ink, i % 6 ? 0.35 : 0.8)));
      let from = -90;
      ([[38, p.accent], [27, p.accent2], [20, "#38d6c4"], [15, "#6f8bff"]] as const).forEach(([v, col], i) => {
        const to = from + v * 3.6, mid = rad((from + to) / 2), push = i ? 0 : 12;
        const X = x + Math.cos(mid) * push, Y = y + Math.sin(mid) * push, s = from;
        shadow(c, 24, alpha(col, 0.55), 0, 0, () => stroke(c, col, i ? 66 : 80, () => c.arc(X, Y, 270, rad(s + 1.4), rad(to - 1.4))));
        text(c, `${v}%`, X + Math.cos(mid) * 270, Y + Math.sin(mid) * 270, { font: GROTESK, size: 34, color: p.bg2, align: "center", baseline: "mid" });
        from = to;
      });
      fill(c, mix(p.bg, p.bg2, 0.5), () => circle(c, x, y, 218));
      if (!a.photo(() => circle(c, x, y, 218), around(x, y, 218))) {
        const bars = [74, 118, 96, 164, 232];
        bars.forEach((h, i) => fill(c, lin(c, 0, 500 - h, 0, 500, [[0, i === 4 ? p.accent : "#59b8ff"], [1, i === 4 ? mix(p.accent, p.accent2, 0.6) : "#2458c9"]]), () => rr(c, 368 + i * 54, 500 - h, 42, h, [10, 10, 3, 3])));
        c.lineCap = "round"; c.lineJoin = "round";
        const line: Pt[] = bars.map((h, i) => [389 + i * 54, 476 - h]);
        stroke(c, p.ink, 7, () => line.forEach(([lx, ly], i) => (i ? c.lineTo(lx, ly) : c.moveTo(lx, ly))));
        line.forEach(([lx, ly]) => fill(c, p.ink, () => circle(c, lx, ly, 10)));
      }
      stroke(c, p.ink, 6, () => circle(c, x, y, 218));
    },
  },
  {
    id: "cloud", zoom: [1.4, 505, 320], name: "Always Online", label: "CLOUD & DEVOPS", khmer: "ក្លោដ",
    about: "A bright cloud with data streaming up from the servers below. Your photos live in the cloud.",
    tags: ["cloud", "devops", "server", "network", "internet"],
    palette: ["#1660c9", "#08204f", "#f4faff", "#7fe7ff", "#5a7bff"],
    draw(c, a) {
      const { p } = a;
      fillBox(c, ALL, lin(c, 0, 0, 0, 1000, [[0, mix(p.bg, p.accent, 0.35)], [0.45, p.bg], [0.85, p.bg2]]));
      glow(c, 500, 330, 520, p.accent, 0.55);
      // Streams between the racks and the cloud
      const r = rng(5);
      for (let i = 0; i < 11; i++) {
        const x = 270 + i * 46;
        stroke(c, alpha(p.accent, 0.4), 4, () => { c.moveTo(x, 440); c.lineTo(x, 640); });
        for (let j = 0; j < 3; j++) { const y = 520 + r() * 110; glow(c, x, y, 26, "#ffffff", 0.7); fill(c, "#ffffff", () => rr(c, x - 5, y - 13, 10, 26, 5)); }
      }
      for (let i = 0; i < 3; i++) {
        const x = 236 + i * 184;
        shadow(c, 24, alpha(p.bg2, 0.8), 0, 10, () => fill(c, lin(c, 0, 600, 0, 720, [[0, "#31508f"], [1, "#152a5c"]]), () => rr(c, x, 604, 160, 116, 16)));
        for (let j = 0; j < 2; j++) {
          fill(c, p.bg2, () => rr(c, x + 12, 616 + j * 48, 136, 38, 9));
          [0, 1, 2].forEach((k) => fill(c, k === (i + j) % 3 ? "#ffcf4a" : "#4dffa6", () => circle(c, x + 34 + k * 24, 635 + j * 48, 7)));
          fillBox(c, { x: x + 106, y: 631 + j * 48, w: 30, h: 7 }, alpha(p.accent, 0.8));
        }
      }
      const cloud = () => { circle(c, 300, 392, 118); circle(c, 430, 272, 172); circle(c, 602, 292, 142); circle(c, 716, 396, 114); rr(c, 300, 330, 416, 180, 40); };
      shadow(c, 70, alpha("#ffffff", 0.8), 0, 0, () => stroke(c, p.ink, 22, cloud));
      fill(c, lin(c, 0, 100, 0, 510, [[0, "#ffffff"], [1, mix(p.accent, "#ffffff", 0.45)]]), cloud);
      if (!a.photo(cloud, { x: 182, y: 100, w: 648, h: 410 }, { view: { x: 210, y: 176, w: 592, h: 334 }, rest: p.ink })) {
        c.lineCap = "round"; c.lineJoin = "round";
        shadow(c, 20, alpha(p.bg, 0.35), 0, 8, () => {
          stroke(c, p.accent2, 40, () => { c.moveTo(500, 452); c.lineTo(500, 262); c.moveTo(416, 336); c.lineTo(500, 250); c.lineTo(584, 336); });
        });
      }
    },
  },
  {
    id: "robot", zoom: [1.45, 500, 340], name: "Robot in a Krama", label: "ROBOTICS", khmer: "មនុស្សយន្ត",
    about: "A cheerful robot, dressed for the weather in a red krama. Your photos appear on its face screen.",
    tags: ["robot", "robotics", "automation", "krama", "cute"],
    palette: ["#ff9f45", "#c2402f", "#fff8ec", "#38e1d6", "#d3222f"],
    draw(c, a) {
      const { p } = a;
      fillBox(c, ALL, radial(c, 500, 380, 60, 700, [[0, mix(p.bg, "#ffffff", 0.45)], [0.55, p.bg], [1, p.bg2]]));
      for (let i = 0; i < 12; i++) at(c, 500, 380, i * 30, () => fill(c, alpha("#ffffff", 0.12), () => poly(c, [[-14, -330], [14, -330], [70, -900], [-70, -900]])));
      const metal = lin(c, 200, 130, 800, 640, [[0, "#ffffff"], [0.55, "#dfe7ef"], [1, "#9fb0c2"]]), dark = "#27364a";
      // Shoulders
      shadow(c, 30, alpha(dark, 0.4), 0, 8, () => fill(c, metal, () => rr(c, 190, 664, 620, 330, 130)));
      // Antenna and ears
      stroke(c, dark, 14, () => { c.moveTo(500, 150); c.lineTo(500, 92); });
      glow(c, 500, 80, 80, p.accent, 0.9);
      fill(c, p.accent, () => circle(c, 500, 80, 28));
      fill(c, alpha("#ffffff", 0.8), () => circle(c, 491, 71, 8));
      for (const s of [-1, 1]) { fill(c, dark, () => rr(c, 500 + s * 318 - 32, 300, 64, 150, 26)); fill(c, p.accent2, () => rr(c, 500 + s * 342 - 16, 326, 32, 98, 14)); }
      const head = () => rr(c, 196, 144, 608, 472, 150);
      shadow(c, 40, alpha(dark, 0.45), 0, 16, () => fill(c, metal, head));
      stroke(c, alpha("#ffffff", 0.9), 7, () => rr(c, 208, 156, 584, 448, 140));
      const face = { x: 252, y: 208, w: 496, h: 344 }, screen = () => rr(c, face.x, face.y, face.w, face.h, 96);
      fill(c, lin(c, 0, 208, 0, 552, [[0, "#0f1c2e"], [1, "#1c3350"]]), screen);
      if (!a.photo(screen, face)) {
        for (const s of [-1, 1]) {
          shadow(c, 34, p.accent, 0, 0, () => fill(c, p.accent, () => rr(c, 500 + s * 116 - 38, 296, 76, 104, 38)));
          fill(c, "#ffffff", () => circle(c, 500 + s * 116 + 13, 322, 13));
          fill(c, alpha("#ff7a9a", 0.75), () => c.ellipse(500 + s * 184, 430, 30, 17, 0, 0, 7));
        }
        c.lineCap = "round";
        shadow(c, 24, p.accent, 0, 0, () => stroke(c, p.accent, 14, () => c.arc(500, 424, 52, 0.25, Math.PI - 0.25)));
        inside(c, screen, () => fill(c, alpha("#ffffff", 0.09), () => poly(c, [[300, 200], [430, 200], [300, 560], [170, 560]])));
      }
      stroke(c, dark, 8, screen);
      // Krama wound round the neck, one end hanging
      const wrap = () => { c.moveTo(262, 622); c.quadraticCurveTo(500, 716, 738, 622); c.quadraticCurveTo(782, 664, 748, 712); c.quadraticCurveTo(500, 806, 252, 712); c.quadraticCurveTo(218, 664, 262, 622); c.closePath(); };
      const end = () => { c.moveTo(640, 700); c.lineTo(746, 676); c.lineTo(786, 842); c.lineTo(672, 866); c.closePath(); };
      for (const part of [end, wrap]) { shadow(c, 22, alpha(dark, 0.45), 0, 8, () => fill(c, "#fff4ea", part)); inside(c, part, () => krama(c, { x: 200, y: 600, w: 620, h: 300 }, p.accent2, "#fff4ea", 15)); }
    },
  },
  {
    id: "game", zoom: [1.75, 500, 390], name: "Player One", label: "GAME DEV", khmer: "ហ្គេម",
    about: "A handheld console running a pixel-art Angkor Wat at sunset. Your photos load on its screen.",
    tags: ["game", "gamer", "developer", "pixel", "retro", "angkor"],
    palette: ["#5a22c8", "#1d0a52", "#fff6e0", "#ffd23e", "#ff3f8e"],
    draw(c, a) {
      const { p } = a;
      night(c, p);
      floor(c, 560, p.accent2);
      glow(c, 500, 400, 520, p.accent2, 0.5);
      const shell = () => rr(c, 60, 196, 880, 420, 170);
      shadow(c, 60, "rgba(0,0,0,.6)", 0, 26, () => fill(c, lin(c, 0, 196, 0, 616, [[0, "#ffffff"], [0.12, p.ink], [1, "#d8c7a4"]]), shell));
      // Shoulder buttons
      for (const x of [196, 674]) fill(c, p.accent2, () => rr(c, x, 176, 130, 26, [14, 14, 0, 0]));
      const s = { x: 262, y: 234, w: 476, h: 344 }, screen = () => rr(c, s.x, s.y, s.w, s.h, 20);
      fill(c, "#241640", () => rr(c, s.x - 20, s.y - 18, s.w + 40, s.h + 36, 34));
      if (!a.photo(screen, s)) inside(c, screen, () => {
        ["#3b1d8f", "#7a2aa8", "#c93b9b", "#ff6a7c", "#ff9d5c", "#ffd06b"].forEach((col, i) => fillBox(c, { x: s.x, y: s.y + i * 42, w: s.w, h: 44 }, col));
        const q = 14, px = (x: number, y: number, w: number, h: number, col: string) => fillBox(c, { x: 500 + x * q, y: 486 - (y + h) * q, w: w * q + 0.6, h: h * q + 0.6 }, col);
        // A blocky sun, then five stepped towers on a long gallery
        [[2, 6], [3, 8], [4, 8], [4, 8], [3, 8], [2, 6]].forEach(([half], i) => px(-half, 6 + i, half * 2, 1, "#fff0a8"));
        const wat = "#2a1250", tower = (x: number, h: number) => { px(x - 1.5, 0, 3, h - 3, wat); px(x - 1, h - 3, 2, 2, wat); px(x - 0.5, h - 1, 1, 1.6, wat); };
        px(-14, 0, 28, 2, wat); px(-9, 2, 18, 1.5, wat); px(-5, 3, 10, 2, wat);
        tower(-12, 6); tower(12, 6); tower(-6, 9); tower(6, 9); tower(0, 13);
        for (let i = -13; i < 14; i += 2) px(i, 0.4, 0.8, 0.9, "#ff9d5c");
        fillBox(c, { x: s.x, y: 486, w: s.w, h: 100 }, "#5b2a9d");
        for (let i = 0; i < 26; i++) fillBox(c, { x: s.x + ((i * 83) % 470), y: 494 + (i % 6) * 14, w: 14 + (i % 3) * 14, h: 6 }, i % 2 ? "#ff9d5c" : "#c93b9b");
        text(c, `1UP ${a.year}`, s.x + 20, s.y + 34, { font: a.display, size: 28, color: "#ffffff", baseline: "mid" });
        for (let i = 0; i < 3; i++) for (const [x, y, w] of [[0, 0, 2], [3, 0, 2], [0, 1, 5], [1, 2, 3], [2, 3, 1]] as const) fillBox(c, { x: 612 + i * 36 + x * 5, y: 258 + y * 5, w: w * 5 + 0.5, h: 5.5 }, "#ff3f6c");
      });
      stroke(c, alpha("#ffffff", 0.35), 4, screen);
      // Controls
      const dark = "#3a2a5c";
      shadow(c, 8, "rgba(0,0,0,.4)", 0, 5, () => fill(c, dark, () => { rr(c, 98, 380, 130, 46, 10); rr(c, 140, 338, 46, 130, 10); }));
      for (const [x, y, col, k] of [[838, 352, p.accent2, "A"], [796, 440, p.accent, "B"]] as const) { shadow(c, 8, "rgba(0,0,0,.4)", 0, 6, () => fill(c, col, () => circle(c, x + 6, y, 38))); text(c, k, x + 6, y + 2, { font: a.display, size: 36, color: "#ffffff", align: "center", baseline: "mid" }); }
      // Coins above
      for (const [x, y, k] of [[318, 118, 0.8], [500, 86, 1.1], [682, 118, 0.8]] as const) at(c, x, y, 0, () => { shadow(c, 26, p.accent, 0, 0, () => fill(c, p.accent, () => circle(c, 0, 0, 40))); stroke(c, "#fff3b8", 6, () => circle(c, 0, 0, 30)); text(c, "៛", 0, 2, { font: KOULEN, size: 44, color: "#a8610a", align: "center", baseline: "mid" }); }, k);
    },
  },
  {
    id: "chip", zoom: [2, 500, 385], name: "Made of Silicon", label: "HARDWARE", khmer: "បច្ចេកវិទ្យា",
    about: "A processor with golden circuits running out in every direction. Your photos are printed on the chip.",
    tags: ["hardware", "chip", "processor", "electronics", "circuit", "it"],
    palette: ["#0c4a3b", "#03170f", "#fdf7e3", "#ffc94d", "#19c08a"],
    draw(c, a) {
      const { p } = a, x = 500, y = 384, h = 214;
      night(c, p);
      c.lineCap = "round"; c.lineJoin = "round";
      // Traces leave each side, bend once and end in a solder point
      for (let side = 0; side < 4; side++) at(c, x, y, side * 90, () => {
        for (let i = -4; i <= 4; i++) {
          const v = i * 42, out = 300 + ((i * i * 37 + side * 53) % 150), bend = v + Math.sign(i) * (26 + Math.abs(i) * 22), hot = (i + side + 8) % 4 === 0;
          const path = () => { c.moveTo(v, -h); c.lineTo(v, -h - 40); c.lineTo(bend, -h - 40 - Math.abs(bend - v)); c.lineTo(bend, -out - 70); };
          const col = hot ? p.accent : mix(p.accent2, p.bg, 0.35);
          if (hot) neon(c, col, 8, path); else stroke(c, col, 8, path);
          stroke(c, col, 7, () => circle(c, bend, -out - 84, 13));
        }
      });
      for (let side = 0; side < 4; side++) at(c, x, y, side * 90, () => { for (let i = -4; i <= 4; i++) fill(c, lin(c, 0, -h - 34, 0, -h, [[0, "#fff1c0"], [1, "#b98a2c"]]), () => rr(c, i * 42 - 11, -h - 30, 22, 44, 5)); });
      const pack = () => rr(c, x - h, y - h, h * 2, h * 2, 34);
      shadow(c, 60, alpha(p.accent2, 0.9), 0, 0, () => fill(c, lin(c, 290, 170, 710, 600, [[0, "#3a4350"], [0.5, "#1c222b"], [1, "#0d1116"]]), pack));
      stroke(c, alpha("#ffffff", 0.28), 4, pack);
      const d = 166, die = () => rr(c, x - d, y - d, d * 2, d * 2, 20);
      fill(c, lin(c, 340, 220, 660, 550, [[0, "#ffe9a6"], [0.45, p.accent], [1, "#a86f14"]]), die);
      if (!a.photo(die, around(x, y, d))) {
        stroke(c, alpha("#6b430a", 0.4), 3, () => { for (let i = -5; i <= 5; i++) { c.moveTo(x + i * 30, y - d); c.lineTo(x + i * 30, y + d); c.moveTo(x - d, y + i * 30); c.lineTo(x + d, y + i * 30); } });
        // Angkor's three towers etched into the die
        const gold = "#4b2c04";
        for (const [tx, k] of [[-92, 0.68], [92, 0.68], [0, 1]] as const) at(c, x + tx, y + 92, 0, () => fill(c, gold, () => { c.moveTo(-44, 0); c.lineTo(-44, -84); c.bezierCurveTo(-46, -138, -20, -176, 0, -222); c.bezierCurveTo(20, -176, 46, -138, 44, -84); c.lineTo(44, 0); c.closePath(); }), k);
        fillBox(c, { x: x - 142, y: y + 62, w: 284, h: 36 }, gold);
        fillBox(c, { x: x - 152, y: y + 104, w: 304, h: 14 }, gold);
        for (const tx of [-92, 0, 92]) fill(c, p.accent, () => rr(c, x + tx - 11, y + 52, 22, 46, [11, 11, 0, 0]));
      }
      stroke(c, "#fff1c0", 6, die);
      fill(c, alpha("#ffffff", 0.7), () => circle(c, x - h + 26, y - h + 26, 9));
    },
  },
];

/** The word in Khmer, then the user's name or quote, or the field itself. */
function words(c: Ctx, { p, text: t }: ProfileArgs, d: Tech) {
  // The robot stands on a light ground, everything else on a dark one
  const halo = d.id === "robot" ? "#7d1f1c" : p.bg2;
  fillBox(c, { x: 0, y: 660, w: 1000, h: 340 }, lin(c, 0, 660, 0, 860, [[0, alpha(halo, 0)], [0.6, alpha(halo, 0.86)], [1, halo]]));
  shadow(c, 24, halo, 0, 3, () => {
    khmerIn(c, d.khmer, 500, 800, 540, 112, KOULEN, p.ink);
    text(c, t.caption || t.nameA || d.label, 500, 916, { font: GROTESK, size: 44, color: d.id === "robot" ? "#ffd98a" : p.accent, align: "center", max: 400, ls: t.caption || t.nameA ? 0 : 0.08 });
  });
}

export const TECH_PROFILES: ProfileDef[] = TECH.map((d) => {
  const [bg, bg2, ink, accent, accent2] = d.palette;
  return {
    id: `profile-tech-${d.id}`, collection: "tech", category: "single",
    name: d.name, place: "Technology", description: d.about, tags: ["technology", "tech", d.khmer, ...d.tags],
    palette: { bg, bg2, ink, accent, accent2 },
    fonts: { display: d.id === "game" ? { family: "Bungee" } : GROTESK, body: d.id === "code" ? MONO : GROTESK },
    extraFont: { spec: KOULEN, sample: `${d.khmer}${BITS}៛` },
    photoStyle: { zoom: d.zoom }, sign: { word: d.khmer, under: d.label },
    draw(c, a) { group(c, () => d.draw(c, a)); words(c, a, d); },
  };
});
