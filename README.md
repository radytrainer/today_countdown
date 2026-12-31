# Today Countdown

Turn what is left of today into a shareable image: pick a status and a theme, make it yours, and download.

Frames and profile pictures are finished but hidden for a later version. Set `frames` or `profiles` to `true` in `src/lib/features.ts` to bring one back, with its page, menu entry, studio tab and downloads. What this file says about them applies then. Until then `/frames` and `/profiles` lead to `/themes`.

## Run it

```bash
npm install
npm run dev -- -p 4310   # http://localhost:4310
npm run build && npm start
npm test                 # time, design and registry tests
```

Everything runs in the browser. Designs, favorites and photos stay in local storage; there is no server or account.

## Deploy to Vercel

Vercel recognises Next.js by itself: no settings, environment variables or database are needed. Node is set to 22 in `package.json`.

- From GitHub: import the repository on vercel.com. Every push to the main branch then publishes a new version.
- From this computer: `vercel` publishes a preview to check first, `vercel --prod` publishes the real site.

`.vercelignore` keeps the pictures of the hidden profiles off the site; remove those lines when you turn `profiles` on. It does not keep them out of GitHub. `src/app/opengraph-image.jpg` is the picture shown when the link is shared (photo of Angkor Wat by shankar s., CC BY 2.0, cropped and darkened). Before publishing, read the note about permission under "Photo credits".

## How it fits together

| Path | What it holds |
| --- | --- |
| `src/components/PhoneEditor.tsx` | The studio on phones: full preview, tools at the bottom. Larger screens use `Studio.tsx`; both share `StudioPanels.tsx` |
| `src/designs/themes/2027/` | The 2027 edition: ten photographic themes |
| `src/designs/{themes,frames,profiles}/` | The classics (five illustrated, five with photos), frames and profile pictures, one file each |
| `public/scenes/` | Photos, small versions (`-sm`) and foreground cut-outs (`-front`) |
| `src/designs/registry.ts` | The lists that galleries, search, studio and export read from |
| `src/designs/categories.ts` | The ten statuses with their default words and quotes |
| `src/lib/draw/` | Canvas helpers and reusable shapes |
| `src/lib/render.ts` | Combines theme, frame, photo and colors; used by both preview and export |
| `src/lib/time.ts` | Countdown math, safe across daylight-saving changes |
| `src/store/` | Saved state |

Designs are drawn on a canvas in units where the width is always 1000, so the preview and a 2x export are the same drawing.

## Add a design

1. Copy a file in `src/designs/themes/` (or `frames/`, `profiles/`) and give it a new `id`, `name` and `palette`.
2. Draw with the colors passed in as `p`, so the studio can recolor it.
3. Add it to the list in `registry.ts`. If it uses a new font, add it to `src/app/fonts.ts` and `src/lib/fonts.ts`.

`design.test.ts` expects ten themes and frames in each edition, in status order; update it when you add more. A status can have extra profile pictures (Falling in love has three, Crush three, Family and Friend four), but keep one with the id `profile-<status>`, which is the default.

## Sharing

Phones share the image directly through the system share sheet. On desktop, the network buttons open the site and download the image to attach, because those sites do not accept images through a link. "Copy link" recreates the design without its photos.

## The 2027 countdown

The target is midnight, local time, on 1 January of `TARGET_YEAR` in `src/lib/time.ts`. The themes themselves print "2027", so a new edition needs new artwork as well.

## Personalize and go full screen

Picking a theme or profile picture opens a form for names and up to six photos (`MAX_PHOTOS`). Several photos share the picture area as a collage (`collageCells` in `src/lib/draw/collage.ts`); with exactly two, the Couple and Long distance profile pictures give each person a circle, and Broken heart gives each photo its own torn piece. On themes the photos are shown as a round portrait (each 2027 theme sets its place with `portrait`) or as the whole background. "Use this countdown" opens `/live`, which fills any screen edge to edge in its own shape (phone, tablet, desktop, ultrawide, projector) and follows it when it changes. Press F or the button for full screen. On wide screens (4:3 and wider) most province themes put the words in a column on the left and show the whole photo, uncropped in height, on the right; `at` on a province or view says where the landmark is in its photo. A design with a frame stands in the middle of a wide screen, over its own scenery. The page hides its controls after four seconds and asks the phone to stay awake.

