import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CATEGORIES } from "@/designs/categories";
import { CAMBODIA, PROVINCES } from "@/designs/themes/cambodia";
import { FRAMES, PROFILES, THEMES, getProfile, getTheme, themeOf } from "@/designs/registry";
import { CATEGORY_IDS } from "@/designs/types";
import { EFFECTS, pickEffect } from "./effects";
import { BORDERS, FAMILIES, lookOfNames } from "./name-looks";
import { isWelcome, welcomeEnglish, welcomeKhmer } from "./extras";
import { PRESETS } from "./export";
import { FEATURES, KINDS } from "./features";
import { getDayTime } from "./time";
import { SHAPES } from "./cambodia-map";
import { DEFAULT_LINK, distanceKm, movePlace, normalizeLink, photoIndex, putPhoto } from "./link";
import { MAX_QUOTE, quotesFor, showsQuotes, shuffleQuotes } from "./quotes";
import { createDesign, decodeDesign, encodeDesign, normalizeDesign, randomize, resolveText } from "./design";

describe("registry", () => {
  it("has a theme, frame and profile for every category, with unique ids and names", () => {
    expect(CATEGORIES.map((c) => c.id)).toEqual([...CATEGORY_IDS]);
    for (const list of [THEMES.slice(25, 35), THEMES.slice(35, 45), FRAMES.slice(0, 10), CATEGORY_IDS.map((c) => PROFILES.find((d) => d.id === `profile-${c}`)!)]) expect(list.map((d) => d.category)).toEqual([...CATEGORY_IDS]);
    const all = [...THEMES, ...FRAMES, ...PROFILES];
    expect(new Set(all.map((d) => d.id)).size).toBe(143);
    for (const list of [THEMES, FRAMES, PROFILES]) {
      expect(new Set(list.map((d) => d.name)).size).toBe(list.length);
      expect(new Set(list.map((d) => Object.values(d.palette).join())).size).toBe(list.length);
    }
    expect(THEMES.slice(25, 35).every((t) => t.collection === "2027" && t.scene)).toBe(true);
  });
  it("covers all 25 provinces, each with its own photo, credit and Khmer name", () => {
    expect(CAMBODIA).toHaveLength(25);
    expect(THEMES.slice(0, 25)).toEqual(CAMBODIA);
    expect(new Set(CAMBODIA.map((t) => t.extraFont!.sample)).size).toBe(25);
    for (const t of CAMBODIA) {
      expect(existsSync(`public${t.scene!.src}`), t.id).toBe(true);
      expect(existsSync(`public${t.scene!.src.replace(".webp", "-sm.webp")}`), t.id).toBe(true);
      if (!["cambodia-battambang", "cambodia-banteay-meanchey", "cambodia-pursat"].includes(t.id)) expect(t.credit?.by && t.credit.license, t.id).toBeTruthy(); // supplied by the owner
      expect(t.extraFont!.sample).toMatch(/^[\u1780-\u17ff]+$/);
    }
    PROVINCES.slice(1).forEach((p, i) => expect(p.layout, p.id).not.toBe(PROVINCES[i].layout));
  });
  it("offers six pictures of Phnom Penh, each with its own colours and only its own credit", () => {
    const theme = getTheme("cambodia-phnom-penh");
    const at = (view: string) => themeOf({ themeId: theme.id, view });
    expect(theme.views!.map((v) => v.id)).toEqual(["", "independence", "skyline", "boulevard", "king-father", "wat-phnom"]);
    for (const key of ["place", "scene", "palette", "words"] as const) expect(new Set(theme.views!.map((v) => JSON.stringify(v.theme[key]))).size, key).toBe(6);
    for (const { theme: t } of theme.views!) for (const src of [t.scene!.src, t.scene!.src.replace(".webp", "-sm.webp")]) expect(existsSync(`public${src}`), src).toBe(true);
    expect(at("").credit).toBeTruthy();
    expect(at("skyline").credit).toBeUndefined();
    expect(at("nowhere").scene).toEqual(theme.scene);
    const d = { ...createDesign("family"), themeId: theme.id, view: "wat-phnom" };
    expect(decodeDesign(encodeDesign(d))?.view).toBe("wat-phnom");
    expect(resolveText(d, new Date()).headline).toBe(at("wat-phnom").words!.headline);
    expect(normalizeDesign({ ...d, view: "x" })?.view).toBe("");
    expect(normalizeDesign({ ...d, themeId: "2027-crush" })?.view).toBe("");
  });
  it("offers five pictures of Siem Reap, each with its own look", () => {
    const { views } = getTheme("cambodia-siem-reap");
    expect(views!.map((v) => v.id)).toEqual(["", "angkor-wat", "bayon", "roots", "ta-prohm"]);
    for (const key of ["place", "scene", "palette", "words"] as const) expect(new Set(views!.map((v) => JSON.stringify(v.theme[key]))).size, key).toBe(5);
    for (const { theme: t } of views!) for (const src of [t.scene!.src, t.scene!.src.replace(".webp", "-sm.webp")]) expect(existsSync(`public${src}`), src).toBe(true);
    expect(views!.map((v) => !!v.theme.credit)).toEqual([true, false, false, false, false]);
  });
  it("offers five pictures of Kampot, and names the photographer who signed one", () => {
    const { views } = getTheme("cambodia-kampot");
    expect(views!.map((v) => v.id)).toEqual(["", "durian", "seahorse", "bokor", "old-bridge"]);
    for (const key of ["place", "scene", "palette", "words"] as const) expect(new Set(views!.map((v) => JSON.stringify(v.theme[key]))).size, key).toBe(5);
    for (const { theme: t } of views!) for (const src of [t.scene!.src, t.scene!.src.replace(".webp", "-sm.webp")]) expect(existsSync(`public${src}`), src).toBe(true);
    expect(views!.slice(1).map((v) => v.theme.credit?.by)).toEqual([undefined, "Pheng Seng", undefined, undefined]);
  });
  it("offers four pictures of Kep, each with its own look", () => {
    const { views } = getTheme("cambodia-kep");
    expect(views!.map((v) => v.id)).toEqual(["", "crab", "beach", "road"]);
    for (const key of ["place", "scene", "palette", "words"] as const) expect(new Set(views!.map((v) => JSON.stringify(v.theme[key]))).size, key).toBe(4);
    for (const { theme: t } of views!) for (const src of [t.scene!.src, t.scene!.src.replace(".webp", "-sm.webp")]) expect(existsSync(`public${src}`), src).toBe(true);
    // The cut-out boat belongs to the first picture only
    expect(views!.map((v) => !!v.theme.scene!.front)).toEqual([true, false, false, false]);
    expect(views!.map((v) => !!v.theme.credit)).toEqual([true, false, false, false]);
  });
  it("offers three pictures of Kampong Speu, each with its own look", () => {
    const { views } = getTheme("cambodia-kampong-speu");
    expect(views!.map((v) => v.id)).toEqual(["", "pines", "viewpoint"]);
    for (const key of ["place", "scene", "palette", "words"] as const) expect(new Set(views!.map((v) => JSON.stringify(v.theme[key]))).size, key).toBe(3);
    for (const { theme: t } of views!) for (const src of [t.scene!.src, t.scene!.src.replace(".webp", "-sm.webp")]) expect(existsSync(`public${src}`), src).toBe(true);
    expect(views!.map((v) => !!v.theme.credit)).toEqual([true, false, false]);
  });
  it("offers the lobster of Takeo next to the temple", () => {
    const [temple, lobster] = getTheme("cambodia-takeo").views!;
    expect([temple.id, lobster.id]).toEqual(["", "lobster"]);
    for (const key of ["place", "scene", "palette", "words"] as const) expect(lobster.theme[key], key).not.toEqual(temple.theme[key]);
    const file = lobster.theme.scene!.src;
    for (const src of [file, file.replace(".webp", "-sm.webp")]) expect(existsSync(`public${src}`), src).toBe(true);
    expect([!!temple.theme.credit, !!lobster.theme.credit]).toEqual([true, false]);
  });
  it("offers three views of Banteay Chhmar next to the lady of Banteay Meanchey", () => {
    const views = getTheme("cambodia-banteay-meanchey").views!;
    expect(views.map((v) => v.id)).toEqual(["", "chhmar", "ruins", "causeway"]);
    for (const { theme: t } of views) for (const src of [t.scene!.src, t.scene!.src.replace(".webp", "-sm.webp")]) expect(existsSync(`public${src}`), src).toBe(true);
    expect(views.map((v) => v.theme.credit?.license)).toEqual([undefined, "CC BY 2.0", "CC BY 2.0", "CC BY 2.0"]);
  });
  it("shows the whole photo beside the words on wide screens, except in scenes built around their landmark", () => {
    const kept = ["battambang", "takeo", "kampong-chhnang", "pursat"];
    for (const t of CAMBODIA) expect(!!t.beside, t.id).toBe(!kept.includes(t.id.replace("cambodia-", "")));
    for (const t of CAMBODIA) for (const v of t.views?.slice(1) ?? []) expect(v.theme.beside, `${t.id} ${v.id}`).toBe(true);
  });
  it("has a frame and an avatar for every province, with pictures that exist", () => {
    for (const list of [FRAMES.slice(10), PROFILES.filter((d) => d.id.startsWith("profile-cambodia-"))]) {
      expect(list.map((d) => d.name)).toEqual(PROVINCES.map((p) => p.name));
      for (const d of list) for (const src of [d.scene!.src, d.scene!.front]) if (src) for (const file of [src, src.replace(".webp", "-sm.webp")]) expect(existsSync(`public${file}`), file).toBe(true);
    }
    for (const t of CAMBODIA) if (t.scene!.front) expect(existsSync(`public${t.scene!.front}`), t.id).toBe(true);
  });
  it("gives every frame a usable safe area in every export shape", () => {
    for (const f of FRAMES) for (const H of [1000, 1250, 16000 / 9]) {
      const { safe, bleed } = f.window(H);
      expect(safe.w, f.id).toBeGreaterThan(580);
      expect(safe.h, f.id).toBeGreaterThan(580);
      expect(safe.x).toBeGreaterThanOrEqual(bleed.x);
      expect(safe.y + safe.h).toBeLessThanOrEqual(bleed.y + bleed.h);
    }
  });
});

