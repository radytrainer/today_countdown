import { type View, cityProfiles } from "./city-views";

/* Five more views of the capital. The pictures were supplied by the owner. */

const VIEWS: View[] = [
  {
    id: "independence", name: "Independence Monument", khmer: "វិមានឯករាជ្យ",
    about: "The monument lit from inside under a pink evening sky, with a loaded motorbike riding past. Your photo blends into the view.",
    tags: ["monument", "sunset", "motorbike"],
    palette: ["#c08a86", "#170a0c", "#fff0e0", "#ffbe6b", "#a8442c"], at: [-112, 0, 1213], spot: [212, 284, 124], scene: [1.19, 133, 0], person: [320, 420, 420], fade: 620,
  },
  {
    id: "skyline", name: "City of Lights", khmer: "រាជធានីភ្នំពេញ",
    about: "The towers and the Royal Palace at night, their lights running down into the river. Your photo blends into the view.",
    tags: ["skyline", "night", "river", "royal palace", "neon"],
    palette: ["#1d1a86", "#0a0626", "#f6f0ff", "#ffc93f", "#c04bd8"], at: [-230, -30, 1320], spot: [470, 150, 122], scene: [1, 0, 0], person: [470, 370, 430], fade: 700,
  },
  {
    id: "boulevard", name: "Boulevard at Night", khmer: "ភ្នំពេញពេលរាត្រី",
    about: "Gold and white monuments shining over the boulevard after dark. Your photo blends into the view.",
    tags: ["night", "monument", "blue", "gold"],
    palette: ["#0c2a5c", "#030a1a", "#f3f7ff", "#ffc62e", "#2f7bd6"], at: [-70, -60, 1288], spot: [788, 262, 118], scene: [1.2, 84, 0], person: [310, 400, 400], fade: 670,
  },
  {
    id: "king-father", name: "King Father Memorial", khmer: "ព្រះបរមរូបព្រះបរមរតនកោដ្ឋ",
    about: "The memorial to King Father Norodom Sihanouk against a turquoise and coral sunset. Your photo blends into the view.",
    tags: ["king father", "norodom sihanouk", "memorial", "sunset"],
    palette: ["#3f9fb4", "#120a10", "#fff2df", "#ffb84d", "#e2603a"], at: [-104, 0, 1209], spot: [184, 300, 112], scene: [1.19, 123, 0], person: [310, 420, 400], fade: 640, wide: 690,
  },
  {
    id: "wat-phnom", name: "Wat Phnom", khmer: "វត្តភ្នំ",
    about: "The white stupa on its hill, above the giant garden clock. A good place to count down. Your photo blends into the view.",
    tags: ["temple", "pagoda", "clock", "garden", "green"],
    palette: ["#4f9be0", "#0a1c08", "#f8fff0", "#ffe063", "#4f9a2c"], at: [-133, 0, 1178], spot: [244, 262, 128], scene: [1.15, 150, 0], person: [330, 420, 420], fade: 620,
  },
];

export const PHNOM_PENH_PROFILES = cityProfiles({ id: "phnom-penh", name: "Phnom Penh", khmer: "ភ្នំពេញ", tags: ["capital"] }, VIEWS);
