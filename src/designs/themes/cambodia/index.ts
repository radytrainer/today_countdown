import { type Ctx, alpha, fillBox, lin, shadow, text } from "@/lib/draw/core";
import type { PhotoCredit, ThemeArgs, ThemeDef } from "../../types";
import { besidePhoto } from "../2027/photo";
import { CREDITS } from "./credits";
import { LAYOUTS as SHARED, type Layout } from "./layouts";
import { SIGNATURE } from "./signature";

const LAYOUTS = { ...SHARED, ...SIGNATURE };

export interface Province {
  id: string; name: string; khmer: string;
  /** The landmark in the photo. */
  place: string;
  layout: keyof typeof LAYOUTS;
  focus: [number, number];
  /** Picture and cut-out of the theme, when they are not the province's own. */
  scene?: string;
  /** There is a cut-out of the landmark. This is the part of it worth showing: left, top, right, bottom, 0..1. */
  cut?: [number, number, number, number];
  /** The theme draws the cut-out over its type. */
  front?: true;
  /** The theme uses a cut-out graded for night. */
  night?: true;
  /** bg, bg2, ink, accent, accent2 */
  palette: [string, string, string, string, string];
  headline: string; message: string; description: string; tags: string;
  /** For a landmark that reaches the top of its picture: the picture starts this far down, and this colour goes on above it. */
  sky?: [from: number, color: string];
  /** For a landmark that reaches far down: the picture ends at this share of the height and the ground colour goes on below it. */
  ground?: number;
  /** With `ground`: the landmark is as wide as its picture, so tall screens must not crop the sides. */
  whole?: true;
  /** Middle of the landmark in the picture, 0 left to 1 right, 0.5 when left out. Wide screens put it in the free space beside the words. */
  at?: number;
  /** More pictures of the place. What is left out stays as in the province. */
  views?: ({ id: string; src: string; credit?: PhotoCredit } & Pick<Province, "place" | "focus" | "palette" | "headline" | "message" | "sky" | "ground" | "at" | "whole"> & Partial<Pick<Province, "layout">>)[];
}

