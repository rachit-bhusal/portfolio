# Rachit Bhusal

From the Himalayas to the American Heartland. Ride through Rachit’s Nepal, Arkansas and New York story, or read his work and research directly in Recruiter Mode.

![Rachit lifting his hat](docs/greeting.png)

[Explore the portrait, brand and riding previews](docs/TESTING.md)

## Run locally

Use Node.js 24 with npm. Node 22.18 or later supports the native TypeScript imports in the static page generator.

```sh
npm install
npm run dev
```

Open the local address Vite prints. For a production preview use the following commands.

```sh
npm run lint
npm run build
npm run preview
```

With the preview running on port 4173, run `npm test` in another terminal. Run `node tests/sky.mjs` to check lunar phases, sun positions, orbital camera projection and cloud drift. The suite uses an installed Chrome browser. Set `BASE_URL` to override the local address or `CHROME_CHANNEL` to select another installed Chromium channel. Use the default email-draft configuration for browser tests. The separate API tests mock the mail service and send no email. The browser suite updates the PNG files in `docs`.

## Explore

On the homepage, Rachit lifts his hat to greet visitors. Press Escape or select a destination to skip the greeting. Hover a destination or focus it with the keyboard to see the rider throw the lasso. Click at any point to travel. Hover, tap or focus the developer hat for a greeting. During exploration, the navigation uses simple highlights and the rope is removed. Sound starts muted. Use the speaker button to enable the rope, hoofbeats, whinny and ambient sounds.

