# Release checks

Tested December 12, 2026 in local Chrome on Windows with Node 24, Vite production preview, Playwright and Intel UHD Graphics 630. The HTML was served locally. Production hosting, network latency and physical mobile performance can change the results.

## Measurements

| Check | Observed result |
| --- | --- |
| Recruiter Mode, Lighthouse 13.8 mobile profile | Performance 99, accessibility 100, SEO 100 |
| First and largest contentful paint | 0.8 s and 0.8 s |
| Cumulative layout shift | 0.030 |
| Total blocking time | 130 ms |
| Island, 1440 × 900 | 60.2 rendered frames per second |
| Island, emulated touch viewport 390 × 844 | 60.0 rendered frames per second |
| Chase camera at rest, 1440 × 900 | 60.2 rendered frames per second |
| Driving between districts, 1440 × 900 | 52.1 rendered frames per second |
| Initial shared JS / CSS | 23.1 KB / 8.3 KB gzip |
| On-demand 3D module | 154.7 KB gzip across the world, shared geometry and Three.js core modules |
| Driving additions | 30.7 KB gzip for the two outlying districts and rigid-body physics |
| On-demand viewer | 134.2 KB gzip plus a separate 1.27 MB minified worker |

Each sample counts animation intervals containing WebGL clear calls over three seconds on the same desktop GPU. The moving sample starts during the automatic trip from Student Council to the software district. Frame rates are short local measurements. Lighthouse used default throttling on the recruiter page. Its direct route skips the world bundle.

## Passed

- TypeScript, production build, lint and the Playwright suite. No unexpected console errors, uncaught exceptions or failed local requests in the normal desktop and touch runs.
- All 256 start and destination combinations reached the expected stop in simulation. Chrome exercised the map, 16 destinations including Home, inter-island driving, route cancellation, reverse, reset, all five camera selections, emulated touch steering, mobile map zoom, lighting, sound and graphics controls.
- The rigid-body test checks sleeping, a cone rotating on impact, a sliding cardboard box, a collapsing crate stack, misplaced object recovery and world reset. The driving test covers manual takeover, steering and handbrake drift.
- Inspected the flag textures, the car from front, side and rear, day and night lighting, HUD, map and slope. Checked that the award text is confined to the CV page and each document contains one entry.
- Reduced-motion entry and an explicit WebGL failure test. The fallback opened the HTML portfolio. The intentionally disabled context was tested separately.
- All six study routes, both publication links against stored DOIs, fish selection, the range controls and the neural simulation pause control.
- Client validation and email draft creation. The API test covered the spam trap, input limits, unavailable credentials, rate limiting and mocked delivery and failure. No live email was sent.
- Both PDF downloads, PDF.js rendering, zoom, edition switching, fullscreen and assembling two academic pages for print. The test intercepted the print call before any operating-system print dialog.
- The 16 sitemap URLs returned professional HTML and parseable structured data. The two IEEE entries carry ScholarlyArticle metadata.
- Axe WCAG A and AA rule subsets found no violations on the home, driving, map, recruiter and AquaScan views in the recorded run. Automated results do not establish complete manual accessibility conformance.
- Both TeX sources compiled locally with Tectonic. The PDFs contain one and two pages respectively, with extractable text and embedded contact links. Both DOI links are present in the academic edition. The Overleaf archives contain the corresponding standalone sources. Word layouts were inspected with docx-preview in Chrome because the bundled LibreOffice renderer was unavailable. Native Word and the hosted Overleaf service were not tested.

## Scope and evidence

Both CV editions retain the supplied two-column layout. The council title and responsibilities come from Rachit’s brief. Term dates were unavailable and are omitted. The portfolio does not redistribute unpublished manuscripts or datasets.

The car uses a constrained driving model with a kinematic collider, sampled terrain, a fixed 100 Hz update and adaptive collision substeps. Cannon ES simulates the loose objects. The lightweight barriers can topple and separate. The environment uses simplified collision shapes, a procedural reflection texture and projected contact shadows. This is a stylized simulation. Research interactions illustrate methods without running trained models. Physical iOS and Android devices, Safari, native Word, hosted Overleaf, a live mail provider and production hosting were outside these checks.

## Screenshots

[Desktop](desktop.png) · [Mobile](mobile.png) · [Driving](driving.png) · [Route](route.png) · [Map](map.png) · [Touch controls](mobile-driving.png) · [Phone map](mobile-map.png) · [Night](night.png) · [Recruiter](recruiter.png) · [Mobile recruiter](mobile-recruiter.png) · [Research](research.png) · [Mobile CV](mobile-cv.png)
