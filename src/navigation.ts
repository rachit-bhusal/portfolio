import { icon, btn } from './icons.ts'
import { places, road, closest, distance, stopAt, tau, type Point } from './world/places.ts'
import type { Driver } from './world/drive.ts'
const coords = ({ x, z }: Point) => x.toFixed(2) + ',' + z.toFixed(2)
const viewPoint = (p: Point) => [((p.x + 26) / 52) * 100 + '%', ((p.z + 9) / 18) * 100 + '%']
const groves = [
  [-23, -3, 4],
  [-17, 5, 3],
  [-14, -4, 3],
  [-21, 4, 3],
  [-8, -3, 3],
  [-1, 6, 3],
  [6, 4, 3],
  [13, 3, 3],
  [20, 4, 3],
  [22, -4, 3],
]
const illustration = groves
  .map(([x, y, n]) =>
    Array.from(
      { length: n },
      (_, j) =>
        `<g transform="translate(${x + j * 0.69} ${y + 0.37 * (j % 2)})"><ellipse cy=".39" rx=".43" ry=".17" fill="#699a66"/><path d="M0 -.72L-.36 .28H.36Z" fill="#297456"/><path d="M0 -.72V.28H.36Z" fill="#469363"/></g>`,
    ).join(''),
  )
  .join('')
const atlas = (mini = false) => `<svg class="atlas" aria-hidden="true" viewBox="-26 -9 52 18">
${[-1, 0, 1]
  .map((zone) => {
    const d =
      'M' + Array.from({ length: 96 }, (_, i) => coords(road((i * tau) / 96, zone))).join('L') + 'Z'
    return `<ellipse cx="${zone * 18}" cy="0" rx="${zone ? 7.6 : 10}" ry="${zone ? 6.8 : 7.4}" fill="#abca83" stroke="#ffde9a" stroke-width=".38"/>
 <path d="M${zone * 18 - 2} -6.65l-2 2.5h4Z M${zone * 18 + 0.6} -6.6l-1.7 2.36h3.4Z" fill="#537c6b"/>
 <path d="${d}" fill="none" stroke="#4f695e" stroke-width="1.13"/><path d="${d}" fill="none" stroke="#faeed4" stroke-width=".81"/>`
  })
  .join('')}
<path d="M-3 -2 Q-2 1 -3 3 T-2.5 7.7" stroke="#58bfd1" stroke-width="1.33" fill="none"/>
<path d="M-4.7 3.37L-3 4.1L-1.25 4.5" fill="none" stroke="#c14f30" stroke-width=".89"/>
<path d="M-12.66 0H-6.94M6.94 0H12.66" fill="none" stroke="#fff3d6" stroke-width="1"/>
<circle cx="18" cy="1.75" r="1.69" fill="#60c4d8"/>
${mini ? '' : illustration}
<path d="M-20 -6.65l-.84 1.05.56-.14.33.29.28-.3.62.17Z M-17.4 -6.6l-.74 1.03.53-.17.18.25.27-.3.52.19Z" fill="white"/>
<path d="M-12.25 -.5H-7.35M-12.25 .5H-7.35M7.35 -.5H12.25M7.35 .5H12.25" stroke="#b45844" stroke-width=".17"/>
<g fill="#264352" font-size=".83" font-weight="800" text-anchor="middle"><text x="-18" y="8.3">HIMALAYAN PASS</text><text x="0" y="8.65">RIVERSIDE</text><text x="18" y="8.3">CAMPUS LAKE</text></g>
<polyline class="route-line" stroke="#e94621" stroke-width=".37" stroke-linejoin="round" fill="none"/>
${mini ? places.map((p) => `<circle cx="${p.x}" cy="${p.z}" r=".35" stroke="#fff" stroke-width=".12" fill="#183346"/>`).join('') : ''}
<g class="car-arrow"><circle r=".82" fill="white"/><path d="M0 .763L.56 -.65L0 -.36L-.56 -.65Z" fill="#d82220"/></g></svg>`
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
      ? 'About me'
      : s === 'research/aquascan'
        ? 'AquaScan'
        : s === 'research/shrimp-counting'
          ? 'Shrimp station'
          : s === 'new-york'
            ? 'New York'
            : s.charAt(0).toUpperCase() + s.slice(1)
