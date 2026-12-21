import { climateUI } from './climate'
import { bindMap, dock, options } from './navigation'
import { home, flat, content, btn, icon, name, sections } from './ui'
import { places } from './world/places'
import { studies } from './profile'
import { setup } from './extras'
const $ = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q)!
const app = $('#app'),
  panel = $<HTMLDialogElement>('#panel')
const path = location.pathname.replace(/^\/|\/$/g, '')
const isHome = path === ''
let world: ReturnType<typeof import('./world').createWorld> | undefined
let audio: AudioContext | undefined,
  quality = 'Auto',
  failed = false,
  pending = ''
const title = document.title
let release = () => {},
  deadzone = 0.12
const shifts = new Set<string>()
const controlKey = (e: KeyboardEvent) =>
  /^Key[WASDH]$/.test(e.code) ? e.code.slice(3).toLowerCase() : e.key.toLowerCase()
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
const brand = $<HTMLAnchorElement>('header .brand')
let helloTimer = 0
brand.addEventListener('click', (e) => {
  if (!isHome || e.metaKey || e.ctrlKey) return
  e.preventDefault()
  world?.explore(false)
  brand.classList.add('hello-hat')
  clearTimeout(helloTimer)
  helloTimer = window.setTimeout(() => brand.classList.remove('hello-hat'), 1450)
})
const stage = $('#stage')
if (isHome) {
  const tools = $('header .tools'),
    options = $('.options'),
    env = $('[data-action=environment]')
  function arrange() {
    if (innerWidth > 1180 && !document.body.classList.contains('riding')) {
      if (env.parentElement !== tools) tools.insertBefore(env, tools.querySelector('.mode'))
    } else if (env.parentElement !== options) options.prepend(env)
  }
  arrange()
  window.addEventListener('resize', arrange)
  new MutationObserver(arrange).observe(document.body, { attributes: true, attributeFilter: ['class'] })
}
const environment = isHome ? climateUI(panel, (state) => world?.lighting(state)) : undefined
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
  const dest = places.find((p) => id === 'destination/' + p.id)
  release()
  const previous = panel.open ? panel.dataset.id : ''
  panel.dataset.id = id
  panel.classList.toggle('drawer', id === 'menu')
  panel.innerHTML = `<div class="paneltop">${previous && previous !== id ? btn('back', 'Go back', 'back') : ''}<h2 id="panelTitle">${dest ? dest.name : id.startsWith('research/') ? 'Research' : id === 'map' ? 'Destinations' : name(id)}</h2>${btn('close', 'Close')}</div><div class="inside">${dest ? `<p class="kicker">${dest.district}</p><div class="destOptions">${options(dest.id)}</div>` : content(id)}</div>`
  const back = panel.querySelector<HTMLButtonElement>('[data-action=back]')
  if (back && previous)
    back.onclick = () => {
      panel.dataset.id = ''
      visit(previous)
    }
  panel.classList.toggle('wide', id === 'cv' || id.startsWith('research'))
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
  panel.classList.toggle('mapview', id === 'map')
  if (id === 'environment') environment?.open()
  if (id === 'map') bindMap(panel, world?.ride)
  if (id === 'menu' && world) {
    $('.inside').innerHTML =
      dock() +
      '<a class="textlink" href="/recruiter">Recruiter Mode</a><button class="textlink" data-action="map">Full map</button>'
  }
  if (world) world.active = false
  if (id === 'settings') {
    const dead = $<HTMLInputElement>('#deadzone'),
      continuous = $<HTMLInputElement>('#continuous')
    dead.value = String(deadzone * 100)
    dead.oninput = () => (deadzone = +dead.value / 100)
    continuous.checked = !!world?.ride.pad.continuous
    continuous.onchange = () => {
      if (world) world.ride.pad.continuous = continuous.checked
    }
    const music = $<HTMLInputElement>('#musicLevel')
    const amount = $<HTMLOutputElement>('#musicValue')
    music.value = String(world?.audio.musicLevel ?? 58)
    amount.value = music.value + '%'
    music.oninput = () => {
      if (world) world.audio.musicLevel = +music.value
      amount.value = music.value + '%'
    }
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
  if (isHome && history.state?.panel && !sections.includes(id) && !id.startsWith('research/')) {
    history.replaceState(null, '', '/')
    document.title = title
  }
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
  o.frequency.setValueAtTime(294, now)
  o.frequency.exponentialRampToValueAtTime(330, now + 0.09)
  g.gain.setValueAtTime(0.012, now)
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
  if (id === 'home' && !world.mode) return visit('home')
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
  if (el.closest('.reader')) return
  if (page && isHome) {
    e.preventDefault()
    visit(page)
    return
  }
  if (el.dataset.guided) {
    close()
    world?.trip(el.dataset.guided, false, true)
    return
  }
  if (el.dataset.fast) {
    if (world && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      stage.animate(
        [
          { opacity: 0, filter: 'blur(7px)' },
          { opacity: 1, filter: 'blur(0)' },
        ],
        { duration: 480 },
      )
    const id = el.dataset.fast
    close()
    if (world) world.trip(id, true)
    else if (id !== 'home') visit(id)
    return
  }
  if (go) {
    if (!places.some((p) => p.id === go)) return visit(go)
    if (
      world &&
      (el.closest('.drawer') || el.classList.contains('pin')) &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      visit('destination/' + go)
    else trip(go)
    return
  }
  if (el.id === 'near') {
    if (el.dataset.open) visit(el.dataset.open)
    else world?.ride.stop()
    return
  }
  switch (action) {
    case 'neigh':
      world?.neigh()
      break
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
    case 'environment':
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
      if (!audio) {
        audio = new AudioContext()
        if (audio.state !== 'running') await audio.resume()
      } else if (audio.state === 'running') await audio.suspend()
      else await audio.resume()
      world?.audio.attach(audio)
      if (audio.state !== 'running') world?.audio.quiet()
      el.innerHTML = icon(audio.state === 'running' ? 'sound' : 'mute')
      el.title = el.ariaLabel = audio.state === 'running' ? 'Mute sound' : 'Enable sound'
      chime()
      break
    case 'sun':
      environment?.next()
      break
    case 'expand':
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      break
  }
})
if (isHome) {
  if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
    for (const button of document.querySelectorAll<HTMLElement>('.intro .pill')) {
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
    const k = controlKey(e)
    if (k === 'tab' && world.mode && !$('#swap').hidden) {
      e.preventDefault()
      $('#swap').click()
      return
    }
    if (k === 'h') {
      if (!e.repeat) world.neigh()
      return
    }
    if (k === 'shift') shifts.add(e.code)
    if (e.shiftKey) world.ride.keys.add('shift')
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
    const k = controlKey(e)
    if (k === 'shift') {
      shifts.delete(e.code)
      if (shifts.size) return
    }
    if (k !== ' ') world?.ride.keys.delete(k)
  })
  const stick = $('#stick'),
    knob = $('#stick i'),
    padArea = $('#padArea')
  let steering = -1,
    sprinting = -1
  function center() {
    steering = -1
    if (world) Object.assign(world.ride.pad, { x: 0, z: 0 })
    stick.style.translate = ''
    knob.style.transform = ''
  }
  const gallop = $('[data-key=shift]')
  function slow() {
    sprinting = -1
    if (world) world.ride.pad.sprint = false
    gallop.classList.remove('running')
  }
  release = () => {
    shifts.clear()
    center()
    slow()
    world?.controls.release()
    world?.ride.pause()
  }
  window.addEventListener('blur', release)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) release()
  })
  window.addEventListener('orientationchange', release)
  for (const el of document.querySelectorAll<HTMLElement>('[data-key]')) {
    el.onpointerdown = (e) => {
      e.preventDefault()
      if (el === gallop && sprinting >= 0) return
      el.setPointerCapture(e.pointerId)
      if (el === gallop && world) {
        sprinting = e.pointerId
        world.ride.pad.sprint = true
        el.classList.add('running')
      } else world?.ride.keys.add(' ')
    }
    el.onlostpointercapture =
      el.onpointerup =
      el.onpointercancel =
        (e: PointerEvent) => {
          if (e.pointerId === sprinting) slow()
        }
  }
  function update(e: PointerEvent) {
    if (!world || e.pointerId !== steering) return
    const box = stick.getBoundingClientRect(),
      x = e.clientX - box.left - box.width / 2,
      z = e.clientY - box.top - box.height / 2
    const radius = box.width * 0.33,
      mag = Math.hypot(x, z),
      len = Math.max(radius, mag)
    const gain =
      Math.max(0, (Math.min(1, mag / radius) - deadzone) / (1 - deadzone)) / Math.max(mag, 0.001)
    Object.assign(world.ride.pad, { x: x * gain, z: z * gain })
    knob.style.transform = 'translate(' + (radius * x) / len + 'px,' + (radius * z) / len + 'px)'
  }
  for (const area of [padArea, stick]) {
    area.onpointerdown = (e) => {
      if (steering >= 0) return
      e.preventDefault()
      steering = e.pointerId
      area.setPointerCapture(steering)
      if (area === padArea) {
        const b = stick.getBoundingClientRect()
        stick.style.translate =
          e.clientX - b.left - b.width / 2 + 'px ' + (e.clientY - b.top - b.height / 2) + 'px'
      }
      update(e)
    }
    area.onpointermove = update
    area.onpointerup =
      area.onpointercancel =
      area.onlostpointercapture =
        (e: PointerEvent) => {
          if (e.pointerId === steering) center()
        }
  }
  import('./world')
    .then(({ createWorld }) => {
      $<HTMLProgressElement>('progress').value = 2
      world = createWorld(stage, visit, fallback)
      $<HTMLProgressElement>('progress').value = 3
      if (audio) world.audio.attach(audio)
      world.lighting(environment!.state)
      world.active = !panel.open
      if (pending) trip(pending)
    })
    .catch((err) => {
      console.warn('Using HTML portfolio', err)
      fallback()
    })
} else setup(app, path, visit)
