import { times } from './climate.ts'
import { icon, btn } from './icons.ts'
import {
  places,
  spawn,
  closest,
  distance,
  stopAt,
  tracks,
  trees,
  river,
  onBridge,
  proximity,
  type Point,
} from './world/places.ts'
import type { Rider } from './world/ride.ts'
const coords = ({ x, z }: Point) => x.toFixed(2) + ',' + z.toFixed(2)
const viewPoint = (p: Point) => [(p.x + 25) * 2 + '%', (p.z + 20) * 2.5 + '%']
const mountains = Array.from(
  { length: 12 },
  (_, i) =>
    `<g transform="translate(${i * 2.85 - 15} ${-17 + Math.sin(i * 3)})"><path d="M-2 1L0 -1.55L2 1Z" fill="#8e8a6a"/><path d="M-1 -.25L0 -1.55L1 -.25L.2 -.59L-.28 -.19Z" fill="#fff9e4"/></g>`,
).join('')
const atlas = (mini = false) => `<svg class="atlas" aria-hidden="true" viewBox="-25 -20 50 40">
<rect x="-42" y="-32" width="84" height="64" fill="#e8d2a8"/>
<ellipse rx="22" ry="18.5" stroke="#a89060" stroke-width=".14" fill="#dcdcaa"/>
<path d="M${Array.from({ length: 47 }, (_, i) => coords({ x: river(i - 23), z: i - 23 })).join('L')}" fill="none" stroke="#78a9af" stroke-width="1.99"/>
${mountains}
${tracks.map((path) => `<path d="M${path.map(coords).join('L')}" fill="none" stroke="#ab8050" stroke-width="1.1"/><path d="M${path.map(coords).join('L')}" stroke="#fff2cb" stroke-width=".78" fill="none"/>`).join('')}
${trees.map(([x, z]) => `<path transform="translate(${x} ${z})" d="M0 -.74L-.39 .27H.39Z" fill="#456249"/>`).join('')}
<path d="M6.7 0h3.6M6.7 -10.75l3.6 2.04M6.7 10.75l3.6 -2.04" stroke="#704732" stroke-width=".89"/>
<g fill="#493821" font-size=".88" font-weight="700" letter-spacing=".075" text-anchor="middle"><text y="-9.2">NEPAL</text><text x="-10.3" y="-1.55">STUDIOS</text><text x="13" y="-1.55">ATU</text><text y="9.5">RESEARCH</text><text x="14" y="-13">NEW YORK</text><text x="21" y="-15.7">N</text></g>
<path transform="translate(21 -14)" d="M0 -1.5L.22 -.22L1 0L.22 .22L0 1.5L-.22 .22L-1 0L-.22 -.22Z" fill="#823d2a"/>
<polyline class="route-line" stroke="#a7332e" stroke-width=".37" stroke-linejoin="round" fill="none"/>
${mini ? places.map((p) => `<circle cx="${p.x}" cy="${p.z}" r=".35" stroke="#fff" stroke-width=".12" fill="#183346"/>`).join('') : ''}
<g class="trail-marker"><circle class="pulse" r=".82" fill="white"/><path d="M0 .763L.56 -.65L0 -.36L-.56 -.65Z" fill="#982d27"/></g></svg>`
const mainIds = [
  'home',
  'about',
  'education',
  'experience',
  'research',
  'leadership',
  'skills',
  'cv',
  'contact',
]
export const titleFor = (s: string) =>
  s === 'cv'
    ? 'CV'
    : s === 'about'
      ? 'About'
      : s === 'research/aquascan'
        ? 'AquaScan'
        : s === 'research/shrimp-counting'
          ? 'Shrimp station'
          : s === 'new-york'
            ? 'New York'
            : s.charAt(0).toUpperCase() + s.slice(1)