**Environment** uses [Open-Meteo](https://open-meteo.com/) for current conditions in Russellville, Arkansas. The scene refreshes about every 15 minutes while visible. **Use my location** asks for browser permission and sends coordinates rounded to 0.1° directly to Open-Meteo. The site keeps only that approximate area in memory for this visit. Selecting **Use Russellville**, changing the weather manually or reloading drops the area. If live data is unavailable, the panel labels the simulated fallback.

With **Time → Automatic**, the sun and moon follow the real clock at the active location even if the weather request fails. Check the compass bearing, height and lunar phase in **Environment**. In exploration, drag upward past the horizon to see the overhead sky. Drag back down to return to the trail. The disks are slightly enlarged for readability, and clouds and stars are artistic simulations.

Use the season, weather and time menus to override automatic settings. The scene uses local sunrise, sunset and time zone, with seasons reversed in the southern hemisphere. Close the panel to see the transition. Reduced motion skips the transition and disables lightning and the lasso.

Select the horse or **Explore My World** to ride freely. Select a destination from the floating navigation bar for a guided ride. The map and landmark menus offer automatic riding, a route to follow manually, fast travel, and direct access to information. The map remembers visited locations for the session. Drag on the opening scene to orbit the stationary horse. Double-click an empty part of the scenery to center it again. Open the stable to find the riding guide, CV and contact information.

The five stops are the Home Stable, Nepal, Arkansas Tech University, New York and the Research Center. At the stable, click a wooden direction board to plan a trip. At Arkansas Tech, choose Leadership to read about student council work. The four laboratory windows open AquaScan, shrimp measurement, PixelForensics and Biosignals from left to right. Skills, CV and Contact open directly from any part of the trail.

| Control | Action |
| --- | --- |
| W / S, Up / Down | Move forward, slow down or walk backward |
| A / D, Left / Right | Turn, including while standing still |
| Shift + forward | Gallop |
| Space | Jump |
| H | Call the horse. Enable sound to hear the whinny |
| Tab | Cycle overlapping stops |
| E | Open a nearby stop or cancel a guided trip |
| M | Toggle the world map |
| C | Cycle Trail, Isometric, Cinematic, Orbit and Top down |
| V | Lock or release the viewing angle |
| Drag / scroll | Orbit and adjust camera distance |
| N | Cycle golden hour, sunset and night |
| F | Fullscreen where supported |
| R / Escape | Reset horse / close panel or return home |

On touchscreens use the joystick, Jump and Gallop. Drag the scene to look around. Steer to take over automatic travel. In Guide Me mode, steering follows your own input and the arrows remain until arrival or cancellation. Adjust the dead zone and continuous galloping under Settings. Settings include camera distance, reset options and Auto, Low, Medium and High graphics. Enable sound in the header to hear the trail. Adjust **Trail music** in Settings to change the volume of *West of the River*, an original guitar theme. Set it to zero to keep only the ambience and effects. The browser remembers the volume.

![Guided ride](docs/route.png)

- Open the terminal under Settings and enter `help`. Try the greeting above Rachit’s name.
- Use [Recruiter Mode](./docs/recruiter.png) at `/recruiter` to skip loading the 3D bundle. The production build emits standalone HTML for all professional sections, including each paper. Reduced motion skips guided rides. Without WebGL, the site shows a still rendering and Explore opens the HTML profile.

## Edit the portfolio

| File | Contents |
| --- | --- |
| `src/profile.ts` | Work history, contact details, education, technology groups and research records |
| `src/ui.ts`, `src/navigation.ts`, `src/style.css`, `src/tour.css`, `src/west.css` | Shared HTML, responsive layout, navigable panels and landing page |
| `src/main.ts`, `src/extras.ts` | Controls, audio, routing, forms, terminal and citation actions |
| `src/lab.ts` | Educational simulations. These do not run trained models |
| `src/world/` | Procedural landmarks, horse and rider, route graph, physics, camera, lighting and sound |
| `src/viewer.ts` | On-demand PDF.js viewer |
| `scripts/pages.mjs` | Static HTML, page metadata, canonical URLs, structured data, sitemap and robots |
| `public/cv/` | Original one-page PDF supplied by Rachit |

The landmark list in `src/world/places.ts` provides the 3D coordinates, map markers and trail stops. The winding trails, river crossings and western camp share one graph for riding and route previews. Reuse the same endpoint object at each junction so the paths connect. Keep the stop on a traversable lane and the pin over the landmark. Add a corresponding panel in `src/ui.ts` and specify the footprint in the place definition for new buildings. For movable objects see `src/world/physics.ts`.

Keep the four top-level records in exhibit order. Attach related papers to their area. Use a DOI only for an identified publication. Supply a PDF URL only for a publicly shareable copy. For a study with a new methodology, add its illustration to `src/lab.ts`. The homepage and recruiter profile use the same records. Keep the citation formatter in `src/extras.ts` and structured data in `scripts/pages.mjs` in sync when adding a new venue or paper type.

The preview and download links use the same versioned PDF in `public/cv/`. Keep it byte-for-byte identical to the supplied document. For a replacement, use a new filename containing the first 12 digits of its SHA-256 hash. Update `file` in `src/ui.ts` and the compatibility redirects in `vercel.json`.

## Vercel deployment

1. Import the GitHub repository as a new project, select the Vite preset and choose Node 24.
2. Use the repository root, `npm ci`, `npm run build` and output directory `dist`. Keep `vercel.json` so clean URLs resolve to the generated pages. The build includes a custom 404.
3. Set `SITE_URL` to the public HTTPS origin without a trailing slash or path. Otherwise the generator uses Vercel’s production hostname when available and defaults to the local preview origin. Rebuild when changing domains.
4. Deploy and open `/recruiter`, `/research/aquascan`, `/cv` and `/sitemap.xml` directly. Verify the CV preview and download and a missing route.
5. For another static host, map extensionless paths to their matching HTML files and use `404.html` for missing pages. Serve at the root of the domain.

### Contact form

The default form validates input and prepares a draft in the visitor’s email client. The visitor sends the message. The email and LinkedIn links work independently.

For direct delivery on Vercel, set the server variables `RESEND_API_KEY` and `CONTACT_FROM` using a verified sender. Set `VITE_CONTACT_API=true` and rebuild. The recipient comes from `profile.email`. Never put a key in a public Vite variable. See `.env.example`.

The endpoint checks input, origin, length, a honeypot and a per-instance submission limit. For sustained public traffic, configure persistent rate limiting at the hosting layer. If delivery cannot be confirmed, the form offers a mail draft. Vite preview alone does not run Vercel functions.

## Research and assets

- [Astronomy Engine](https://github.com/cosinekitty/astronomy) by Don Cross calculates the apparent positions, lunar phase and solar events locally. [MIT license](public/licenses/astronomy-engine.txt)
- The Moon uses the [CGI Moon Kit](https://science.nasa.gov/svs/cgi-moon-kit/) color map (lroc_color_poles_1k.jpg). Credit to NASA's Scientific Visualization Studio, Ernie Wright, NASA/GSFC/Arizona State University.

- [AquaScan, IEEE UEMCON 2026](https://doi.org/10.1109/UEMCON70256.2026.11775526) and [shrimp detection, IEEE UEMCON 2026](https://doi.org/10.1109/UEMCON70256.2026.11775546) link to their publication records. The AquaScan author manuscript, a copy of the presentation without speaker notes, rendered slides and a text preview and the shrimp progress slides are in `public/research/`. The later measurement manuscript and the joint conference study share one shrimp entry.
- [Horse Whinny, Close, A.wav](https://freesound.org/people/InspectorJ/sounds/419231/) by InspectorJ (www.jshaw.co.uk) of Freesound.org. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The MP3 preview plays with a slight variation in pitch and speed.
- The terrain, horse, rider, buildings, flags, demo illustrations, logo, cursor and synthesized audio are original to this project. The share image and fallback image are renders of the site and its scene.
- Fonts are bundled locally. See [third-party notices](public/licenses) for Three.js, Cannon ES, Lucide, PDF.js, Fraunces, Bitter, Rye and Geist. The respective authors retain rights to their contributions.
- [Test and performance report](docs/TESTING.md) · [Phone view](docs/mobile.png) · [Riding](docs/riding.png) · [Mobile controls](docs/mobile-riding.png) · [Night](docs/night.png) · [Research](docs/research.png) · [CV preview](docs/mobile-cv.png)