While `/live` is open, a random quote stands where the theme keeps its message, a new one every 20 seconds: love, family, comfort and so on for the feelings, courage and the new year for the provinces. `src/lib/quotes.ts` holds them all (46 characters at most, so they fit on one line). A message people typed themselves opens the show and returns after every quote. The switch is under Effects on the live page and next to the message in the studio.

An animation plays there too: it runs over the countdown whenever the minute on it changes (8 seconds), a bigger one for the hour (15 seconds) and fireworks with confetti at midnight (30 seconds). `src/lib/effects.ts` draws them; `SUITS` lists what fits each theme. The Effects button and the Theme tab in the studio let people choose one or none. They do not start by themselves for people who asked their device for less motion, and lightning stays under one soft flash per second.

Themes print the year on the calendar: the old one until midnight, then the new one. All January a strip says សូមស្វាគមន៍ឆ្នាំ២០២៧ / Welcome 2027, and `/live` shows it full screen when the year begins. `TARGET_YEAR` in `src/lib/time.ts` is the year being counted down to.

Names people type get a border and fonts, one design per theme (`src/lib/name-looks.ts` chooses, `src/lib/borders.ts` draws: Khmer, modern, professional and clean families, plus a few fixed styles). A new theme gets one by itself; add it to `OWN` to choose by hand. Also, a company can add its logo. Both are drawn by `src/lib/extras.ts` in strips above and below the layout, which shrinks to make room. The logo's brightness and see-through parts are measured on upload, so it gets a card only when it would be hard to see. Like photos, it stays on the device and out of share links.

In a profile picture the photos are large, so a face can be recognised at the size social apps show. `src/lib/avatar.ts` has three looks: **blend** (the photo melts into the scenery, or becomes the sky behind sunset silhouettes), **blur** (a sharp photo in front of a soft background) and **fit** (the design zooms in on its own window). Each avatar names its best one in `photoStyle`; people can choose another under the photos. With three or more photos, blend uses the blur layout, so no face is lost in a soft edge.

iPhones do not let web pages hide the browser bars. There the countdown fills the page, and adding the hosted site to the Home Screen opens it without the bars.

## Cambodia

Each of the 24 provinces and Phnom Penh has a theme, a frame and a profile picture, all built from the same landmark photo. The Phnom Penh theme also lets people choose between six background pictures, Siem Reap and Kampot between five, Kep between four, Kampong Speu between three and Takeo between two; add more with `views` on a province in `src/designs/themes/cambodia/index.ts`. The galleries filter to them with `?edition=cambodia`.

- `src/designs/themes/cambodia/index.ts` lists the provinces: Khmer name, landmark, palette, words and `cut`, the useful part of the landmark cut-out. `layouts.ts` has the shared theme layouts, `signature.ts` the seven one-off ones (Battambang, Banteay Meanchey, Pursat, Kratie, Kep, Takeo, Kampong Chhnang), `credits.ts` the photographers.
- `src/designs/frames/cambodia.ts` has six frame builds and `src/designs/profiles/cambodia.ts` five avatar builds. `FRAME_OF` and `PROFILE_OF` say which province uses which.
- Photos are `public/scenes/cambodia/<id>.webp` (1500 px high) and `<id>-sm.webp` (700 px high). Provinces with `cut` also have `<id>-front.webp` and `<id>-front-sm.webp`, the landmark without its sky. If you change one of those photos, redo its cut-out and update the credit.
- Some pictures are edited: the skies of Kep and Takeo are painted, Pursat's theme uses a night version of the pot (`pursat-night.webp`), and the Banteay Meanchey statue stands without its surroundings.

Most of these photos are CC BY or CC BY-SA, so the credit is part of the licence. It is printed on every poster and linked in the theme preview; do not remove it. They were cropped and color adjusted. Images made from CC BY-SA photos should be shared under the same licence.

## Two provinces on a map

