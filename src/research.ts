import { studies, type Study } from './profile.ts'
import { btn, icon } from './icons.ts'
const tabs = ['Overview', 'Projects', 'Papers', 'Presentations', 'Conferences', 'Interactive demos']
const docs: Record<string, [string, string, string][]> = {
  aquascan: [
    ['paper', 'AquaScan · Author manuscript', 'aquascan-paper.pdf'],
    ['slides', 'IEEE UEMCON 2026 · AquaScan', 'aquascan-talk.pptx'],
  ],
  'shrimp-counting': [
    ['slides', 'Earlier progress talk · Adaptive water gating', 'shrimp-progress.pdf'],
  ],
}
const row = (p: Study, sub = p.status) =>
  `<a class="row" href="/research/${p.slug}" data-page="research/${p.slug}"><span>0${studies.indexOf(p) + 1}</span><div><strong>${p.name}</strong><small>${sub}</small></div>${icon('right')}</a>`
function resources(p: Study, kind = '') {
  return (docs[p.slug] ?? [])
    .filter(([k]) => !kind || k === kind)
    .map(
      ([k, title, file]) =>
        `<div class="resource"><strong>${title}</strong><div><button class="textlink" data-preview="${file}" aria-expanded="false">${file.endsWith('pptx') ? 'Preview slides' : 'Preview PDF'} ${icon('down', 16)}</button> <a class="textlink" href="/research/${file}" download>Download ${k === 'paper' ? 'PDF' : 'slides'} ${icon('download', 16)}</a></div><div class="reader"></div></div>`,
    )
    .join('')
}
function source(p: Study) {
  return p.doi
    ? `<a class="textlink" href="https://doi.org/${p.doi}">View paper on IEEE Xplore ${icon('out', 16)}</a> <button class="cite" data-cite="${p.slug}">Copy BibTeX</button>`
    : ''
}
const summary = (p: Study) =>
  `<p class="kicker">${p.status}</p><h2>${p.title}</h2>${p.authors ? '<p class="authors">' + p.authors + '</p>' : ''}<p>${p.abstract}</p>`
const details = (p: Study) =>
  `<h3>My contribution</h3><p>${p.role}</p><h3>Method</h3><p>${p.method}</p>${p.dataset ? '<h3>Data</h3><p>' + p.dataset + '</p>' : ''}${p.result ? '<h3>Findings</h3><p>' + p.result + '</p>' : ''}<p class="stack">${p.tools}</p>${source(p)}`
