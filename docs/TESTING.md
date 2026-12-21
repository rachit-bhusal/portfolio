# Five stops on horseback

## Trails and map

The stable crossroads are about 21 m from the Research Center, 22 m from Nepal, 28 m from Arkansas Tech and 41 m from New York by road. The minimap, travel preview and horse use the same trail graph. Follow the west fork past the pond to find a [small camp](camp.png). On clear days, a gallop or a neigh can startle quail.

[Desktop map](map.png) · [Mobile map](mobile-map.png) · [Riding across the river](route.png)

## The five destinations

| Home Stable | Nepal | Arkansas Tech |
| --- | --- | --- |
| ![Wooden direction boards and tea table](stable.png) | ![Pashupatinath-inspired courtyard](courtyard.png) | ![Flag and campus](campus.png) |
| New York | Research Center | Home orbit |
| ![Brick office](office.png) | ![Four observation windows](center.png) | ![Home camera](orbit.png) |

[Rolling tumbleweed](tumbleweed.png) · [Research overview](areas.png) · [Interactive measurements](measure.png) · [Inspection and waveform](signals.png)

The flag shader pins the pole edge, varies the gust and flutter with time, and derives surface normals from the displaced cloth. Its depth pass uses the same displacement for shadows.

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

Windows Chrome on Intel UHD Graphics 630, ANGLE D3D11. Run `node tests/profile.mjs` with the production preview on port 4173. The script selects High at 1440 × 900 and measures 3.2 seconds of rendered frames per scene. Chrome used adaptive resolution. This run used one Chrome test window at a time.

| Scene | FPS | Average frame time (ms) | 95th percentile (ms) | Average draw calls | Render buffer |
| --- | ---: | ---: | ---: | ---: | --- |
| Opening scene | 61.3 | 16.3 | 21.8 | 19.2 | 1389 × 868 |
| Stationary on horseback | 48.7 | 20.5 | 24.5 | 44.9 | 1108 × 693 |
| Guided campus ride | 58.5 | 17.1 | 22.6 | 35.3 | 1108 × 693 |

Short runs vary with GPU load. Simultaneous browser tests on the same GPU produced much lower rates. Phone layouts and gestures were checked in Chrome touch emulation. Physical phone performance and Safari remain unmeasured.

## Weather and sound

Run `node tests/local-weather.mjs` with the production preview running. The test supplies a simulated device position and controlled weather responses to exercise permission denial, cancellation, coordinate rounding, manual overrides, service outages and music volume in Chrome at desktop and phone sizes. [Environment panel](weather.png) · [Signs at the trailhead](riding.png) · [Interstate marker](route.png)

## Reproducible tests

1. Run `npm run lint`, `npm run build`, and `npm run preview`.
2. Run `npm test`. The riding simulation verifies clearance along each trail and the route to camp. It runs all 25 origin and destination pairs, plus 90 departures after steering off the road. It also checks jumping, gait transitions, pivots, reverse, terrain contacts, camera lock, physical props and reset behavior. Two seconds on flat ground covered 11.28 m at canter and 17.98 m with Shift. End speeds measured 6.97 and 11.11 m/s.
3. The browser suite visits the five map stops and checks the route overlay, automatic travel, keyboard input, accessible content, the four research areas, contact validation and mail draft, PDF canvas, zoom, simulated print handoff, download, reduced motion and WebGL fallback. The contact tests mock the mail provider.
4. Run `node tests/controls.mjs` to check H playback and cooldown, speed changes on Shift release, travel prompts, route persistence, cancellation and simultaneous touch inputs. Chrome emulates 390 × 844 and 844 × 390 touch screens on the desktop GPU. Physical phones and Safari require separate testing.

5. Run `node tests/environment.mjs` for the calendar boundaries, 280 settings combinations, 28 season and weather pairs in Chrome, persistence, automatic reset, lightning switch, reduced motion, all eight lasso targets and rapid retargeting. It records the canvas drawing commands and Web Audio buffer starts. The test checks label centering within 4 CSS pixels. The rope origin is the projected grip on the wrist bone, inspected in the swing and catch images. This test does not measure perceived sound quality.
6. Run `node tests/wildlife.mjs` to simulate 45 seconds near all six macaques at 30, 60 and 120 Hz, varying rider speed, position and neighs. At 60 Hz the largest measured joint change fell from 82.8° to 10.9° per frame. The largest body turn fell from 32.6° to 4.6°.
7. Run `node tests/previews.mjs` to check header spacing at ten viewport widths from 320 to 1920 pixels, start a ride during the idle rope animation and refresh the gallery. Screenshots show individual frames. The articulated animals use procedural animation and bounded paths. Exhaustive checks of foot contact, clipping, wildlife motion and all season transitions require additional visual review.

8. Run `node tests/portrait.mjs` to capture the greeting, hair, tack, logo, lasso and mobile screenshots. The test checks for browser errors, header overlaps, navigation audio in exploration, disposal of the canvas, remounting on return home and mobile destination selection.
9. Run `node tests/branding.mjs` to refresh the link preview and fallback renders from Chrome. Rebuild the site to include the new images.

[World map](map.png) · [Riding](riding.png) · [Gaits and jump](gaits.png) · [Portrait](touch-390.png) · [Landscape](touch-844.png) · [CV](mobile-cv.png)

10. Run `node tests/center.mjs` for filtering, all six material views, demo controls, slides, transcripts, PDF navigation, fullscreen and direct access from desktop and touch layouts.
11. Run `node tests/landmarks.mjs` for frontal and angled views, exhibit clicks, GPU quality levels and weather checks. Both scripts write inspection images to `tmp/`.