export function dock() {
  return (
    '<nav class="dock" aria-label="Ride to a destination">' +
    mainIds
      .map((id, i) => {
        const p = places.find((a) => a.id === id)!
        return `<button style="--order:${i}" data-go="${id}" aria-label="${titleFor(id)}">${icon(p.icon, 18)}<span>${[...titleFor(id)].map((c) => '<i>' + c + '</i>').join('')}</span></button>`
      })
      .join('') +
    '</nav>'
  )
}
export const hud = () => `<div class="hud">
<div class="controls"><button class="pill navy" data-action="exit">${icon('back', 17)}Home</button>${btn('reset', 'Reset horse')}${btn('camera', 'Change camera · C')}${btn('lock', 'Lock camera · V')}${btn('guide', 'Riding guide', 'help')}</div>
<div class="district"><span id="bearing">N</span><div><small id="view">Trail</small><strong id="where">Riverside</strong></div></div>
<button id="map" data-action="map" aria-label="Open world map">${atlas(true)}<span>${icon('map', 15)} World map <kbd>M</kbd></span></button>
<div class="gait"><small id="clock">Golden hour</small><strong id="pace">Rest</strong></div>
<div id="padArea"></div><div id="stick" aria-label="Ride and turn" role="group"><i></i></div>
<div class="rider-keys"><button data-action="neigh" aria-label="Neigh"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" width="24" height="24"><path d="M7 27Q14 24 14 17L9 20Q3 21 4 16L11 8 10 3 16 6 20 3 20 7Q29 12 27 27ZM20 8Q26 14 24 26M12 11h2"/></svg>Neigh</button><button data-action="resetCamera" aria-label="Center camera">${icon('camera', 19)}Center</button><button data-key=" " aria-label="Jump">Jump</button><button data-key="shift" aria-label="Gallop">Gallop</button></div>
<div class="prompt"><button class="pill primary" id="near" hidden></button><button hidden class="circle" id="swap" aria-label="Next nearby destination">${icon('right')}</button></div>
</div>`
export const guide = () =>
  `<div class="guide">${[
    ['W / ↑', 'Ride forward'],
    ['Shift', 'Gallop while riding'],
    ['S / ↓', 'Slow down or back up'],
    ['A D / ← →', 'Steer'],
    ['Space', 'Jump'],
    ['R', 'Reset horse'],
    ['M', 'World map'],
    ['C', 'Change camera'],
    ['Drag / wheel', 'Orbit / zoom'],
    ['E', 'Interact'],
    ['H', 'Neigh'],
    ['Tab', 'Next nearby stop'],
    ['V', 'Lock camera angle'],
    ['N', 'Day, sunset or night'],
    ['F', 'Fullscreen'],
    ['Esc', 'Close or return home'],
  ]
    .map(([k, s]) => '<div><kbd>' + k + '</kbd> ' + s + '</div>')
    .join(
      '',
    )}</div><p>Ride or turn to take over a guided trip. On touchscreens, use the joystick and hold Gallop or enable continuous galloping in settings. Drag the scene to look around.</p><button class="pill navy" data-action="map">Choose destination</button>`
export const options = (id: string) =>
  `<button class="pill primary" data-go="${id}">${icon('route', 17)}Ride There</button><button class="pill secondary" data-guided="${id}">Guide Me</button><button class="pill secondary" data-fast="${id}">Fast Travel</button>${id === 'home' ? '' : `<button class="pill navy" data-page="${id}">View Information</button>`}`