const demo = (p: Study) => `<div class="demo" data-study="${p.slug}"></div>`
export function paper(p: Study) {
  return `<article class="paper">${summary(p)}${demo(p)}${details(p)}${p.related ? `<details><summary>Earlier IEEE paper · 2026 ${icon('down')}</summary>${summary(p.related)}${details(p.related)}</details>` : ''}${resources(p)}<a class="textlink" href="/research" data-page="research">All research ${icon('right', 17)}</a></article>`
}
function results(index: number, slug: string) {
  const list = studies.filter((p) => !slug || p.slug === slug)
  switch (index) {
    case 0:
      return (
        '<p>What can a phone photograph tell us about a fish? Which details survive when a wearable compresses a signal? Explore my work on those questions and the limits of the measurements.</p>' +
        list.map((p) => row(p)).join('')
      )
    case 1:
      return list.map((p) => row(p, p.abstract)).join('')
    case 2:
      return (
        list
          .filter((p) => p.slug !== 'pixelforensics')
          .map(
            (p) =>
              row(p, p.title + ' · ' + p.status) +
              resources(p, 'paper') +
              (p.related
                ? `<p>${p.related.title} · <a href="https://doi.org/${p.related.doi}">IEEE Xplore ↗</a></p>`
                : ''),
          )
          .join('') ||
        '<p>PixelForensics is in development. I’m designing the controlled image edits for this study.</p>'
      )
    case 3:
      return list.map((p) => resources(p, 'slides')).join('')
    case 4:
      return list
        .filter((p) => p.doi || p.related?.doi)
        .map(
          (p) =>
            row(p, 'IEEE UEMCON 2026 · IBM Headquarters, Armonk, New York · ' + (p.related ?? p).title) +
            (p.slug === 'aquascan'
              ? '<h3>Research Symposium</h3><p>At Southern Arkansas University in Magnolia, I presented an AquaScan poster on mobile fish disease classification and AI-assisted guidance.</p>'
              : ''),
        )
        .join('')
    default:
      return list.map((p) => `<h3>${p.name}</h3>${demo(p)}`).join('')
  }
}
export function library() {
  return `<div class="library"><p class="kicker">Research &amp; Innovation Center</p><div class="switches" role="group" aria-label="Research materials">${tabs.map((t, i) => `<button data-tab="${i}" aria-pressed="${!i}">${t}</button>`).join('')}</div><label>Research area<select aria-label="Research area"><option value="">All four areas</option>${studies.map((p) => `<option value="${p.slug}">${p.name}</option>`).join('')}</select></label><div class="results">${results(0, '')}</div></div>`
}
export function bindLibrary(el: HTMLElement, activate: () => void) {
  const select = el.querySelector('select')!
  const buttons = el.querySelectorAll<HTMLButtonElement>('[data-tab]')
  let tab = 0
  function render() {
    let html = results(tab, select.value)
    if (!html) {
      tab = 0
      html = results(tab, select.value)
    }
    buttons.forEach((b, i) => {
      b.hidden = (i === 3 || i === 4) && !results(i, select.value)
      b.setAttribute('aria-pressed', String(i === tab))
    })
    el.querySelector('.results')!.innerHTML = html
    activate()
  }
  select.onchange = render
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        tab = i
        render()
      }),
  )
}
export async function preview(b: HTMLButtonElement) {
  const box = b.closest('.resource')!.querySelector<HTMLElement>('.reader')!
  const file = b.dataset.preview!
  const open = !box.children.length
  b.setAttribute('aria-expanded', String(open))
  if (!open) {
    box.replaceChildren()
    return
  }
  const deck = file.endsWith('.pptx')
  box.innerHTML = `<div class="viewer"><div class="bar">${btn('prev', 'Previous page', 'back')}<output></output>${btn('next', 'Next page', 'right')}${btn('minus', 'Zoom out')}<span>100%</span>${btn('plus', 'Zoom in')}${btn('full', 'Fullscreen preview', 'expand')}</div><div class="pages"></div></div>`
  const target = box.querySelector<HTMLElement>('.viewer')!
  try {
    if (!deck) {
      const { viewer } = await import('./viewer')
      if (target.isConnected) viewer(target, '/research/' + file)
      return
    }
    const slides: string[][] = await (await fetch('/research/aquascan-talk.json')).json()
    const page = target.querySelector<HTMLElement>('.pages')!
    let i = 0,
      scale = 1
    function draw() {
      target.querySelector('output')!.textContent = i + 1 + ' / ' + slides.length
      target.querySelector('span')!.textContent = Math.round(scale * 100) + '%'
      page.style.fontSize = scale + 'rem'
      const slide = document.createElement('img')
      slide.src = '/research/slides/slide-' + (i + 1) + '.png'
      slide.alt = slides[i][0]
      slide.style.cssText = 'width:' + scale * 100 + '%;max-width:none;display:block;margin:auto'
      const transcript = document.createElement('details')
      const title = document.createElement('summary')
      title.textContent = 'Read slide text'
      transcript.append(
        title,
        ...slides[i].map((text, j) => {
          const line = document.createElement(j ? 'div' : 'strong')
          line.textContent = text
          return line
        }),
      )
      page.replaceChildren(slide, transcript)
      page.scrollTo(0, 0)
    }
    target.onclick = async (e) => {
      const a = (e.target as Element).closest('button')?.dataset.action
      if (a === 'full') {
        if (document.fullscreenElement) await document.exitFullscreen()
        else if (document.fullscreenEnabled) await target.requestFullscreen()
        else target.classList.toggle('big')
        return
      }
      if (a === 'next' || a === 'prev')
        i = Math.min(slides.length - 1, Math.max(0, i + (a === 'next' ? 1 : -1)))
      if (a === 'plus' || a === 'minus')
        scale = Math.min(2.5, Math.max(0.75, scale + (a === 'plus' ? 0.25 : -0.25)))
      draw()
    }
    draw()
  } catch {
    if (target.isConnected)
      target.textContent = 'Couldn’t load the preview. The download is available above.'
  }
}
