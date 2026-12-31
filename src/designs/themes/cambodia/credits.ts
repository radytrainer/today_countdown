import type { PhotoCredit } from "../../types";

/** Who took each photo and under which licence. Printed on the artwork, so keep it in step with public/scenes/cambodia.
 * Battambang, Banteay Meanchey and Pursat are missing on purpose: the project owner supplied those photos, so their photographers are not recorded here. */
export const CREDITS: Partial<Record<string, PhotoCredit>> = {
  "phnom-penh": { by: "Nikin Kovilakath", license: "CC BY 3.0", title: "Throne Hall, Royal Palace, Phnom Penh, Cambodia", url: "https://commons.wikimedia.org/wiki/File:Throne_Hall%2C_Royal_Palace%2C_Phnom_Penh%2C_Cambodia.jpg" },
  "siem-reap": { by: "shankar s.", license: "CC BY 2.0", title: "A few reminder shots of the magical colours at Angkor Wat just prior to sunrise (50232670541)", url: "https://commons.wikimedia.org/wiki/File:A_few_reminder_shots_of_the_magical_colours_at_Angkor_Wat_just_prior_to_sunrise_(50232670541).jpg" },
  "preah-sihanouk": { by: "TomFitzhenry", license: "CC BY-SA 4.0", title: "Long-beach-kog-rong-cambodia", url: "https://commons.wikimedia.org/wiki/File:Long-beach-kog-rong-cambodia.jpg" },
  "kampot": { by: "Adam Jones", license: "CC BY-SA 2.0", title: "Sculpture of Buddhist Goddess Lok Yeay Mao - Bokor Hill Station - Near Kampot - Cambodia (48528860671)", url: "https://commons.wikimedia.org/wiki/File:Sculpture_of_Buddhist_Goddess_Lok_Yeay_Mao_-_Bokor_Hill_Station_-_Near_Kampot_-_Cambodia_(48528860671).jpg" },
  "kep": { by: "Nina R", license: "CC BY 2.0", title: "Cambodia (50446222048)", url: "https://commons.wikimedia.org/wiki/File:Cambodia_(50446222048).jpg" },
  "koh-kong": { by: "Dnrallis", license: "CC BY-SA 4.0", title: "Tatai River, Koh Kong", url: "https://commons.wikimedia.org/wiki/File:Tatai_River%2C_Koh_Kong.jpg" },
  "takeo": { by: "UM", license: "CC0", title: "Ta Prohm (Takeo)", url: "https://commons.wikimedia.org/wiki/File:Ta_Prohm_(Takeo).JPG" },
  "kandal": { by: "Don Christie", license: "CC BY-SA 4.0", title: "Oudong Cambodia November 1964 03", url: "https://commons.wikimedia.org/wiki/File:Oudong_Cambodia_November_1964_03.jpg" },
  "kampong-speu": { by: "Vanna 0885599228", license: "CC BY-SA 3.0", title: "1 Chambak waterwall 21-11-2010 - panoramio", url: "https://commons.wikimedia.org/wiki/File:1_Chambak_waterwall_21-11-2010_-_panoramio.jpg" },
  "kampong-chhnang": { by: "sovithya", license: "CC BY 3.0", title: "Kong Rei Mountain by Sovithya - panoramio", url: "https://commons.wikimedia.org/wiki/File:Kong_Rei_Mountain_by_Sovithya_-_panoramio.jpg" },
  "kampong-thom": { by: "PsamatheM", license: "CC BY-SA 4.0", title: "Sambor Prei Kuk-nX-25", url: "https://commons.wikimedia.org/wiki/File:Sambor_Prei_Kuk-nX-25.jpg" },
  "kampong-cham": { by: "PsamatheM", license: "CC BY-SA 4.0", title: "04-Wat Sovan Kiri Rotanak-nX-1", url: "https://commons.wikimedia.org/wiki/File:04-Wat_Sovan_Kiri_Rotanak-nX-1.jpg" },
  "tboung-khmum": { by: "sophyan2005", license: "CC BY 3.0", title: "Kisona bridge - panoramio (1)", url: "https://commons.wikimedia.org/wiki/File:Kisona_bridge_-_panoramio_(1).jpg" },
  "prey-veng": { by: "trungydang", license: "CC BY 3.0", title: "Tonle Bet, Cambodia - panoramio", url: "https://commons.wikimedia.org/wiki/File:Tonle_Bet%2C_Cambodia_-_panoramio.jpg" },
  "svay-rieng": { by: "Chantrea", license: "CC BY-SA 3.0", title: "SvayRieng", url: "https://commons.wikimedia.org/wiki/File:SvayRieng.jpg" },
  "kratie": { by: "Pierre André", license: "CC BY-SA 4.0", title: "Kratie site des dauphins de l'Irrawaddy (1)", url: "https://commons.wikimedia.org/wiki/File:Kratie_site_des_dauphins_de_l'Irrawaddy_(1).jpg" },
  "stung-treng": { by: "Christian Pirkl", license: "CC BY-SA 4.0", title: "Mekong Cambodia 4260", url: "https://commons.wikimedia.org/wiki/File:Mekong_Cambodia_4260.jpg" },
  "ratanakiri": { by: "Ethan Crowley", license: "CC BY-SA 3.0", title: "Yak Loum", url: "https://commons.wikimedia.org/wiki/File:Yak_Loum.jpg" },
  "mondulkiri": { by: "Kiensvay", license: "CC BY-SA 4.0", title: "Bousra Waterfall", url: "https://commons.wikimedia.org/wiki/File:Bousra_Waterfall.jpg" },
  "preah-vihear": { by: "PsamatheM", license: "CC BY-SA 4.0", title: "03 Prasat Preah Vihear-nX-06480", url: "https://commons.wikimedia.org/wiki/File:03_Prasat_Preah_Vihear-nX-06480.jpg" },
  "oddar-meanchey": { by: "Travelpleb", license: "CC BY-SA 3.0", title: "TaMokLake", url: "https://commons.wikimedia.org/wiki/File:TaMokLake.JPG" },
  "pailin": { by: "Kiensvay", license: "CC0", title: "Eight Doors Direction Temple (Phnom Yat)", url: "https://commons.wikimedia.org/wiki/File:Eight_Doors_Direction_Temple_(Phnom_Yat).jpg" },
};