/** All 24 provinces and the capital. Neighbours in the list never share a layout. */
export const PROVINCES: Province[] = [
  {
    id: "phnom-penh", name: "Phnom Penh", khmer: "ភ្នំពេញ", place: "Royal Palace", layout: "numerals", focus: [0.5,0.5], cut: [0, 0.235, 1, 0.94],
    palette: ["#1c1024", "#8a5a3a", "#fff6e2", "#f4c766", "#0f0815"],
    headline: "The capital stays up late", message: "Golden roofs, four rivers, one midnight.",
    description: "A golden year in Khmer numerals over the capital, with six views to choose from.", tags: "palace gold river capital independence monument skyline boulevard wat phnom king father night",
    // Supplied by the owner, no credit recorded
    views: [
      { id: "independence", src: "/scenes/phnom-penh/independence.webp", place: "Independence Monument", focus: [0.5, 0], sky: [0.25, "#a98587"], palette: ["#1f0d12", "#c08a86", "#fff0e0", "#ffbe6b", "#170a0c"], headline: "One more lap around", message: "Pink sky, warm lights, one midnight." },
      { id: "skyline", src: "/scenes/phnom-penh/skyline.webp", place: "City of Lights", focus: [0.5, 0.5], palette: ["#0a0626", "#1d1a86", "#f6f0ff", "#ffc93f", "#0a0626"], headline: "The whole city is awake", message: "Every light on the river is waiting for midnight." },
      { id: "boulevard", src: "/scenes/phnom-penh/boulevard.webp", place: "Boulevard at Night", focus: [0.36, 0.5], at: 0.44, palette: ["#030a1a", "#0c2a5c", "#f3f7ff", "#ffc62e", "#030a1a"], headline: "Meet me on the boulevard", message: "Gold lights, wide roads, one midnight." },
      { id: "king-father", src: "/scenes/phnom-penh/king-father.webp", place: "King Father Memorial", focus: [0.5, 0], sky: [0.25, "#2d7d95"], palette: ["#1a0d10", "#3f9fb4", "#fff2df", "#ffb84d", "#120a10"], headline: "With gratitude", message: "Remembering those who came before us." },
      { id: "wat-phnom", src: "/scenes/phnom-penh/wat-phnom.webp", place: "Wat Phnom", focus: [0.52, 0], at: 0.55, sky: [0.2, "#4f86a8"], palette: ["#0a1c08", "#4f9be0", "#f8fff0", "#ffe063", "#0a1c08"], headline: "Where the city began", message: "The garden clock is counting too." },
    ],
  },
  {
    id: "siem-reap", name: "Siem Reap", khmer: "សៀមរាប", place: "Angkor Wat", layout: "temple", focus: [0.5,0.5], cut: [0, 0.31, 1, 0.98],
    palette: ["#1a0f1f", "#c8643c", "#fff3e0", "#ffc27a", "#0d0710"],
    headline: "First light at Angkor", message: "Nine hundred years of sunrises, and one more.",
    description: "Ceremonial Khmer lettering over the temples of Angkor, with five views to choose from.", tags: "angkor temple sunrise heritage bayon ta prohm roots tree faces dusk",
    // Supplied by the owner, no credit recorded
    views: [
      { id: "angkor-wat", src: "/scenes/siem-reap/angkor-wat.webp", place: "Angkor Wat at Dusk", focus: [0.5, 0.5], palette: ["#1c0d14", "#8fb4c8", "#fff1e2", "#ffc061", "#1c0d08"], headline: "Last sunset of the year", message: "Pink clouds now, a new sunrise next." },
      { id: "bayon", src: "/scenes/siem-reap/bayon.webp", place: "Faces of Bayon", focus: [0.5, 0.5], palette: ["#0c1418", "#5f93bd", "#f7f6ee", "#f5b56c", "#0c100d"], headline: "Smile, it is almost midnight", message: "They have smiled through eight hundred new years." },
      { id: "roots", src: "/scenes/siem-reap/roots.webp", place: "Roots of Ta Prohm", focus: [0.5, 0.5], palette: ["#1a0e06", "#7fa6cc", "#fff4e0", "#ffb45a", "#120a04"], headline: "Hold on, keep growing", message: "Strong roots, new year." },
      { id: "ta-prohm", src: "/scenes/siem-reap/ta-prohm.webp", place: "Ta Prohm Doorway", focus: [0.5, 0.5], palette: ["#120d08", "#8a9a78", "#f6f7e6", "#cfe07a", "#0c0905"], headline: "Step through the door", message: "A new year is waiting on the other side." },
    ],
  },
  {
    id: "battambang", name: "Battambang", khmer: "បាត់ដំបង", place: "Ta Dambong statue", layout: "giant", focus: [0.56, 0.5], cut: [0, 0.14, 1, 0.97], front: true,
    palette: ["#2a0d0a", "#d9a441", "#fff6df", "#ffcf5c", "#140504"],
    headline: "Make a wish", message: "Ta Dambong is listening. Then stay for the sunset.",
    description: "A giant year standing behind Ta Dambong at sunset.", tags: "statue legend sunset ta dambong",
  },
  {
    id: "preah-sihanouk", name: "Preah Sihanouk", khmer: "ព្រះសីហនុ", place: "Koh Rong", layout: "horizon", focus: [0.5,0.5], at: 0.6,
    palette: ["#06303d", "#2fb5c0", "#f4ffff", "#8df0e0", "#03181f"],
    headline: "Meet me on the island", message: "White sand first, resolutions later.",
    description: "A thin, wide year in the clouds over Koh Rong.", tags: "beach island sea koh rong",
  },
  {
    id: "kampot", name: "Kampot", khmer: "កំពត", place: "Lok Yeay Mao, Bokor", layout: "pass", focus: [0.8, 0.5], at: 0.7, cut: [0, 0.22, 1, 1],
    palette: ["#14262e", "#6f9aa0", "#f6faf7", "#ffd48a", "#0a1418"],
    headline: "She keeps watch for us", message: "Fog on the mountain, pepper in the pan, no hurry.",
    description: "A ticket to the river, the mountain and the pepper farms, with five views to choose from.", tags: "mountain bokor pepper fog durian fruit seahorse old bridge river sunset lok yeay mao",
    // Supplied by the owner. Only the seahorse is signed
    views: [
      { id: "durian", src: "/scenes/kampot/durian.webp", place: "Durian Roundabout", focus: [0.08, 0], ground: 0.76, palette: ["#10213a", "#3f86cc", "#fffaf0", "#ffd166", "#1d3f1c"], headline: "Meet me at the big durian", message: "Sweet year, sharp spikes, no regrets." },
      { id: "seahorse", src: "/scenes/kampot/seahorse.webp", place: "Golden Seahorse", focus: [0.5, 0.3], at: 0.36, credit: { by: "Pheng Seng", title: "Golden seahorse, Kampot" }, palette: ["#1c1220", "#e2946a", "#fff4e6", "#ffc65c", "#140c18"], headline: "Make a splash", message: "The seahorse, the clock and a pink evening sky." },
      { id: "bokor", src: "/scenes/kampot/bokor.webp", place: "Bokor Mountain", focus: [0.3, 0.5], at: 0.42, palette: ["#062a38", "#2fb3cf", "#f1fdff", "#ffc9a3", "#04202b"], headline: "Above the clouds", message: "Cool air, thick fog, a new year coming up the road." },
      { id: "old-bridge", src: "/scenes/kampot/old-bridge.webp", place: "Old Bridge", focus: [0.5, 0], at: 0.6, ground: 0.82, palette: ["#2a1206", "#f3a13a", "#fff5e2", "#ffd479", "#1c0b04"], headline: "Last sunset, old bridge", message: "Watch the sun go down, then stay for midnight." },
    ],
  },
  {
    id: "kep", name: "Kep", khmer: "កែប", place: "Kep Beach", layout: "reflection", focus: [0.76, 0.5], at: 0.65, cut: [0.4, 0.03, 0.91, 0.955],
    palette: ["#0c3440", "#5fa3a8", "#fff9ec", "#ffc58a", "#0f5c86"],
    headline: "Crab for dinner", message: "Pepper crab, warm water and the last sunset of the year.",
    description: "The year stands on the horizon and ripples in the sea behind the boats.", tags: "sea crab beach coast statue road hills island",
    // Supplied by the owner, no credit recorded
    views: [
      { id: "crab", src: "/scenes/kep/crab.webp", place: "Kep Crab Statue", layout: "shore", focus: [0.38, 0], at: 0.42, sky: [0.28, "#1c86de"], ground: 0.89, palette: ["#062a44", "#2f9be6", "#ffffff", "#ffd84f", "#0b5a8c"], headline: "Claws up for the new year", message: "Pepper crab first, fireworks after." },
      { id: "beach", src: "/scenes/kep/beach.webp", place: "Kep Beach Road", layout: "shore", focus: [0.35, 0], at: 0.45, sky: [0.2, "#aebbdc"], palette: ["#0a2f3a", "#2b8f9c", "#fffdf6", "#ffd79a", "#1b5a66"], headline: "One long lazy beach", message: "Sand, sea and a whole year to look forward to." },
      { id: "road", src: "/scenes/kep/road.webp", place: "Road to the Sea", layout: "shore", focus: [0.5, 0], at: 0.56, sky: [0.2, "#7fd0dc"], palette: ["#08260f", "#58b7c4", "#fbfff2", "#ffe066", "#14481f"], headline: "Follow the road to the sea", message: "Green hills on both sides, a new year straight ahead." },
    ],
  },
  {
    id: "koh-kong", name: "Koh Kong", khmer: "កោះកុង", place: "Tatai River", layout: "cover", focus: [0.5,0.5], at: 0.7,
    palette: ["#08251d", "#3f8f6a", "#f3fff8", "#9fe8b4", "#04130f"],
    headline: "Where the forest meets the sea", message: "Mangroves, waterfalls and very little signal.",
    description: "A magazine cover from the edge of the Cardamom forest.", tags: "forest river mangrove waterfall",
  },
  {
    id: "takeo", name: "Takeo", khmer: "តាកែវ", place: "Ta Prohm, Tonle Bati", layout: "lettering", focus: [0.47, 0.5], cut: [0, 0.07, 1, 1],
    palette: ["#2a0d24", "#a62c68", "#fff4e4", "#ffcf6e", "#ff6f91"],
    headline: "Flowers at the old gate", message: "A small temple by the lake, and the whole day to see it.",
    description: "The province in giant Khmer lettering, rising behind the temple at dusk.", tags: "temple lake tonle bati flowers lobster statue river",
    // Supplied by the owner, no credit recorded
    views: [
      { id: "lobster", src: "/scenes/takeo/lobster.webp", place: "River Lobster Statue", layout: "banner", focus: [0.5, 0], sky: [0.3, "#6db4e8"], ground: 0.8, whole: true, palette: ["#07283c", "#4aa3de", "#fffaf0", "#ffc53d", "#0f5f8f"], headline: "Big claws, bigger wishes", message: "Fresh from the river, just in time for midnight." },
    ],
  },
  {
    id: "kandal", name: "Kandal", khmer: "កណ្ដាល", place: "Oudong Mountain", layout: "spine", focus: [0.5,0.5], cut: [0.17, 0.19, 1, 1],
    palette: ["#101a33", "#7d93b8", "#fffaf0", "#ffd98a", "#080e1e"],
    headline: "The old kings have the view", message: "Royal stupas on the ridge, a new year behind them.",
    description: "A travel poster for the royal stupas of Oudong.", tags: "stupa oudong hill royal",
  },
  {
    id: "kampong-speu", name: "Kampong Speu", khmer: "កំពង់ស្ពឺ", place: "Chambak Waterfall", layout: "pass", focus: [0.5,0.5],
    palette: ["#0e2417", "#4f8a56", "#f5fff2", "#cbe98a", "#07130c"],
    headline: "Listen to that", message: "Cold water, tall rock and pine air on the way up to Kirirom.",
    description: "A ticket to the waterfall, the pine forest and the mountains, with three views to choose from.", tags: "waterfall forest kirirom pine pine forest pool kirirom viewpoint cliff",
    // Supplied by the owner, no credit recorded
    views: [
      { id: "pines", src: "/scenes/kampong-speu/pines.webp", place: "Pine Forest Pool", focus: [0.5, 0], ground: 0.68, palette: ["#0c2a22", "#7f9f86", "#fbfff6", "#ffe14a", "#0a1d17"], headline: "Slow down under the pines", message: "Clean air, tall trees and nowhere to be until midnight." },
      { id: "viewpoint", src: "/scenes/kampong-speu/viewpoint.webp", place: "Mountain Viewpoint", focus: [0.14, 0], at: 0.4, ground: 0.67, palette: ["#0b3036", "#7fc0cf", "#fafffd", "#c9f07a", "#08242a"], headline: "Come up and look ahead", message: "Green all the way to the horizon, and a new year behind it." },
    ],
  },
  {
    id: "kampong-chhnang", name: "Kampong Chhnang", khmer: "កំពង់ឆ្នាំង", place: "Phnom Kong Rei", layout: "dusk", focus: [0.5, 0.85],
    palette: ["#1b0c18", "#ee7f45", "#fff3e0", "#ffc069", "#7a2b3a"],
    headline: "The mountain is only sleeping", message: "Legend says she still lies there, facing the water.",
    description: "The year rising behind the sleeping Neang Kong Rei, with clay pot lanterns on the river.", tags: "mountain legend river boat sunset pottery lantern",
  },
  {
    id: "kampong-thom", name: "Kampong Thom", khmer: "កំពង់ធំ", place: "Sambor Prei Kuk", layout: "spine", focus: [0.5,0.5],
    palette: ["#1c1a10", "#8c8450", "#fbf6e2", "#e9c46a", "#0f0e08"],
    headline: "Older than Angkor", message: "Brick towers that have already seen fourteen centuries turn.",
    description: "A travel poster for the forest temples of Sambor Prei Kuk.", tags: "temple forest brick ancient unesco",
  },
  {
    id: "pursat", name: "Pursat", khmer: "ពោធិ៍សាត់", place: "Green pot monument", layout: "nightglow", focus: [0.48, 0.61], cut: [0, 0.055, 1, 1], night: true,
    palette: ["#0a0c2b", "#262a78", "#fffbe8", "#8df0bd", "#a5472c"],
    headline: "Room for a whole new year", message: "Carved leaf by leaf, open to the sky.",
    description: "Night falls, the great carved pot opens, and the year rises out of it in light.", tags: "pot carving monument green red sky",
  },
  {
    id: "kampong-cham", name: "Kampong Cham", khmer: "កំពង់ចាម", place: "Phnom Pros", layout: "temple", focus: [0.5,0.5], cut: [0, 0.15, 0.63, 1],
    palette: ["#20101a", "#94566a", "#fff2ee", "#ffb59a", "#10080d"],
    headline: "The hill the men built", message: "The women's hill is taller. Ask anyone here why.",
    description: "The carved temple on Phnom Pros, the Man Hill.", tags: "temple hill legend mekong",
  },
  {
    id: "tboung-khmum", name: "Tboung Khmum", khmer: "ត្បូងឃ្មុំ", place: "Kizuna Bridge", layout: "cover", focus: [0.5,0.5],
    palette: ["#10220f", "#5b8a3c", "#f8ffee", "#e4e27a", "#081207"],
    headline: "One bridge from tomorrow", message: "The Mekong goes by, and the year goes with it.",
    description: "The Mekong at dusk from the bridge into the youngest province.", tags: "bridge mekong river dusk",
  },
  {
    id: "prey-veng", name: "Prey Veng", khmer: "ព្រៃវែង", place: "Neak Loeung Bridge", layout: "horizon", focus: [0.5,0.5], at: 0.62,
    palette: ["#0f1d36", "#5d82b5", "#f7faff", "#ffd17d", "#070f1e"],
    headline: "Cross over with me", message: "Long river, longer bridge, brand new year.",
    description: "The great Mekong bridge under a thin, wide year.", tags: "bridge mekong river rice",
  },
  {
    id: "svay-rieng", name: "Svay Rieng", khmer: "ស្វាយរៀង", place: "Svay Rieng countryside", layout: "pass", focus: [0.5,0.5],
    palette: ["#17301f", "#7fae6a", "#fbfff2", "#ffd483", "#0b190f"],
    headline: "Greetings from the southeast", message: "Open sky, still water and the slow way home.",
    description: "A ticket to the open countryside of the southeast.", tags: "water sky countryside southeast",
  },
  {
    id: "kratie", name: "Kratie", khmer: "ក្រចេះ", place: "Kampi dolphin boats", layout: "cinema", focus: [0.4, 0.5], at: 0.6,
    palette: ["#100b18", "#1d1529", "#f7f2ff", "#ffc531", "#050308"],
    headline: "Cut the engine and listen", message: "The river dolphins come up when everyone goes quiet.",
    description: "A film still from the yellow boats of the Mekong dolphin pools.", tags: "mekong dolphin sunset river",
  },
  {
    id: "stung-treng", name: "Stung Treng", khmer: "ស្ទឹងត្រែង", place: "Flooded forest, Mekong", layout: "spine", focus: [0.5,0.5],
    palette: ["#0b2430", "#3e8ba0", "#f2fcff", "#8fe3e8", "#051319"],
    headline: "Trees that stand in the river", message: "Paddle between the roots, then follow the current south.",
    description: "The flooded forest of the upper Mekong.", tags: "mekong flooded forest river trees",
  },
  {
    id: "ratanakiri", name: "Ratanakiri", khmer: "រតនគិរី", place: "Yeak Laom Lake", layout: "numerals", focus: [0.5,0.5],
    palette: ["#072522", "#2c8f7e", "#f1fffb", "#a8f0c6", "#031311"],
    headline: "Jump in, start again", message: "A perfect circle of clear water in an old volcano.",
    description: "The crater lake of Yeak Laom with the year in Khmer numerals.", tags: "lake volcano forest crater",
  },
  {
    id: "mondulkiri", name: "Mondulkiri", khmer: "មណ្ឌលគិរី", place: "Bousra Waterfall", layout: "cover", focus: [0.5,0.5],
    palette: ["#0c1f1a", "#5a907c", "#f5fffa", "#c7f0a0", "#06110e"],
    headline: "Louder than the fireworks", message: "Big water, green hills and elephants on the far side.",
    description: "Bousra Waterfall as the cover star.", tags: "waterfall elephants hills green",
  },
  {
    id: "preah-vihear", name: "Preah Vihear", khmer: "ព្រះវិហារ", place: "Preah Vihear Temple", layout: "temple", focus: [0.5,0.5], at: 0.62, cut: [0, 0.185, 0.86, 0.84],
    palette: ["#141a2e", "#7888a8", "#fdf8ec", "#f3cf8c", "#0a0d19"],
    headline: "The edge of the sky", message: "Five hundred meters up, with nothing in the way.",
    description: "The cliff-top temple of Preah Vihear.", tags: "temple cliff mountain unesco",
  },
  {
    id: "oddar-meanchey", name: "Oddar Meanchey", khmer: "ឧត្តរមានជ័យ", place: "Anlong Veng Lake", layout: "horizon", focus: [0.5,0.5],
    palette: ["#1b1a2c", "#7d6f8f", "#fff8f0", "#ffb98a", "#0d0d17"],
    headline: "North, where it gets quiet", message: "Still water, bare trees and all the sky you can use.",
    description: "The quiet lake at Anlong Veng, below the Dangrek mountains.", tags: "lake quiet trees dangrek",
  },
  {
    id: "banteay-meanchey", name: "Banteay Meanchey", khmer: "បន្ទាយមានជ័យ", place: "Lady statue", layout: "statue", scene: "banteay-meanchey-lady", focus: [0.509, 0.3], at: 0.509, cut: [0, 0, 1, 1],
    palette: ["#0b2a22", "#5b8fc4", "#fffaf0", "#ffd05c", "#ee6a2c"],
    headline: "See you at the statue", message: "Green silk, gold offerings and the whole town passing by.",
    description: "The lady in green and gold in sharp focus, with the temple of Banteay Chhmar as three more views.", tags: "statue lady roundabout green gold banteay chhmar temple ruins cows",
    views: [
      { id: "chhmar", src: "/scenes/banteay-meanchey/library.webp", place: "Banteay Chhmar Temple", layout: "shore", focus: [0.3, 0.5], at: 0.42, credit: { by: "Photo Dharma", license: "CC BY 2.0", title: "Banteay Chhmar - 026 Library (8594335798)", url: "https://commons.wikimedia.org/wiki/File:Banteay_Chhmar_-_026_Library_(8594335798).jpg" }, palette: ["#14210f", "#8fa3ad", "#fffdf2", "#ffd86b", "#0c1509"], headline: "Eight centuries, still standing", message: "Old stones, green fields and one more new year." },
      { id: "ruins", src: "/scenes/banteay-meanchey/ruins.webp", place: "Ruins of Banteay Chhmar", layout: "shore", focus: [0.45, 0.5], at: 0.5, credit: { by: "Photo Dharma", license: "CC BY 2.0", title: "Banteay Chhmar - 108 Ruins (8593548043)", url: "https://commons.wikimedia.org/wiki/File:Banteay_Chhmar_-_108_Ruins_(8593548043).jpg" }, palette: ["#121a14", "#5f7a63", "#f8faf0", "#f3c98b", "#0a100c"], headline: "Lost in the forest", message: "Quiet stones, tall trees and time to think." },
      { id: "causeway", src: "/scenes/banteay-meanchey/cows.webp", place: "Banteay Chhmar Causeway", layout: "shore", focus: [0.5, 0.5], at: 0.55, credit: { by: "Photo Dharma", license: "CC BY 2.0", title: "Banteay Chhmar - 013 Causeway (8594278758)", url: "https://commons.wikimedia.org/wiki/File:Banteay_Chhmar_-_013_Causeway_(8594278758).jpg" }, palette: ["#2a160c", "#5b9bd8", "#fffaf0", "#ffcf70", "#1a0d07"], headline: "Everyone is going home", message: "Slow steps on an old road, and a new year at the end of it." },
    ],
  },
  {
    id: "pailin", name: "Pailin", khmer: "ប៉ៃលិន", place: "Phnom Yat", layout: "spine", focus: [0.5,0.5], cut: [0, 0.11, 1, 0.95],
    palette: ["#2a0f14", "#b0564a", "#fff3ea", "#ffb84f", "#150709"],
    headline: "Look for rubies", message: "A golden pagoda on the hill and gems in the riverbed.",
    description: "A travel poster for the old gem town of the west.", tags: "pagoda gems hill gold",
  },
];

