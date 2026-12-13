# Horseback portfolio checks

December 13, 2026 · Windows · Chrome via Playwright · Intel UHD Graphics 630, ANGLE D3D11 · Node 24 · Vite production preview.

## High graphics

Run `npm run build` and `npm run preview` on port 4173, then `node tests/profile.mjs` in another terminal. The benchmark uses the same 1440 × 900 viewport at device scale 1 and the same High selection on the previous release (0e70888) and the horseback build (d55f923). Each sample counts animation intervals with WebGL draw calls over 3.2 seconds. The guided journey starts from the entry point and heads toward the CV. Sampling begins half a second after selecting the destination. The opening and stationary scenes get 2.6 seconds to settle.

| View | FPS | Mean ms | 95th percentile ms | Draws/frame | Approx. triangles/frame | Drawing buffer at end |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Opening, previous | 60.0 | 16.66 | 20.9 | 50.6 | 51,773 | 1370 × 1108 |
| Opening, horseback | 65.3 | 15.32 | 17.9 | 8.2 | 41,665 | 1440 × 900 |
| Stationary, previous | 28.4 | 35.26 | 55.6 | 82.7 | 84,360 | 2015 × 1260 |
| Stationary, horseback | 71.2 | 14.04 | 16.4 | 39.8 | 78,369 | 1440 × 900 |
| Guided journey, previous | 22.2 | 45.12 | 89.7 | 113.5 | 111,767 | 2015 × 1260 |
| Guided journey, horseback | 60.3 | 16.57 | 24.9 | 40.1 | 88,120 | 1389 × 868 |

These are short local measurements. The journey averaged about 60 FPS with occasional slower frames. An earlier intermediate build averaged 50.3 FPS. The camera, visible scenery and rendering resolution changed between releases, so this comparison measures the complete experience. High now starts at native resolution on a 1× display and adjusts after 48-frame windows. The earlier High preset oversampled the whole riding view. The new renderer retains anti-aliasing, physical trail materials and a local 1024² shadow map on High. Static groups combine geometry, distant details pause, and the horse and rider share one skinned mesh. The world uses procedural geometry and small generated textures, with no downloaded GLB or texture pack to compress.

| View | JS heap, MiB | WebGL buffers | Programs | Textures |
| --- | ---: | ---: | ---: | ---: |
| Opening, previous → horseback | 21.9 → 27.6 | 171 → 30 | 18 → 6 | 16 → 13 |
| Stationary, previous → horseback | 23.3 → 35.7 | 317 → 179 | 20 → 17 | 21 → 20 |
| Guided journey, previous → horseback | 26.1 → 39.0 | 355 → 278 | 22 → 20 | 24 → 28 |

Heap and journey texture counts increased. The profile samples Chrome’s used JavaScript heap without forced collection. WebGL resource counts track creation minus deletion including shadow passes. They cannot establish total graphics memory in bytes or GPU execution time. Triangle estimates divide submitted vertices or indices by three and include instancing.

In a separate development-server check, entering and leaving the riding view nine times kept 182 buffers, 17 programs and 20 textures at samples 1, 5 and 9. After forced collection the heap measured 42.5, 42.8 and 42.9 MiB. This short check cannot exclude all long-session leaks.

## Functional coverage

- TypeScript, Vite production build, lint, contact API mocks, movement tests and Playwright. Run `npm test` with the preview running.
- All 256 start and destination combinations in simulation, plus all 16 trips from initial spawn. Also checked the route pairs against the full set of 211 fixed and generated collision shapes in the development build.
- Idle pose, camera reversal, angle lock and tracking recovery at simulated 30, 60 and 120 Hz. Pivot steps, gait sequence, contacts, landing, manual takeover, small movable objects, sleeping and recovery.
- Keyboard and emulated touch controls, camera selection, route previews, guided travel, map zoom, quick travel, opening-scene campus and rider selection, time of day, audio and graphics controls. Inspected layouts from 320 × 610 to 1440 × 900.
- Recruiter Mode, six research pages, citations, interactive studies, contact drafts, both document downloads, PDF preview, switching, zoom, fullscreen and print preparation. No live mail was sent.
- All 16 sitemap URLs had parseable structured data. Only the CV route contained the award text. The one-page résumé and two-page academic CV retained their editable editions.
- Reduced motion and a forced WebGL failure, including a portrait fallback. Axe tested WCAG A and AA rules on selected views. Automated checks cover only a subset of accessibility needs.

The rider is an original interpretation of the written description. The campus elevation follows the supplied image. Hooves use a sampled terrain height function with two-link inverse kinematics, and obstacles have simplified collision boundaries. The research visualizations illustrate methods without running trained models. Mobile tests used Chrome touch emulation on the desktop GPU. Physical phones, Safari, live hosting and a live mail provider were outside the test environment.

## Screenshots

[Opening](desktop.png) · [Phone](mobile.png) · [Campus](campus.png) · [Gait sequence](gaits.png) · [Ride](riding.png) · [Bridge](route.png) · [Map](map.png) · [Touch controls](mobile-riding.png) · [Phone map](mobile-map.png) · [Night](night.png) · [Recruiter](recruiter.png) · [Mobile recruiter](mobile-recruiter.png) · [Research](research.png) · [CV](mobile-cv.png)