describe("two provinces on the map", () => {
  const photo = (src: string) => ({ src: `data:image/${src}`, zoom: 1, x: 0, y: 0 });
  it("knows the shape of every province", () => {
    expect(Object.keys(SHAPES).sort()).toEqual(PROVINCES.map((p) => p.id).sort());
    expect(THEMES.filter((t) => t.link).map((t) => t.id)).toEqual(["theme-province-map"]);
  });
  it("moves one person at a time, and swaps them instead of putting both in one province", () => {
    expect(movePlace(DEFAULT_LINK, 1, "kampot").places).toEqual(["siem-reap", "kampot"]);
    expect(movePlace(DEFAULT_LINK, 0, "kep").places).toEqual(["kep", "phnom-penh"]);
    expect(movePlace(DEFAULT_LINK, 0, "phnom-penh").places).toEqual(["phnom-penh", "siem-reap"]);
  });
  it("keeps each photo with its person, whichever is added or removed first", () => {
    const one = putPhoto(DEFAULT_LINK, [], 1, photo("b"));
    expect(one.photos[photoIndex(one.link, 1)]).toEqual(photo("b"));
    expect(one.photos[photoIndex(one.link, 0)]).toBeUndefined();
    const two = putPhoto(one.link, one.photos, 0, photo("a"));
    expect([0, 1].map((s) => two.photos[photoIndex(two.link, s as 0 | 1)])).toEqual([photo("a"), photo("b")]);
    const left = putPhoto(two.link, two.photos, 1, null);
    expect(left.photos[photoIndex(left.link, 0)]).toEqual(photo("a"));
    expect(left.photos[photoIndex(left.link, 1)]).toBeUndefined();
  });
  it("measures the distance and travels in links and saves", () => {
    expect(distanceKm(["siem-reap", "phnom-penh"])).toBeGreaterThan(225);
    expect(distanceKm(["siem-reap", "phnom-penh"])).toBeLessThan(240);
    const link = { places: ["kep", "ratanakiri"] as ["kep", "ratanakiri"], first: 1 as const };
    expect(decodeDesign(encodeDesign({ ...createDesign("long-distance"), themeId: "theme-province-map", link }))).toMatchObject({ themeId: "theme-province-map", link });
    for (const bad of [undefined, null, 7, { places: ["kep", "kep"] }, { places: ["kep", "mars"] }, { places: ["kep", "toString"] }]) expect(normalizeLink(bad)).toEqual(DEFAULT_LINK);
  });
});