export function worldMap() {
  return `<div class="maplayout"><div class="chart"><div class="maptools">${btn('less', 'Zoom out', 'minus')}${btn('more', 'Zoom in', 'plus')}<strong>Choose a stop</strong></div><div class="mapscroll"><div class="illustration">${atlas()}${places
    .map((p) => {
      const [x, y] = viewPoint(p)
      return `<button style="left:${x};top:${y}" data-pin="${p.id}" title="${p.name}" aria-label="${p.name}">${icon(p.icon, 17)}</button>`
    })
    .join(
      '',
    )}</div></div><div id="selected"></div></div><div class="stops">${places.map((p) => `<button data-pin="${p.id}">${icon(p.icon, 18)}${p.name}<small></small></button>`).join('')}</div></div>`
}
const explored = new Set<string>(['home'])
export function bindMap(box: HTMLElement, d?: Rider) {
  let zoom = 1
  const scroll = box.querySelector<HTMLElement>('.mapscroll')!
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
  const map = box.querySelector<HTMLElement>('.illustration')!,
    selected = box.querySelector<HTMLElement>('#selected')!
  const pos = d?.pos ?? spawn
  const lengths = new Map(
    places.map((p) => [
      p.id,
      roadPath(pos, stopAt(p)).reduce((sum, v, i, path) => sum + distance(v, i ? path[i - 1] : pos), 0) *
        2.82,
    ]),
  )
  const pins = [...box.querySelectorAll<HTMLElement>('[data-pin]')]
  function center(animate = false) {
    const button = map.querySelector<HTMLElement>('.chosen')!
    scroll.scrollTo({
      left: button.offsetLeft - scroll.clientWidth / 2,
      top: button.offsetTop - scroll.clientHeight / 2,
      behavior: animate && !reduced ? 'smooth' : 'instant',
    })
  }
  function choose(id: string, manual = false) {
    const p = places.find((p) => p.id === id)!
    for (const el of pins) {
      const a = places.find((q) => q.id === el.dataset.pin)!
      el.classList.toggle('chosen', a.id === id)
      el.classList.toggle('seen', explored.has(a.id))
      const small = el.querySelector('small')
      if (small)
        small.textContent = explored.has(a.id) ? 'Visited' : Math.round(lengths.get(a.id)!) + ' m'
    }
    center(manual)
    if (manual && box.scrollTop > 30) box.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
    selected.innerHTML = `<div><small>${p.district}</small><h3>${p.name}</h3></div>${options(p.id)}`
    map
      .querySelector('.route-line')!
      .setAttribute('points', [pos, ...roadPath(pos, stopAt(p))].map(coords).join(' '))
  }
  map
    .querySelector('.trail-marker')!
    .setAttribute(
      'transform',
      'translate(' + pos.x + ' ' + pos.z + ') rotate(' + (-(d?.angle ?? 0) * 180) / Math.PI + ')',
    )
  let start = 0,
    top = 0
  scroll.onpointerdown = (e) => {
    if (e.pointerType !== 'mouse' || (e.target as Element).closest('button')) return
    scroll.setPointerCapture(e.pointerId)
    start = e.clientX + scroll.scrollLeft
    top = e.clientY + scroll.scrollTop
  }
  scroll.onpointermove = (e) => {
    if (scroll.hasPointerCapture(e.pointerId)) {
      scroll.scrollLeft = start - e.clientX
      scroll.scrollTop = top - e.clientY
    }
  }
  choose(d?.target || closest(pos).id)
  box.querySelector<HTMLElement>('.maplayout')!.onclick = (e) => {
    const el = (e.target as Element).closest('button')
    if (el?.dataset.pin) choose(el.dataset.pin, true)
    if (['more', 'less'].includes(el?.dataset.action ?? '')) {
      zoom = Math.max(1, Math.min(2.5, zoom + (el?.dataset.action === 'more' ? 0.5 : -0.5)))
      map.style.width = Math.max(scroll.clientWidth, 810) * zoom + 'px'
      center()
      map.ontransitionend = () => center()
    }
  }
}
import { route as roadPath } from './world/places.ts'
export function dashboard(stage: HTMLElement) {
  const get = (id: string) => document.getElementById(id)!
  const where = get('where'),
    near = get('near'),
    bearing = get('bearing'),
    lock = document.querySelector<HTMLButtonElement>('[data-action=lock]')!
  let lastBearing = NaN,
    choice = '',
    nearby: typeof places = []
  const swap = get('swap')
  swap.onclick = () => {
    if (nearby.length)
      choice = nearby[(nearby.findIndex((p) => p.id === near.dataset.open) + 1) % nearby.length].id
  }
  const svg = stage.ownerDocument.querySelector<SVGSVGElement>('#map svg')!,
    arrow = svg.querySelector('.trail-marker')!,
    path = svg.querySelector('polyline')!
  const nav = [...document.querySelectorAll<HTMLElement>('.dock button')]
  const put = (el: HTMLElement, value: string) => {
    if (el.textContent !== value) el.textContent = value
  }
  function update(d: Rider, camera: string, time: number, on: boolean) {
    nearby = places
      .filter((p) => p.id !== 'home' && proximity(p, d.pos) < 2.67)
      .sort((a, b) => proximity(a, d.pos) - proximity(b, d.pos))
    if (!nearby.some((p) => p.id === choice)) choice = ''
    swap.hidden = !!d.target || nearby.length < 2
    const p = nearby.find((p) => p.id === choice) ?? nearby[0] ?? closest(d.pos),
      open = nearby.length > 0
    if (open) explored.add(p.id)
    const compass = ((Math.atan2(Math.sin(d.angle), -Math.cos(d.angle)) * 180) / Math.PI + 360) % 360
    put(get('pace'), d.gait)
    if (compass !== lastBearing) {
      bearing.style.setProperty('--heading', compass + 'deg')
      lastBearing = compass
    }
    if (lock.ariaPressed !== String(on)) {
      lock.ariaPressed = String(on)
      lock.title = lock.ariaLabel = on ? 'Unlock camera · V' : 'Lock camera · V'
      lock.innerHTML = icon(on ? 'lock' : 'unlock')
    }
    const district = laneName(d.pos, p.district)
    if (district !== where.dataset.name) {
      where.dataset.name = district
      put(where, district)
      if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
        where.animate([{ transform: 'translateY(4px)', opacity: 0.5 }, {}], { duration: 320 })
      }
    }
    put(bearing, ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(compass / 45) % 8])
    put(get('view'), camera)
    put(get('clock'), times[time])

    const x = d.pos.x,
      z = d.pos.z
    svg.setAttribute('viewBox', [x - 12, z - 7, 24, 14].join(' '))
    arrow.setAttribute(
      'transform',
      'translate(' + x + ' ' + z + ') rotate(' + (-d.angle * 180) / Math.PI + ')',
    )
    path.setAttribute('points', d.target ? [d.pos, ...d.path].map(coords).join(' ') : '')
    for (const el of nav) el.classList.toggle('current', el.dataset.go === (d.target || p.id))
    near.hidden = (!open || p.id === 'home') && !d.target
    near.title = d.target ? 'Cancel guided ride' : 'Open ' + p.name
    near.dataset.open = d.target ? '' : p.id
    const next = d.path[1] ?? d.path[0]
    const turn = next ? Math.atan2(next.x - x, next.z - z) - d.angle : 0
    const direction = ['↑', '↖', '←', '↙', '↓', '↘', '→', '↗'][
      (8 + Math.round((turn * 4) / Math.PI)) % 8
    ]
    put(
      near,
      d.target
        ? direction +
            ' ' +
            places.find((q) => q.id === d.target)!.name +
            ' · ' +
            Math.ceil(d.remaining * 2.82) +
            ' m  ×'
        : 'Explore ' +
            (p.id === 'cv' ? 'CV' : p.name) +
            (matchMedia('(pointer:coarse)').matches ? '' : '   [E]'),
    )
  }
  return update
}
function laneName(pos: Point, name: string) {
  return onBridge(pos.x, pos.z) ? 'East River Bridge' : name
}
