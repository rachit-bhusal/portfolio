# December 14, 2026 · The rider and the lasso

## Portrait and navigation

| [Homepage](home.png) | [Opening greeting](greeting.png) |
| --- | --- |
| ![The horse and rider at golden hour](home.png) | ![Greeting with the lifted hat](greeting.png) |
| [Rider close-up](face.png) | [Hair under the hat](hair.png) |
| ![Rider and scarf](face.png) | ![Hair and the hand at the brim](hair.png) |
| [Horse and saddle](tack.png) | [Exploration without a lasso](exploring.png) |
| ![Saddle and tack](tack.png) | ![Research hovered in exploration](exploring.png) |
| [Idle swing](swing.png) | [Catching Research](catch.png) |
| ![Idle swing](swing.png) | ![Caught label](catch.png) |

[Developer hat](brand.png) · [Logo greeting](howdy.png) · [Mobile homepage](phone-home.png) · [Mobile greeting](phone-howdy.png)

![Hat logo](brand.png) ![Handwritten greeting](howdy.png)

<img src="phone-home.png" width="260" alt="Mobile homepage"> <img src="phone-howdy.png" width="260" alt="Tapping the hat on mobile">

The three-dimensional portrait is a stylized interpretation of the supplied photo. Facial resemblance and fine contact between the moving hand, hat and hair are visual judgments. The model uses one procedural mesh and a 52-bone skeleton. The opening view draws 45,214 triangles for the horse and rider. The riding view draws 32,026 from the same geometry. This avoids fetching a second model. A small generated normal and roughness map adds surface texture. The rope projects the hand into a two-dimensional canvas. Its constrained trailing segments, shaped loop and lettering mask simulate a catch on the interface.

## Preview gallery

| [Idle swing](swing.png) | [Catching Research](catch.png) | [Summer countryside](summer.png) |
| --- | --- | --- |
| ![Cowboy swinging the lasso](swing.png) | ![Rope from wrist to text](catch.png) | ![Summer in Arkansas](summer.png) |
| [Autumn hills](fall.png) | [Winter snowfall](snow.png) | [Thunderstorm](rain.png) |
| ![Autumn at golden hour](fall.png) | ![Snow over the countryside](snow.png) | ![Spring storm](rain.png) |
| [New York at night](city.png) | [Nepal and the macaques](temple.png) | [Mobile menu](menu.png) |
| ![Manhattan skyline](city.png) | ![Temple courtyard](temple.png) | <img src="menu.png" width="145" alt="Mobile menu"> |

[Summer on the trail](meadow.png) · [Arkansas Tech](campus.png) · [Automatic winter night](lasso-idle.png) · [Night catch](lasso-research.png)

## Performance sample

Windows Chrome on Intel UHD Graphics 630, ANGLE D3D11. Run `node tests/profile.mjs` with the production preview on port 4173. The script selects High at 1440 × 900 and measures 3.2 seconds of rendered frames per scene. The earlier samples are from the previous seasonal release. Both runs used simulated winter weather. The new opening sample includes the end of the greeting and the first idle swing.

| Scene | FPS before → after | Average frame ms before → after | 95th percentile ms before → after | Draw calls before → after |
| --- | --- | --- | --- | --- |
| Opening scene | 53.9 → 55.4 | 18.6 → 18.1 | 21.9 → 21.6 | 12.6 → 13.5 |
| Stationary on horseback | 61.3 → 61.8 | 16.3 → 16.2 | 19.8 → 19.0 | 38.6 → 38.4 |
| Automatic ride toward the library | 61.9 → 63.3 | 16.2 → 15.8 | 22.5 → 21.7 | 40.6 → 39.8 |

The new adaptive drawing buffers were 1137 × 710, 1238 × 773 and 1238 × 773. The moving sample averaged about 139,400 triangles, 319 active WebGL buffers and 45.8 MiB of JavaScript heap. These short runs vary with GPU load and garbage collection. They cannot establish sustained performance or predict frame rates on a physical phone.

## Reproducible tests

1. Run `npm run lint`, `npm run build`, and `npm run preview`.
2. Run `npm test`. The riding simulation runs all 324 origin and destination pairs, plus 90 departures after steering off the road. It also checks jumping, gait transitions, pivots, reverse, terrain contacts, camera lock, physical props and reset behavior. Two seconds on flat ground covered 11.28 m at canter and 17.98 m with Shift. End speeds measured 6.97 and 11.11 m/s.
3. The browser suite visits the 18 map stops and checks the route overlay, automatic travel, keyboard input, accessible content, the six research entries, contact validation and mail draft, PDF canvas, zoom, simulated print handoff, download, reduced motion and WebGL fallback. The contact tests mock the mail provider.
4. Run `node tests/controls.mjs` to check H playback and cooldown, speed changes on Shift release, travel prompts, route persistence, cancellation and simultaneous touch inputs. Chrome emulates 390 × 844 and 844 × 390 touch screens on the desktop GPU. Physical phones and Safari require separate testing.

5. Run `node tests/environment.mjs` for the calendar boundaries, 280 settings combinations, 28 season and weather pairs in Chrome, persistence, automatic reset, lightning switch, reduced motion, all nine lasso targets and rapid retargeting. It records the canvas drawing commands and Web Audio buffer starts. The test checks label centering within 4 CSS pixels. The rope origin is the projected grip on the wrist bone, inspected in the swing and catch images. This test does not measure perceived sound quality.
6. Run `node tests/wildlife.mjs` to simulate 45 seconds near all six macaques at 30, 60 and 120 Hz, varying rider speed, position and neighs. At 60 Hz the largest measured joint change fell from 82.8° to 10.9° per frame. The largest body turn fell from 32.6° to 4.6°.
7. Run `node tests/previews.mjs` to check header spacing at ten viewport widths from 320 to 1920 pixels, start a ride during the idle rope animation and refresh the gallery. Screenshots show individual frames. The articulated animals use procedural animation and bounded paths. Exhaustive checks of foot contact, clipping, wildlife motion and all season transitions require additional visual review.

8. Run `node tests/portrait.mjs` to capture the greeting, hair, tack, logo, lasso and mobile screenshots. The test checks for browser errors, header overlaps, navigation audio in exploration, disposal of the canvas, remounting on return home and mobile destination selection.
9. Run `node tests/branding.mjs` to refresh the link preview and fallback renders from Chrome. Rebuild the site to include the new images.

[World map](map.png) · [Riding](riding.png) · [Gaits and jump](gaits.png) · [Portrait](touch-390.png) · [Landscape](touch-844.png) · [CV](mobile-cv.png)
