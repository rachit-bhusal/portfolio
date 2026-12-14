# December 14, 2026 · Trail and portfolio checks

## Performance sample

Windows Chrome on Intel UHD Graphics 630, ANGLE D3D11. Run `node tests/profile.mjs` with the production preview on port 4173. The script selects High at 1440 × 900 and measures 3.2 seconds of rendered frames per scene. The camera, scenery and route changed between builds. Resolution adapts to frame time even on High.

| Scene | FPS before → after | Average frame ms before → after | 95th percentile ms before → after | Draw calls before → after |
| --- | --- | --- | --- | --- |
| Opening scene | 62.2 → 68.2 | 16.1 → 14.7 | 19.6 → 16.4 | 8.2 → 8.2 |
| Stationary on horseback | 67.5 → 80.8 | 14.8 → 12.4 | 18.6 → 14.1 | 39.8 → 32.1 |
| Automatic ride toward the library | 56.5 → 80.7 | 17.7 → 12.4 | 31.0 → 15.8 | 39.8 → 34.1 |

The earlier drawing buffers measured 1389 × 868, 1440 × 900 and 1288 × 805 respectively. All three later samples used 1440 × 900. The moving sample increased from roughly 88,600 to 107,700 triangles per frame. Active WebGL buffer counts fell from 278 to 210. JavaScript heap snapshots measured 40.0 and 41.2 MiB. These short samples vary with GPU load, scene content and garbage collection. They cannot establish sustained device performance.

## Reproducible tests

1. Run `npm run lint`, `npm run build`, and `npm run preview`.
2. Run `npm test`. The riding simulation runs all 324 origin and destination pairs, plus 90 departures after steering off the road. It also checks jumping, gait transitions, pivots, reverse, terrain contacts, camera lock, physical props and reset behavior. Two seconds on flat ground covered 11.28 m at canter and 17.98 m with Shift. End speeds measured 6.97 and 11.11 m/s.
3. The browser suite visits the 18 map stops and checks the route overlay, automatic travel, keyboard input, accessible content, the six research entries, contact validation and mail draft, PDF canvas, zoom, simulated print handoff, download, reduced motion and WebGL fallback. The contact tests mock the mail provider.
4. Run `node tests/controls.mjs` to check H playback and cooldown, speed changes on Shift release, travel prompts, route persistence, cancellation and simultaneous touch inputs. Chrome emulates 390 × 844 and 844 × 390 touch screens on the desktop GPU. Physical phones and Safari require separate testing.

[World map](map.png) · [Riding](riding.png) · [Gaits and jump](gaits.png) · [Portrait](touch-390.png) · [Landscape](touch-844.png) · [CV](mobile-cv.png)
