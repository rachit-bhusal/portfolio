import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { home, flat, name, sections } from '../src/ui.ts'
import { studies, profile } from '../src/profile.ts'
const src = readFileSync('dist/index.html', 'utf8')
const base = (
  process.env.SITE_URL || 'https://' + (process.env.VERCEL_PROJECT_PRODUCTION_URL || 'localhost:4173')
)
  .replace(/\/$/, '')
  .replace('https://localhost', 'http://localhost')
const pages = ['', 'recruiter', ...sections, ...studies.map((p) => 'research/' + p.slug), '404']
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.role,
  url: base,
  sameAs: [profile.linkedin, profile.github],
  affiliation: { '@type': 'CollegeOrUniversity', name: 'Arkansas Tech University' },
}
mkdirSync('dist/research', { recursive: true })
for (const id of pages) {
  const study = studies.find((p) => 'research/' + p.slug === id)
  const meta = study?.doi
    ? {
        '@context': 'https://schema.org',
        '@type': 'ScholarlyArticle',
        name: study.title,
        datePublished: String(study.year),
        url: 'https://doi.org/' + study.doi,
        author: study.authors.split(', ').map((name) => ({ '@type': 'Person', name })),
      }
    : person
  const title = escape(
    study
      ? study.title + ' | Rachit Bhusal'
      : id
        ? name(id) + ' | Rachit Bhusal'
        : profile.name + ' | ' + profile.role,
  )
  const desc = escape(
    study?.abstract ??
      'Explore Rachit Bhusal’s journey from Nepal to Arkansas, software engineering experience, AquaScan, computer vision research and academic CV.',
  )
  const url = base + '/' + id
  const seo = `<meta name="description" content="${desc}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:image" content="${base}/share.png"><meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="${url}"><script type="application/ld+json">${JSON.stringify(meta)}</script>`
  const markup = id
    ? flat(id)
    : home() + '<noscript><a href="/recruiter">Open the full HTML profile</a></noscript>'
  const page = src
    .replace(/<title>.*?<\/title>/, '<title>' + title + '</title>' + seo)
    .replace('<div id="app"><!--page--></div>', '<div id="app">' + markup + '</div>')
  if (!page.includes('class="brand"')) throw Error('Missing generated page ' + id)
  writeFileSync('dist/' + (id || 'index') + '.html', page)
}
writeFileSync(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    pages
      .slice(0, -1)
      .map((id) => '<url><loc>' + base + '/' + id + '</loc></url>')
      .join('') +
    '</urlset>',
)
writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + base + '/sitemap.xml\n')