The Long distance theme "Two Provinces" (`src/designs/themes/province-map.ts`) lets people pick two provinces and put a photo inside each. The line between them shows the distance between the provincial towns in a straight line. `src/components/ProvinceMap.tsx` is the map to tap, `src/lib/link.ts` keeps the choice, and `src/lib/cambodia-map.ts` holds the borders: © OpenStreetMap contributors, Open Database License 1.0, by way of [geoBoundaries](https://www.geoboundaries.org). The credit on the picture has to stay.

## Technology profile pictures

`src/designs/profiles/tech.ts` draws eight avatars (AI, cyber security, code, data, cloud, robotics, game dev, hardware) entirely in code, so they need no licence or credit. Add an entry to `TECH` for another field. The gallery filters to them with `/profiles?edition=tech`.

## Photo credits

The Couple profile picture (`public/scenes/couple/`), the Broken heart one (`public/scenes/broken-heart/`), the three Falling in love ones (`public/scenes/in-love/`), three of the Family ones (`public/scenes/family/`) three of the Friend ones (`public/scenes/friend/`) two of the Crush ones (`public/scenes/crush/`), the five extra Phnom Penh ones (`public/scenes/phnom-penh/`) the four extra Siem Reap ones (`public/scenes/siem-reap/`), the three extra Kep ones (`public/scenes/kep/`), the extra Takeo one (`public/scenes/takeo/`), the two extra Kampong Speu ones (`public/scenes/kampong-speu/`) and the four extra Kampot ones (`public/scenes/kampot/`, the seahorse signed by Pheng Seng) use pictures supplied by the project owner. Their artists and licences are not recorded, so confirm permission before publishing or selling the app.

The Cambodian photos are credited in `src/designs/themes/cambodia/credits.ts`. The photos below are CC0 (public domain), from Unsplash via Wikimedia Commons. Credit is not required, but deserved.

| Theme | Photo | By |
| --- | --- | --- |
| Own Horizon | [Ocean bay (Unsplash)](https://commons.wikimedia.org/wiki/File:Ocean_bay_%28Unsplash%29.jpg) | Cam Adams camadams |
| Above It All | [Man on a cliff above beach (Unsplash)](https://commons.wikimedia.org/wiki/File:Man_on_a_cliff_above_beach_%28Unsplash%29.jpg) | Jon Flobrant jonflobrant |
| Hand in Hand | [Love session (Unsplash)](https://commons.wikimedia.org/wiki/File:Love_session_%28Unsplash%29.jpg) | Artsy Vibes artsyvibes |
| Blue Hour | [Sunset beach couple (Unsplash)](https://commons.wikimedia.org/wiki/File:Sunset_beach_couple_%28Unsplash%29.jpg) | Caleb Ekeroth calebekeroth |
| After the Rain | [Rainy day at the lakes (Unsplash)](https://commons.wikimedia.org/wiki/File:Rainy_day_at_the_lakes_%28Unsplash%29.jpg) | Daniel Hansen danielcph |
| Same Sky | [Milky Way Big Sur (Unsplash)](https://commons.wikimedia.org/wiki/File:Milky_Way_Big_Sur_%28Unsplash%29.jpg) | Robson Hatsukami Morgan robsonhmorgan |
| First Bloom | [Pink-blossom-bunch-spring (Unsplash)](https://commons.wikimedia.org/wiki/File:Pink-blossom-bunch-spring_%28Unsplash%29.jpg) | Gariele Wright itsgariele |
| Red Roses | [Wet rose bouquet (Unsplash)](https://commons.wikimedia.org/wiki/File:Wet_rose_bouquet_%28Unsplash%29.jpg) | João Silas joaosilas |
| Full Moon | [Full moon over Mainz (Unsplash)](https://commons.wikimedia.org/wiki/File:Full_moon_over_Mainz_%28Unsplash%29.jpg) | Fabian Oelkers foemedia |
| Golden Range | [Sunset in the mountains (Unsplash)](https://commons.wikimedia.org/wiki/File:Sunset_in_the_mountains_%28Unsplash%29.jpg) | Sergey Pesterev (sickle) |
| Midnight Crew | [Ryan Wong 2015 (Unsplash)](https://commons.wikimedia.org/wiki/File:Ryan_Wong_2015_%28Unsplash%29.jpg) | Ryan Wong provenwong |
| Dusk for Two | [Kyrgyzstan (Unsplash)](https://commons.wikimedia.org/wiki/File:Kyrgyzstan_%28Unsplash%29.jpg) | Oziel Gómez ozgomz |
| Rainy Window | [Rainy Window (Unsplash)](https://commons.wikimedia.org/wiki/File:Rainy_Window_%28Unsplash%29.jpg) | Takemaru Hirai takemaru |
| Golden Hour | [The Kiss (Unsplash)](https://commons.wikimedia.org/wiki/File:The_Kiss_%28Unsplash%29.jpg) | frank mckenna frankiefoto |
| Swing Over the Sea | [Walking on water (Unsplash)](https://commons.wikimedia.org/wiki/File:Walking_on_water_%28Unsplash%29.jpg) | Azrul Aziz roy23 |