describe("quotes", () => {
  const winter = new Date(2026, 11, 31), summer = new Date(2027, 6, 1);
  const of = (themeId: string, now = winter) => quotesFor({ ...createDesign("single"), themeId }, now);
  it("follow the theme: courage for provinces, the right feeling for moods", () => {
    expect(of("cambodia-kep")).toEqual(of("cambodia-phnom-penh"));
    expect(of("2027-family")).toEqual(of("theme-family"));
    expect(new Set([...CATEGORIES.map((c) => of(`2027-${c.id}`).join()), of("cambodia-kep").join()]).size).toBe(11);
  });
  it("are short, never repeated, and speak of the new year only around it", () => {
    const all = [...THEMES.filter((t) => t.collection === "2027").map((t) => t.id), "cambodia-kep"].flatMap((id) => of(id));
    expect(new Set(all).size).toBe(all.length);
    for (const q of all) expect(q.length, q).toBeLessThanOrEqual(MAX_QUOTE);
    expect(of("cambodia-kep", summer).join()).not.toMatch(/new year/i);
    expect(of("cambodia-kep").join()).toMatch(/new year/i);
  });
  it("come in random order without an immediate repeat", () => {
    const list = of("2027-couple");
    for (let i = 0; i < 50; i++) { const s = shuffleQuotes(list, list[0]); expect(s[0]).not.toBe(list[0]); expect([...s].sort()).toEqual([...list].sort()); }
  });
  it("can be switched off, also through a link, and respect an emptied message", () => {
    const d = createDesign("couple");
    expect(showsQuotes(d)).toBe(true);
    expect(normalizeDesign({ category: "couple" })?.quotes).toBe(true);
    expect(decodeDesign(encodeDesign({ ...d, quotes: false }))?.quotes).toBe(false);
    expect(showsQuotes({ ...d, text: { message: "" } })).toBe(false);
  });
});

