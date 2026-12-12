# Rachit Bhusal

An illustrated, drivable portfolio about software engineering in Nepal, graduate research in Arkansas and an IEEE presentation in New York.

![Explore Mode](docs/desktop.png)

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

With the preview running on port 4173, run `npm test` in another terminal. The suite uses an installed Chrome browser. Set `BASE_URL` to override the local address or `CHROME_CHANNEL` to select another installed Chromium channel. Use the default email-draft configuration for browser tests. The separate API tests mock the mail service and send no email. The browser suite updates the PNG files in `docs`.

## Explore

The floating navigation and landmark pins start an automatic drive. Follow the turquoise arrows, or take the wheel at any time. The world map also offers immediate travel. The compact map follows the car and the large map remembers visited locations for this session.

| Control | Action |
| --- | --- |
| W / S, Up / Down | Accelerate, brake, then reverse |
| A / D, Left / Right | Steer |
| Space | Handbrake |
| E | Open a nearby stop |
| M | Toggle the world map |
| C | Cycle Chase, Isometric, Cinematic, Orbit and Top down |
| Drag / scroll | Orbit and adjust camera distance |
| N / L | Change time of day / toggle headlights |
| F | Fullscreen when available |
| R / Escape | Reset car / close panel or return home |

On touchscreens the joystick steers and drives. Hold the plus or minus pedal for throttle or braking and P for the handbrake. Open the menu to pick a destination. Settings include camera distance, camera reset, world reset and Auto, Low, Medium and High graphics. Sound starts muted.

![Driving with route guidance](docs/route.png)

- Open the terminal and enter `help`. Try the greeting beside Rachit’s name.
- Use [/recruiter](./docs/recruiter.png) for a conventional overview without the 3D bundle. The production build emits standalone HTML for all professional sections, including each paper. Reduced motion skips automatic journeys. Without WebGL, the island becomes a still image and Explore opens the HTML profile.

## Edit the portfolio

| File | Contents |
| --- | --- |
| `src/profile.ts` | Work history, contact details, education, technology groups and research records |
| `src/ui.ts`, `src/navigation.ts`, `src/style.css`, `src/tour.css` | Shared HTML, responsive layout, navigable panels and landing page |
| `src/main.ts`, `src/extras.ts` | Controls, audio, routing, forms, terminal and citation actions |
| `src/lab.ts` | Educational simulations. These do not run trained models |
| `src/world/` | Procedural landmarks, car model, route graph, physics, camera, lighting and sound |
| `src/viewer.ts` | On-demand PDF.js viewer |
| `scripts/pages.mjs` | Static HTML, page metadata, canonical URLs, structured data, sitemap and robots |
| `public/cv/` | Completed résumé and academic CV with editable files |

The landmark list in `src/world/places.ts` provides the 3D coordinates, map markers and road stops. Its three connected loops share one graph for driving and route previews. Keep the stop on a traversable lane and the pin over the landmark. Add a corresponding panel in `src/ui.ts` and a permanent collision footprint in `src/world/drive.ts` for new buildings. For movable objects see `src/world/physics.ts`.

To add a study, append a record in `studies` with a unique slug. Use a DOI only for an identified publication. Supply a PDF URL only for a publicly shareable copy. For a study with a new methodology, add its illustration to `src/lab.ts`. The homepage and recruiter profile use the same records. Keep the citation formatter in `src/extras.ts` and structured data in `scripts/pages.mjs` in sync when adding a new venue or paper type.

The CV viewer reads `Rachit-Bhusal-Academic-CV.pdf` and `Rachit-Bhusal-Resume.pdf`. Replace them in place to update the viewer. Each ZIP contains a standalone `main.tex` for Overleaf with **XeLaTeX**. The Word files are independently editable. To rebuild all editions, edit `scripts/cv.py`, install python-docx and Tectonic, then run `python scripts/cv.py` from the project root. This overwrites the generated files. The website build uses the checked-in documents and needs no Python or TeX.

## Vercel deployment

1. Import the GitHub repository as a new project, select the Vite preset and choose Node 24.
2. Use the repository root, `npm ci`, `npm run build` and output directory `dist`. Keep `vercel.json` so clean URLs resolve to the generated pages. The build includes a custom 404.
3. Set `SITE_URL` to the public HTTPS origin without a trailing slash or path. Otherwise the generator uses Vercel’s production hostname when available and defaults to the local preview origin. Rebuild when changing domains.
4. Deploy and open `/recruiter`, `/research/aquascan`, `/cv` and `/sitemap.xml` directly. Verify both document downloads and a missing route.
5. For another static host, map extensionless paths to their matching HTML files and use `404.html` for missing pages. Serve at the root of the domain.

### Contact form

The default form validates input and prepares a draft in the visitor’s email client. The visitor sends the message. The email and LinkedIn links work independently.

For direct delivery on Vercel, set the server variables `RESEND_API_KEY` and `CONTACT_FROM` using a verified sender. Set `VITE_CONTACT_API=true` and rebuild. The recipient comes from `profile.email`. Never put a key in a public Vite variable. See `.env.example`.

The endpoint checks input, origin, length, a honeypot and a per-instance submission limit. For sustained public traffic, configure persistent rate limiting at the hosting layer. If delivery cannot be confirmed, the form offers a mail draft. Vite preview alone does not run Vercel functions.

## Research and assets

- [AquaScan, IEEE UEMCON 2026](https://doi.org/10.1109/UEMCON70256.2026.11775526) and [shrimp detection, IEEE UEMCON 2026](https://doi.org/10.1109/UEMCON70256.2026.11775546) link to their publication records. The conference papers and unpublished drafts are not redistributed.
- The islands, car, buildings, flags, demo illustrations, logo, cursor and synthesized chimes are original to this project. The share image and fallback image are renders of the site and its scene.
- Fonts are bundled locally. See [third-party notices](public/licenses) for Three.js, Cannon ES, Lucide, PDF.js, Bricolage Grotesque, Geist and IBM Plex Mono. The respective authors retain rights to their contributions.
- [Test and performance report](docs/TESTING.md) · [Phone view](docs/mobile.png) · [Driving](docs/driving.png) · [Night](docs/night.png) · [Research](docs/research.png) · [CV preview](docs/mobile-cv.png)

