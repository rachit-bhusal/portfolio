# Release checks

Tested December 12, 2026 in local Chrome on Windows with Node 24, Vite production preview, Playwright and Intel UHD Graphics 630. The HTML was served locally. Production hosting, network latency and physical mobile performance can change the results.

## Measurements

| Check | Observed result |
| --- | --- |
| Recruiter Mode, Lighthouse 13.8 mobile profile | Performance 99, accessibility 100, SEO 100 |
| First and largest contentful paint | 0.8 s and 0.8 s |
| Cumulative layout shift | 0.033 |
| Total blocking time | 110 ms |
| Island, 1440 × 900 | 60.2 rendered frames per second |
| Island, emulated touch viewport 390 × 844 | 59.9 rendered frames per second |
| Initial shared JS / CSS | 16.3 KB / 5.7 KB gzip |
| On-demand 3D module | 143.3 KB gzip, 560 KB minified |
| On-demand viewer | 134.2 KB gzip plus a separate 1.27 MB minified worker |

The frame samples count animation intervals containing WebGL clear calls over three seconds on the idle island after warmup. Both sizes used the same desktop GPU. This is a short application redraw sample, not a sustained device benchmark. Lighthouse was run on the local recruiter page with default throttling. The build warns that the 3D chunk exceeds 500 KB before gzip. The browser test confirms that direct recruiter visits skip it.

## Passed

- TypeScript, production build, lint and the Playwright suite. No unexpected console errors, uncaught exceptions or failed local requests in the normal desktop and touch runs.
- Eight map destinations, keyboard movement and reset, touch joystick using emulated touch events, environment controls, muted sound toggle and graphics menu.
- Reduced-motion entry and an explicit WebGL failure test. The fallback opened the HTML portfolio. The intentionally disabled context was tested separately.
- All six study routes, both publication links against stored DOIs, fish selection, the range controls and the neural simulation pause control.
- Client validation and email draft creation. The API test covered the spam trap, input limits, unavailable credentials, rate limiting and mocked delivery and failure. No live email was sent.
- Both PDF downloads, PDF.js rendering, zoom, edition switching, fullscreen and assembling two academic pages for print. The test intercepted the print call before any operating-system print dialog.
- The 16 sitemap URLs returned professional HTML and parseable structured data. The two IEEE entries carry ScholarlyArticle metadata.
- Axe WCAG A and AA rule subsets found no violations on the home, recruiter and AquaScan pages in the recorded run. Automated results do not establish complete manual accessibility conformance.
- Both TeX sources compiled locally with Tectonic. The PDFs contain one and two pages respectively, with extractable text and embedded contact links. Both DOI links are present in the academic edition. The Overleaf archives contain the corresponding standalone sources. Word layouts were inspected with docx-preview in Chrome because the bundled LibreOffice renderer was unavailable. Native Word and the hosted Overleaf service were not tested.

## Scope and evidence

The two-column layout follows the supplied CV. Its reading order may vary across applicant tracking systems. The newer résumé supplied the work periods, and the latest brief supplied the degree completion month, award and YoungInnovations role. No unsupported dates or client achievements were added to that role. The peer-review disposition of the wearable compression manuscript could not be established. Conference award photographs and a certificate were unavailable.

The world uses simplified colliders and a shared landmark for professional experience. Individual employers and institutions open as expandable records. The research interactions are illustrations. No models, private manuscripts or datasets are served. No physical iOS or Android device, Safari, external mail provider or live Vercel deployment was tested.

## Screenshots

[Desktop](desktop.png) · [Mobile](mobile.png) · [Rover](driving.png) · [Night](night.png) · [Recruiter](recruiter.png) · [Mobile recruiter](mobile-recruiter.png) · [Research](research.png) · [Mobile CV](mobile-cv.png)