describe("designs", () => {
  it("keeps up to six photos in order, and opens saves that hold a single one", () => {
    const shot = (n: number) => ({ src: `data:image/png;base64,${n}`, zoom: 1, x: 0, y: 0 });
    expect(normalizeDesign({ category: "couple", photos: [1, 2, 3, 4, 5, 6, 7, 8].map(shot) })?.photos).toEqual([1, 2, 3, 4, 5, 6].map(shot));
    expect(normalizeDesign({ category: "couple", photo: shot(1), background: { kind: "photo" } })).toMatchObject({ photos: [shot(1)], background: { kind: "photo" } });
  });
  it("round-trips through a share link without the photo", () => {
    const d = createDesign("crush");
    d.text = { nameA: "Zoë 💌", message: "ជំរាបសួរ" };
    d.photos = [{ src: "data:image/png;base64,AAAA", zoom: 1, x: 0, y: 0 }];
    const back = decodeDesign(encodeDesign(d));
    expect(back?.text).toEqual(d.text);
    expect(back?.themeId).toBe("2027-crush");
    expect(back?.photos).toEqual([]);
  });
  it("rejects or repairs bad input", () => {
    expect(decodeDesign("%%%")).toBeNull();
    expect(normalizeDesign({ category: "nope" })).toBeNull();
    const d = normalizeDesign({ category: "single", themeId: "x", colors: { theme: { bg: "url(evil)" } }, photo: { src: "https://evil" }, background: { kind: "photo", dim: 99 } });
    expect(d?.themeId).toBe("2027-single");
    expect(d?.colors.theme).toEqual({});
    expect(d?.photos).toEqual([]);
    expect(d?.background).toMatchObject({ kind: "theme", dim: 0.9 });
  });
  it("keeps the photo look, and falls back to the best match", () => {
    expect(decodeDesign(encodeDesign({ ...createDesign("couple"), photoLook: "blur" }))?.photoLook).toBe("blur");
    expect(normalizeDesign({ category: "couple", photoLook: "nope" })?.photoLook).toBe("auto");
  });
  it("picks an effect for every theme, and none when switched off", () => {
    expect(normalizeDesign({ category: "couple", effect: "snow" })?.effect).toBe("snow");
    expect(normalizeDesign({ category: "couple", effect: "birds" })?.effect).toBe("butterflies");
    expect(normalizeDesign({ category: "couple", effect: "off" })?.effect).toBe("off");
    expect(normalizeDesign({ category: "couple", effect: "nope" })?.effect).toBe("auto");
    for (const t of THEMES) {
      const turns = [0, 1, 2].map((n) => pickEffect("auto", t.id, "minute", n));
      expect(new Set(turns).size, t.id).toBe(3);
      for (const id of turns) expect(EFFECTS.some((x) => x.id === id)).toBe(true);
    }
    expect(pickEffect("rain", "2027-single", "hour", 0)).toBe("rain");
    expect(pickEffect("rain", "2027-single", "midnight", 0)).toBe("fireworks");
    expect(pickEffect("off", "2027-single", "midnight", 0)).toBeNull();
  });
  it("keeps the name style and leaves the logo out of links", () => {
    const logo = { src: "data:image/png;base64,AAAA", spot: "top-left", plate: "card", size: 9, clear: true, tone: 0.2 };
    const d = normalizeDesign({ category: "couple", nameStyle: "neon", nameSpot: "top", logo })!;
    expect(d).toMatchObject({ nameStyle: "neon", nameSpot: "top", logo: { ...logo, size: 2 } });
    expect(decodeDesign(encodeDesign(d))).toMatchObject({ nameStyle: "neon", logo: null });
    expect(normalizeDesign({ category: "couple", nameStyle: "x", logo: { src: "https://evil" } })).toMatchObject({ nameStyle: "auto", logo: null });
  });
  it("gives every theme its own border and font for names, in every family", () => {
    for (const style of ["auto", ...FAMILIES] as const) {
      const looks = THEMES.map((t) => lookOfNames(t, style));
      if (style !== "auto") expect(looks.every((l) => l.border === style)).toBe(true);
      expect(new Set(looks.map((l) => JSON.stringify(l))).size).toBe(THEMES.length);
      expect(new Set(looks.map((l) => `${l.border} ${l.variant}`)).size).toBeGreaterThanOrEqual(style === "auto" || style === "khmer" ? THEMES.length : BORDERS[style]);
    }
    expect(lookOfNames(getProfile("profile-cambodia-kep"), "auto")).toEqual(lookOfNames(getTheme("cambodia-kep"), "auto"));
  });
  it("welcomes the new year in January only, in Khmer and English", () => {
    const at = (...a: [number, number, number, number?]) => getDayTime(new Date(...a));
    expect(at(2026, 11, 31, 23).year).toBe(2026);
    expect([at(2026, 11, 31, 23), at(2027, 0, 1), at(2027, 0, 31), at(2027, 1, 1)].map(isWelcome)).toEqual([false, true, true, false]);
    expect(welcomeKhmer(2027)).toBe("សូមស្វាគមន៍ឆ្នាំ២០២៧");
    expect(welcomeEnglish(2027)).toBe("Welcome 2027");
  });
  it("only offers the parts of the app that are switched on", () => {
    expect(KINDS).toEqual(["theme", ...(FEATURES.frames ? ["frame"] : []), ...(FEATURES.profiles ? ["profile"] : [])]);
    // Their pictures are left out of the deployment, so they must go back in with the feature.
    expect(/^public\/scenes\//m.test(readFileSync(".vercelignore", "utf8"))).toBe(!FEATURES.profiles);
    expect(PRESETS.some((p) => p.kind === "profile" || p.kind === "wide")).toBe(FEATURES.profiles);
    if (!FEATURES.frames) for (let i = 0; i < 30; i++) expect(randomize(createDesign("couple")).frameId).toBe("none");
    // A saved frame is remembered for the day frames come back
    expect(normalizeDesign({ category: "couple", frameId: "frame-couple" })?.frameId).toBe("frame-couple");
  });
  it("shows single, couple, falling in love, broken heart and in a relationship with real photos, whole on wide screens", () => {
    const love = THEMES.slice(25).filter((t) => ["single", "couple", "fall-in-love", "broken-heart", "in-relationship"].includes(t.category));
    expect(love).toHaveLength(10);
    expect(new Set(love.map((t) => t.scene?.src)).size).toBe(10);
    for (const t of love) {
      expect(t.beside, t.id).toBe(true);
      for (const src of [t.scene!.src, t.scene!.front].filter((x) => x !== undefined)) for (const x of [src, src.replace(".webp", "-sm.webp")]) expect(existsSync(`public${x}`), x).toBe(true);
    }
  });
  it("has words for the foot under a large photo in every avatar", () => {
    for (const d of PROFILES) expect(d.sign?.word ?? d.extraFont?.sample, d.id).toMatch(/^[\u1780-\u17ff\u200b]+$/);
  });
  it("keeps the user's words when shuffling", () => {
    const d = { ...createDesign("single"), text: { headline: "Mine", message: "Also mine" } };
    expect(randomize(d).text).toEqual(d.text);
  });
  it("treats an empty string as hidden, not as missing", () => {
    expect(resolveText({ ...createDesign("couple"), text: { nameA: "" } }, new Date()).nameA).toBe("");
  });
});