/** Most photos are Creative Commons, which asks for the name to travel with the picture. */
function credit(c: Ctx, a: ThemeArgs, known: PhotoCredit | null) {
  if (!known || !a.photo || a.hasPhoto || a.own) return;
  const { by, license } = known;
  const y = Math.min(a.under ? a.under + 30 : a.H + 46, a.bleed.y + a.bleed.h - 12);
  shadow(c, 8, alpha(a.p.bg, 0.9), 0, 0, () => text(c, ["Photo: " + by, license].filter(Boolean).join(", "), 1000, y, { font: a.body, size: 20, color: alpha(a.p.ink, 0.85), align: "right", max: 960 }));
}

function build(d: Province, src = `/scenes/cambodia/${d.scene ?? d.id}.webp`, known: PhotoCredit | null = CREDITS[d.id] ?? null): ThemeDef {
  const layout: Layout = LAYOUTS[d.layout];
  const { fonts, khmer, portrait, draw, flat, backdrop } = layout;
  // Layouts that build a scene around the landmark keep it on wide screens, unless they name a stand-in
  const side = layout.side?.() ?? (flat || backdrop || d.front ? null : layout);
  const [bg, bg2, ink, accent, accent2] = d.palette;
  const front = d.night ? `/scenes/cambodia/${d.id}-night.webp` : d.front || backdrop ? `/scenes/cambodia/${d.scene ?? d.id}-front.webp` : undefined;
  return {
    // The status is only a fallback; picking a province keeps the one the user already has
    id: `cambodia-${d.id}`, collection: "cambodia", category: "family",
    name: d.name, place: d.place, description: d.description, credit: known ?? undefined,
    tags: ["cambodia", "khmer", "province", d.khmer, d.place, ...d.tags.split(" ")],
    scene: { src, focus: d.focus, front },
    words: { headline: d.headline, message: d.message, nameA: "", nameB: "" },
    palette: { bg, bg2, ink, accent, accent2 },
    photoInside: flat, fonts, extraFont: { spec: khmer, sample: `${d.khmer}០១២៣៤៥៦៧៨៩` }, portrait, beside: !!side,
    background(c, a) {
      if (a.beside) {
        fillBox(c, a.bleed, a.p.bg);
        return a.photo ? besidePhoto(c, a, a.photo, d.at ?? 0.5, d.focus[1]) : undefined;
      }
      if (backdrop) return backdrop(c, a, d);
      if (flat) return fillBox(c, a.bleed, lin(c, 0, a.bleed.y, 0, a.bleed.y + a.bleed.h, [[0, a.p.bg2], [0.6, a.p.bg]]));
      fillBox(c, a.bleed, lin(c, 0, a.bleed.y, 0, a.bleed.y + a.bleed.h, [[0, a.p.bg2], [1, a.p.accent2]]));
      const b = a.bleed;
      if (d.sky && a.photo) {
        const [from, color] = d.sky, { width, height } = a.photo;
        const top = b.y + b.h * from, room = b.h * ((d.ground ?? 1) - from), h = d.whole ? Math.min(room, (b.w * height) / width) : room, k = Math.max(b.w / width, h / height);
        c.drawImage(a.photo, b.x - (width * k - b.w) * d.focus[0], top - (height * k - h) * d.focus[1], width * k, height * k);
        fillBox(c, { ...b, h: b.h * from + 1 }, color);
        if (d.ground) {
          const end = top + h;
          fillBox(c, { x: b.x, y: end - h * 0.3, w: b.w, h: h * 0.3 + 1 }, lin(c, 0, end - h * 0.3, 0, end, [[0, alpha(a.p.bg, 0)], [1, a.p.bg]]));
          fillBox(c, { x: b.x, y: end, w: b.w, h: b.y + b.h - end + 1 }, a.p.bg);
        }
        return fillBox(c, { x: b.x, y: top, w: b.w, h: b.h * 0.14 }, lin(c, 0, top, 0, top + b.h * 0.14, [[0, color], [1, alpha(color, 0)]]));
      }
      if (d.ground && a.photo) {
        const { width, height } = a.photo, h = b.h * d.ground, k = Math.max(b.w / width, h / height), end = b.y + h;
        c.drawImage(a.photo, b.x - (width * k - b.w) * d.focus[0], b.y - (height * k - h) * d.focus[1], width * k, height * k);
        fillBox(c, { x: b.x, y: end - h * 0.3, w: b.w, h: h * 0.3 + 1 }, lin(c, 0, end - h * 0.3, 0, end, [[0, alpha(a.p.bg, 0)], [1, a.p.bg]]));
        return fillBox(c, { x: b.x, y: end, w: b.w, h: b.h - h + 1 }, a.p.bg);
      }
      a.scene();
    },
    draw(c, a) {
      (a.beside && side ? side.draw : draw)(c, a, d);
      credit(c, a, known);
    },
  };
}

export const CAMBODIA: ThemeDef[] = PROVINCES.map((d) => {
  const main = build(d);
  if (!d.views) return main;
  return { ...main, views: [
    { id: "", label: d.place, theme: main },
    ...d.views.map(({ id, src, credit = null, ...own }) => ({ id, label: own.place, theme: build({ ...d, ...own }, src, credit) })),
  ] };
});
