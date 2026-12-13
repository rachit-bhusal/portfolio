import { bindMap, dock } from './navigation'
import { home, flat, content, btn, icon, name, sections } from './ui'
import { studies } from './profile'
import { setup } from './extras'
const $ = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q)!
const app = $('#app'),
  panel = $<HTMLDialogElement>('#panel')
const path = location.pathname.replace(/^\/|\/$/g, '')
const isHome = path === ''
let world: ReturnType<typeof import('./world').createWorld> | undefined
let time = 0,
  audio: AudioContext | undefined,
  quality = 'Auto',
  failed = false,
  pending = ''
const title = document.title
if (
  !isHome &&
  path !== 'recruiter' &&
  !sections.includes(path) &&
  !studies.some((s) => 'research/' + s.slug === path)
)
  document.title = '404 | Rachit Bhusal'
if (isHome && !app.children.length) app.innerHTML = home()
else if (!app.children.length || (!isHome && app.querySelector('.home')))
  app.innerHTML = flat(
    [...sections, 'recruiter', ...studies.map((s) => 'research/' + s.slug)].includes(path)
      ? path
      : '404',
  )
const stage = $('#stage')
function fallback() {
  failed = true
  world?.dispose()
  world = undefined
  document.body.classList.remove('riding')
  stage.innerHTML =
    '<picture><source media="(max-aspect-ratio:21/20)" srcset="/trail-mobile.webp"><img class="still" src="/island.webp" alt="Rachit on horseback in the Arkansas countryside"></picture>'
  $('.hint').textContent = 'Explore the text edition'
  $('[data-action=explore]').innerHTML = icon('compass') + 'Explore Portfolio'
  $('[data-action=sun]').hidden = true
  $('[data-action=settings]').hidden = true
}
function visit(id: string) {
  panel.innerHTML = `<div class="paneltop"><h2 id="panelTitle">${id.startsWith('research/') ? 'Research' : id === 'map' ? 'Destinations' : name(id)}</h2>${btn('close', 'Close')}</div><div class="inside">${content(id)}</div>`
  panel.classList.toggle('wide', id === 'cv')
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
  panel.classList.toggle('mapview', id === 'map')
  if (id === 'map') bindMap(panel, world?.ride)
  if (id === 'menu' && world) {
    $('.inside').innerHTML =
      dock() +
      '<a class="textlink" href="/recruiter">Recruiter Mode</a><button class="textlink" data-action="map">Full map</button>'
  }
  if (world) world.active = false
  if (id === 'settings') {
    const range = $<HTMLInputElement>('#distance')
    if (world) range.value = String(world.controls.range * 100)
    range.oninput = () => {
      if (world) world.controls.range = +range.value / 100
    }
    $<HTMLSelectElement>('#quality').value = quality
    $('#quality').onchange = (e) => {
      quality = (e.target as HTMLSelectElement).value
      world?.configure(quality)
    }
  }
  if (id === 'terminal') $('#shell input').focus()
  else $('[data-action=close]').focus({ preventScroll: true })
  if (isHome && ([...sections].includes(id) || id.startsWith('research/'))) {
    history[history.state?.panel ? 'replaceState' : 'pushState']({ panel: id }, '', '/' + id)
    document.title = name(id) + ' | Rachit Bhusal'
  }
  setup(panel, id, visit)
}
function close() {
  if (panel.open) panel.close()
  if (history.state?.panel) history.replaceState(null, '', '/')
  document.title = title
  if (world) world.active = true
  panel.replaceChildren()
}
panel.oncancel = (e) => {
  e.preventDefault()
  close()
}
panel.onclick = (e) => {
  if (e.target === panel) {
    const r = panel.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close()
  }
}
window.onpopstate = () => {
  if (history.state?.panel) visit(history.state.panel)
  else close()
}
function chime() {
  if (audio?.state !== 'running') return
  const o = audio.createOscillator(),
    g = audio.createGain(),
    now = audio.currentTime
  o.frequency.setValueAtTime(470, now)
  o.frequency.exponentialRampToValueAtTime(730, now + 0.09)
  g.gain.setValueAtTime(0.047, now)
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22)
  o.connect(g)
  g.connect(audio.destination)
  o.start()
  o.stop(now + 0.24)
}
function trip(id: string) {
  close()
  if (!isHome || failed) {
    if (id === 'home') location.href = '/'
    else if (id === 'explore') location.href = '/recruiter'
    else visit(id)
    return
  }
  if (!world) {
    pending = id
    return
  }
  if (id === 'home' && !world.mode) return
  if (id === 'explore') {
    world.explore(true)
    $('[data-action=exit]').focus({ preventScroll: true })
  } else world.trip(id)
}
document.addEventListener('click', async (e) => {
  const el = (e.target as Element).closest<HTMLElement>('button,a')
  if (!el || e.ctrlKey || e.metaKey || e.shiftKey) return
  chime()
  const { action, page, go } = el.dataset
  if (page && isHome) {
    e.preventDefault()
    visit(page)
    return
  }
  if (el.dataset.fast) {
    const id = el.dataset.fast
    close()
    if (world) world.trip(id, true)
    else if (id !== 'home') visit(id)
    return
  }
  if (go) {
    trip(go)
    return
  }
  if (el.id === 'near') {
    if (el.dataset.open === 'home') world?.explore(false)
    else if (el.dataset.open) visit(el.dataset.open)
    else world?.ride.stop()
    return
  }
  switch (action) {
    case 'explore':
      trip('explore')
      break
    case 'exit':
      world?.explore(false)
      break
    case 'reset':
      world?.reset()
      break
    case 'resetCamera':
      world?.controls.reset()
      close()
      break
    case 'restore':
      world?.resetWorld()
      close()
      break
    case 'camera':
      world?.controls.next()
      break
    case 'lock':
      world?.controls.toggle()
      break
    case 'guide':
    case 'settings':
    case 'menu':
    case 'terminal':
    case 'map':
      visit(action)
      break
    case 'close':
      close()
      break
    case 'audio':
      if (!audio) audio = new AudioContext()
      else if (audio.state === 'running') await audio.suspend()
      else await audio.resume()
      world?.audio.attach(audio)
      el.innerHTML = icon(audio.state === 'running' ? 'sound' : 'mute')
      el.title = el.ariaLabel = audio.state === 'running' ? 'Mute sound' : 'Enable sound'
      chime()
      break
    case 'sun':
      time = (time + 1) % 3
      document.documentElement.dataset.time = String(time)
      el.innerHTML = icon(['sun', 'sunset', 'moon'][time])
      world?.lighting(time)
      break
    case 'expand':
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      break
  }
})
if (isHome) {
  if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
    for (const button of document.querySelectorAll<HTMLElement>(
      '.intro .pill,.home header .dock button',
    )) {
      button.onpointermove = (e) => {
        const r = button.getBoundingClientRect()
        button.style.translate =
          (e.clientX - r.left - r.width / 2) * 0.06 +
          'px ' +
          (e.clientY - r.top - r.height / 2) * 0.12 +
          'px'
      }
      button.onpointerleave = () => {
        button.style.translate = ''
      }
    }
  }
  if (!document.fullscreenEnabled) $('[data-action=expand]').hidden = true
  window.addEventListener('fullscreenchange', () => {
    $('[data-action=expand]').innerHTML = icon(document.fullscreenElement ? 'shrink' : 'expand')
  })
  window.addEventListener('keydown', (e) => {
    if (panel.open && panel.classList.contains('mapview') && e.key.toLowerCase() === 'm' && !e.repeat) {
      close()
      return
    }
    if (!world || panel.open || e.metaKey || e.ctrlKey || e.altKey) return
    const k = e.key.toLowerCase()
    if (e.repeat && ['m', 'c', 'n', 'e', 'v', ' ', 'f', 'r'].includes(k)) return
    if (k === 'm') {
      visit('map')
      return
    }
    if (k === 'c') {
      if (!world.mode) world.explore(true)
      world.controls.next()
      return
    }
    if (k === 'e' && world.mode && !$('#near').hidden) {
      $('#near').click()
      return
    }
    if (k === 'v') {
      world.controls.toggle()
      return
    }
    if (k === 'n') {
      $('[data-action=sun]').click()
      return
    }
    if (k === 'f' && document.fullscreenEnabled) {
      $('[data-action=expand]').click()
      return
    }
    if (k === 'escape') {
      world.explore(false)
      return
    }
    if (k === 'r') {
      world.reset()
      return
    }
    if (k === 'enter' && world.mode && !$('#near').hidden && document.activeElement === document.body) {
      $('#near').click()
      return
    }
    if (k === 'shift' && !world.mode) {
      world.ride.keys.add('shift')
      return
    }
    if (
      ['shift', ' ', 'a', 's', 'w', 'd', 'arrowup', 'arrowright', 'arrowdown', 'arrowleft'].includes(k)
    ) {
      e.preventDefault()
      ;(document.activeElement as HTMLElement)?.blur()
      world.explore(true)
      world.ride.keys.add(k)
    }
  })
  window.addEventListener('keyup', (e) => {
    if (e.key !== ' ') world?.ride.keys.delete(e.key.toLowerCase())
  })
  window.addEventListener('blur', () => world?.ride.stop())
  for (const el of document.querySelectorAll<HTMLElement>('[data-key]')) {
    el.onpointerdown = (e) => {
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      world?.ride.keys.add(el.dataset.key!)
    }
    el.onlostpointercapture = () => {
      if (el.dataset.key !== ' ') world?.ride.keys.delete(el.dataset.key!)
    }
  }
  const stick = $('#stick')
  const update = (e: PointerEvent) => {
    if (!world || !stick.hasPointerCapture(e.pointerId)) return
    const box = stick.getBoundingClientRect(),
      x = e.clientX - box.left - box.width / 2,
      z = e.clientY - box.top - box.height / 2
    const size = Math.max(36, Math.hypot(x, z))
    Object.assign(world.ride.pad, { x: x / size, z: z / size })
    $('#stick i').style.transform = 'translate(' + (36 * x) / size + 'px,' + (36 * z) / size + 'px)'
  }
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId)
    update(e)
  }
  stick.onpointermove = update
  stick.onlostpointercapture = () => {
    if (world) Object.assign(world.ride.pad, { x: 0, z: 0 })
    $('#stick i').style.transform = ''
  }
  import('./world')
    .then(({ createWorld }) => {
      $<HTMLProgressElement>('progress').value = 2
      world = createWorld(stage, visit, fallback)
      $<HTMLProgressElement>('progress').value = 3
      if (audio) world.audio.attach(audio)
      world.lighting(time)
      world.active = !panel.open
      if (pending) trip(pending)
    })
    .catch((err) => {
      console.warn('Using HTML portfolio', err)
      fallback()
    })
} else setup(app, path, visit)