export function dock() {
  return (
    '<nav class="dock" aria-label="Drive to a destination">' +
    mainIds
      .map((id) => {
        const p = places.find((a) => a.id === id)!
        return `<button data-go="${id}" title="Drive to ${titleFor(id)}">${icon(p.icon, 18)}<span>${titleFor(id)}</span></button>`
      })
      .join('') +
    '</nav>'
  )
}
export const hud = () => `<div class="hud">
<div class="controls"><button class="pill navy" data-action="exit">${icon('back', 17)}Home</button>${btn('reset', 'Reset vehicle')}${btn('camera', 'Change camera · C')}${btn('light', 'Headlights · L')}${btn('guide', 'Driving guide', 'help')}</div>
<div class="district"><span id="bearing">N</span><div><small id="view">Chase</small><strong id="where">Riverside</strong></div></div>
<button id="map" data-action="map" aria-label="Open world map">${atlas(true)}<span>${icon('map', 15)} World map <kbd>M</kbd></span></button>
<div class="gauge"><div><b id="speed">0</b> <small>km/h</small> <strong id="gear">N</strong></div><progress id="rpm" value="0" max="8.3" aria-label="Vehicle speed"></progress><div class="gearline"><span id="clock">Day</span><span id="lights">Auto</span></div></div>
<div id="stick" aria-label="Steer and drive" role="group"><i></i></div>
<div class="pedals"><button data-key=" " aria-label="Handbrake">P</button><button data-key="s" aria-label="Brake or reverse">−</button><button data-key="w" aria-label="Accelerate">+</button></div>
<button class="pill primary" id="near" hidden></button>
</div>`
export const guide = () =>
  `<div class="guide">${[
    ['W / ↑', 'Accelerate'],
    ['S / ↓', 'Brake or reverse'],
    ['A D / ← →', 'Steer'],
    ['Space', 'Handbrake'],
    ['R', 'Reset car'],
    ['M', 'World map'],
    ['C', 'Change camera'],
    ['Drag / wheel', 'Orbit / zoom'],
    ['E', 'Interact'],
    ['L', 'Headlights'],
    ['N', 'Day, sunset or night'],
    ['F', 'Fullscreen'],
    ['Esc', 'Close or return home'],
  ]
    .map(([k, s]) => '<div><kbd>' + k + '</kbd> ' + s + '</div>')
    .join(
      '',
    )}</div><p>Steer, accelerate or brake to take over an automatic trip. On touchscreens, use the joystick or combine it with the pedals. Hold P for the handbrake.</p><button class="pill navy" data-action="map">Choose destination</button>`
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
export function bindMap(box: HTMLElement, d?: Driver) {
  let zoom = 1
  const scroll = box.querySelector<HTMLElement>('.mapscroll')!
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
  const map = box.querySelector<HTMLElement>('.illustration')!,
    selected = box.querySelector<HTMLElement>('#selected')!
  const pos = d?.pos ?? road(0.31)
  const lengths = new Map(
    places.map((p) => [
      p.id,
      roadPath(pos, stopAt(p)).reduce((sum, v, i, path) => sum + distance(v, i ? path[i - 1] : pos), 0) *
        3.2,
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
    selected.innerHTML = `<div><small>${p.district}</small><h3>${p.name}</h3></div><button class="pill primary" data-go="${p.id}">${icon('car', 17)}Drive</button><button class="pill secondary" data-fast="${p.id}">Quick travel</button>`
    map
      .querySelector('.route-line')!
      .setAttribute('points', [pos, ...roadPath(pos, stopAt(p))].map(coords).join(' '))
  }
  map
    .querySelector('.car-arrow')!
    .setAttribute(
      'transform',
      'translate(' + pos.x + ' ' + pos.z + ') rotate(' + (-(d?.angle ?? 0) * 180) / Math.PI + ')',
    )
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
  const speed = get('speed'),
    where = get('where'),
    gear = get('gear'),
    rpm = get('rpm') as HTMLProgressElement,
    near = get('near'),
    bearing = get('bearing')
  const svg = stage.ownerDocument.querySelector<SVGSVGElement>('#map svg')!,
    arrow = svg.querySelector('.car-arrow')!,
    path = svg.querySelector('polyline')!
  const nav = [...document.querySelectorAll<HTMLElement>('.dock button')]
  const put = (el: HTMLElement, value: string) => {
    if (el.textContent !== value) el.textContent = value
  }
  function update(d: Driver, camera: string, time: number, on: boolean) {
    const p = closest(d.pos),
      open = distance(d.pos, stopAt(p)) < 1.15
    if (open) explored.add(p.id)
    const compass = ((Math.atan2(Math.sin(d.angle), -Math.cos(d.angle)) * 180) / Math.PI + 360) % 360
    const km = String(Math.round(Math.abs(d.speed) * 11.52))
    if (km !== speed.textContent) {
      put(speed, km)
      if (!matchMedia('(prefers-reduced-motion:reduce)').matches && !speed.getAnimations().length)
        speed.animate([{ transform: 'translateY(3px)' }, { transform: 'translateY(0)' }], {
          duration: 110,
        })
    }
    rpm.value = Math.abs(d.speed)
    put(
      gear,
      d.speed < -0.1 ? 'R' : d.speed > 0.1 ? 'D' + Math.min(5, 1 + Math.floor(d.speed / 1.76)) : 'N',
    )
    const district = laneName(d.pos, p.district)
    if (district !== where.dataset.name) {
      where.dataset.name = district
      put(where, district)
      if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
        where.animate([{ transform: 'translateY(4px)', opacity: 0.5 }, {}], { duration: 320 })
        const start = performance.now()
        const decode = (t: number) => {
          if (where.dataset.name !== district) return
          const done = Math.floor((t - start) / 12)
          put(
            where,
            [...district]
              .map((c, i) =>
                i < done || c === ' '
                  ? c
                  : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[(i * 19 + Math.floor(t / 32)) % 26],
              )
              .join(''),
          )
          if (done < district.length) requestAnimationFrame(decode)
        }
        requestAnimationFrame(decode)
      }
    }
    put(bearing, ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(compass / 45) % 8])
    put(get('view'), camera)
    put(get('clock'), ['Day', 'Sunset', 'Night'][time])
    put(get('lights'), on ? 'Lights on' : 'Lights off')
    const x = d.pos.x,
      z = d.pos.z
    svg.setAttribute(
      'viewBox',
      [Math.max(-26, Math.min(4, x - 11)), Math.max(-9, Math.min(-4, z - 6.5)), 22, 13].join(' '),
    )
    arrow.setAttribute(
      'transform',
      'translate(' + x + ' ' + z + ') rotate(' + (-d.angle * 180) / Math.PI + ')',
    )
    path.setAttribute('points', d.target ? [d.pos, ...d.path].map(coords).join(' ') : '')
    for (const el of nav) el.classList.toggle('current', el.dataset.go === (d.target || p.id))
    near.hidden = (!open || p.id === 'home') && !d.target
    near.title = d.target ? 'Cancel automatic driving' : 'Open ' + p.name
    near.dataset.open = d.target ? '' : p.id
    put(
      near,
      d.target
        ? places.find((q) => q.id === d.target)!.name + ' · ' + Math.ceil(d.remaining * 3.2) + ' m  ×'
        : 'Visit ' + p.name + (matchMedia('(pointer:coarse)').matches ? '' : '   [E]'),
    )
  }
  return update
}
function laneName(pos: Point, name: string) {
  return Math.abs(pos.x) > 8.5 && Math.abs(pos.x) < 11.6
    ? pos.x < 0
      ? 'Himalayan Bridge'
      : 'East River Bridge'
    : name
}
