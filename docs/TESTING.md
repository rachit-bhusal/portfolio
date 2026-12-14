# December 14, 2026 · Riding through the seasons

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

Windows Chrome on Intel UHD Graphics 630, ANGLE D3D11. Run `node tests/profile.mjs` with the production preview on port 4173. The script selects High at 1440 × 900 and measures 3.2 seconds of rendered frames per scene. The baseline is commit `9d3506a`. The updated build used simulated winter weather and the home sample includes the idle lasso. The scenes differ and rendering resolution adapts to frame time.

| Scene | FPS before → after | Average frame ms before → after | 95th percentile ms before → after | Draw calls before → after |
| --- | --- | --- | --- | --- |
| Opening scene | 61.4 → 53.9 | 16.3 → 18.6 | 21.2 → 21.9 | 8.2 → 12.6 |
| Stationary on horseback | 65.6 → 61.3 | 15.2 → 16.3 | 20.9 → 19.8 | 32.4 → 38.6 |
| Automatic ride toward the library | 64.5 → 61.9 | 15.5 → 16.2 | 23.7 → 22.5 | 34.6 → 40.6 |

The drawing buffers changed from 1389 × 868, 1440 × 900 and 1288 × 805 to 1137 × 710, 1187 × 742 and 1159 × 724. The moving sample increased from approximately 110,200 to 120,600 triangles per frame, 210 to 313 active WebGL buffers and 42.2 to 48.2 MiB of JavaScript heap. The sample predates the final pooled hoof ripples and macaque turn limits. Short samples vary with GPU load, scene content and garbage collection. They cannot establish sustained device performance.

## Reproducible tests

1. Run `npm run lint`, `npm run build`, and `npm run preview`.
2. Run `npm test`. The riding simulation runs all 324 origin and destination pairs, plus 90 departures after steering off the road. It also checks jumping, gait transitions, pivots, reverse, terrain contacts, camera lock, physical props and reset behavior. Two seconds on flat ground covered 11.28 m at canter and 17.98 m with Shift. End speeds measured 6.97 and 11.11 m/s.
3. The browser suite visits the 18 map stops and checks the route overlay, automatic travel, keyboard input, accessible content, the six research entries, contact validation and mail draft, PDF canvas, zoom, simulated print handoff, download, reduced motion and WebGL fallback. The contact tests mock the mail provider.
4. Run `node tests/controls.mjs` to check H playback and cooldown, speed changes on Shift release, travel prompts, route persistence, cancellation and simultaneous touch inputs. Chrome emulates 390 × 844 and 844 × 390 touch screens on the desktop GPU. Physical phones and Safari require separate testing.

5. Run `node tests/environment.mjs` for the calendar boundaries, 280 settings combinations, 28 season and weather pairs in Chrome, persistence, automatic reset, lightning switch, reduced motion, all nine lasso targets and rapid retargeting. It records the canvas drawing commands and Web Audio buffer starts. The test checks label centering within 4 CSS pixels. The rope origin is the projected wrist joint, inspected in the swing and catch images. This test does not measure perceived sound quality.
6. Run `node tests/wildlife.mjs` to simulate 45 seconds near all six macaques at 30, 60 and 120 Hz, varying rider speed, position and neighs. At 60 Hz the largest measured joint change fell from 82.8° to 10.9° per frame. The largest body turn fell from 32.6° to 4.6°.
7. Run `node tests/previews.mjs` to check header spacing at ten viewport widths from 320 to 1920 pixels, start a ride during the idle rope animation and refresh the gallery. Screenshots show individual frames. The articulated animals use procedural animation and bounded paths. Exhaustive checks of foot contact, clipping, wildlife motion and all season transitions require additional visual review.

[World map](map.png) · [Riding](riding.png) · [Gaits and jump](gaits.png) · [Portrait](touch-390.png) · [Landscape](touch-844.png) · [CV](mobile-cv.png)
