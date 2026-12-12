import * as T from 'three'
import { island } from './island'
import { berlinetta, trails } from './car'
import { places, distance } from './places'
import { centerDetails } from './details'
import { rig } from './camera'
import { motor } from './sound'
import { direction, breeze } from './roadside'
import { dashboard } from '../navigation'
import { driving } from './drive'

export function createWorld(stage: HTMLElement, visit: (id: string) => void, fallback: () => void) {
  const canvas = stage.querySelector('canvas')!
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  const scene = new T.Scene()
  const sky = new T.HemisphereLight(0xfffbff, 0xffdcc3, 1.8),
    sun = new T.DirectionalLight(0xffe4ba, 2.37)
  sun.position.set(-9, 15, 7)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 0.1, far: 45 })
  sun.shadow.normalBias = 0.034
  sun.shadow.bias = -0.0004
  sun.shadow.radius = 3
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  scene.add(sky, sun, sun.target)
  const land = island(scene),
    drive = driving(land.obstacles)
  const car = berlinetta(scene),
    wind = breeze(scene),
    effects = trails(scene),
    guide = direction(scene),
    details = centerDetails(scene)
  const audio = motor(),
    updateHud = dashboard(stage)
  let physical: ReturnType<typeof import('./physics').physics> | undefined
  let wings: ReturnType<typeof import('./districts').district>[] = []
  let ready: Promise<void> | undefined,
    dead = false,
    request = 0
  function load() {
    return (ready ??= Promise.all([import('./districts'), import('./physics')])
      .then(([{ district }, { physics }]) => {
        if (dead) return
        wings = [district(-1), district(1)]
        wings.forEach((w) => {
          scene.add(w.group)
          drive.addObstacles(w.obstacles)
        })
        physical = physics(scene, drive)
        physical.visible(mode)
        renderer.shadowMap.needsUpdate = true
      })
      .catch((err) => {
        console.error(err)
        fallback()
      }))
  }
  const pins = [...stage.querySelectorAll<HTMLElement>('.pin')]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const controls = rig(canvas, drive, reduce),
    camera = controls.camera
  let lightOverride: boolean | undefined,
    accumulator = 0,
    hudTime = 0,
    bump = 0
  const step = 1 / 100
  let mode = false,
    theme = 0,
    active = true,
    last = 0,
    t = 0,
    w = 0,
    h = 0,
    zoom = 0,
    dark = 0,
    sunset = 0,
    frame = 0,
    quality = 'Auto',
    frames = 0,
    ms = 0,
    dirty = true,
    raf = 0,
    scheduled = 0
  const weak = navigator.hardwareConcurrency <= 4 || matchMedia('(max-width:740px)').matches
  function configure(q: string) {
    quality = q
    const level = q === 'Auto' ? (weak ? 'Low' : 'Medium') : q
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio * (level === 'High' ? 1.4 : 1),
        level === 'Low' ? 1 : level === 'Medium' ? 1.6 : 2,
      ),
    )
    renderer.shadowMap.enabled = level !== 'Low'
    const size = level === 'High' ? 2048 : 1024
    sun.shadow.mapSize.set(size, size)
    sun.shadow.map?.dispose()
    sun.shadow.map = null
    renderer.shadowMap.needsUpdate = true
    dirty = true
  }
  configure('Auto')
  const observer = new ResizeObserver(() => {
    w = stage.clientWidth
    h = stage.clientHeight
    if (w && h) renderer.setSize(w, h, false)
    dirty = true
  })
  observer.observe(stage)
  const damp = (a: number, b: number, k: number, dt: number) =>
    reduce.matches ? b : T.MathUtils.damp(a, b, k, dt)
  const vec = new T.Vector3(),
    day = new T.Color('#fff7f0'),
    night = new T.Color('#809cf0'),
    warm = new T.Color('#ffb183')
  const clouds = land.clouds.map((m) => m.position.x)
  const ray = new T.Raycaster(),
    pointer = new T.Vector2()
  function project() {
    const used: { x: number; y: number }[] = []
    pins.forEach((el, i) => {
      const p = places[i]
      vec.set(p.x, p.h, p.z).project(camera)
      const hidden =
        vec.z > 1 ||
        vec.z < -1 ||
        (!mode && p.zone !== 0) ||
        (mode && distance(p, drive.pos) > 10.8) ||
        used.some((v) => Math.abs(v.x - vec.x) * w < 91 && Math.abs(v.y - vec.y) * h < 97) ||
        (mode && vec.y > 0.68) ||
        (!mode && i >= 4) ||
        vec.x < -0.93 ||
        vec.x > 0.93 ||
        vec.y > 0.82 ||
        vec.y < -0.88
      if (el.hidden !== hidden) el.hidden = hidden
      if (!hidden) {
        used.push({ x: vec.x, y: vec.y })
        el.style.left = (vec.x * 0.5 + 0.5) * 100 + '%'
        el.style.top = (0.5 - vec.y * 0.5) * 100 + '%'
      }
    })
  }
  function render(now: number) {
    raf = requestAnimationFrame(render)
    if (!active || document.hidden || !w || !h) return
    if (reduce.matches && !dirty && !mode) return
    const dt = Math.max(0.001, Math.min(0.055, (now - last) / 1000 || 0.016))
    if (now < scheduled && !dirty) return
    scheduled = dirty ? now + 15 : Math.max(scheduled + 1000 / 60, now + 5)
    if (quality === 'Auto' && !dirty && last && frames < 90) {
      ms += Math.min(180, now - last)
      if (++frames === 90 && ms / frames > 30) {
        configure('Low')
        quality = 'Auto'
        renderer.setPixelRatio(Math.min(1, devicePixelRatio * 0.8))
      }
    }
    last = now
    frame++
    dirty = false
    if (!reduce.matches) t += dt
    const { pos } = drive
    let arrived = ''
    if (mode && physical) {
      accumulator += dt
      while (accumulator >= step) {
        arrived = drive.tick(step)
        bump = Math.max(bump, drive.impact, physical.step(step))
        accumulator -= step
        if (arrived) {
          accumulator = 0
          break
        }
      }
      physical.sync(accumulator / step)
    }
    zoom = damp(zoom, Number(mode), 4.7, dt)
    dark = damp(dark, theme === 2 ? 1 : 0, 4, dt)
    sunset = damp(sunset, theme === 1 ? 1 : 0, 4, dt)
    sky.color.copy(day).lerp(warm, sunset).lerp(night, dark)
    sky.groundColor.copy(warm).lerp(night, dark)
    sky.intensity = 1.93 - dark * 0.56
    sun.intensity = 2.18 - 1.55 * dark - 0.25 * sunset
    sun.color.copy(day).lerp(warm, sunset).lerp(night, dark)
    controls.frame(w, h, t, dt, zoom, mode)
    const lit = lightOverride ?? theme === 2
    car.update(drive, zoom, dark, lit, dt)
    const driving = mode || zoom > 0.1
    wings.forEach((area, i) => {
      const dx = Math.abs(pos.x - (i === 0 ? -18 : 18))
      area.group.visible = driving && (dx < 28 || controls.name === 'Top down')
      if (area.group.visible) area.update(t, dark, dx < 17 || controls.name === 'Top down', pos)
    })
    if (driving) {
      effects.update(drive, dt, bump)
      guide(drive, t)
    }
    if (Math.abs(pos.x) < 15 || !mode) {
      details(t, dark)
      if (frame % 2 === 0 || dirty) wind(t)
    }
    audio.update(mode, drive.speed, bump)
    bump = 0
    if (mode && (now - hudTime > 39 || arrived)) {
      updateHud(drive, controls.name, theme, lit)
      hudTime = now
    }
    const sx = mode ? Math.round(pos.x / 4) * 4 : 0
    const change = Math.sin(t * 0.08) * 0.85
    sun.position.set(sx - 9 + change, 15 - sunset * 6, 7 + change)
    sun.target.position.x = sx
    sun.target.updateMatrixWorld()
    land.animate(t, dark)
    land.clouds.forEach((m, i) => {
      m.position.x = clouds[i] + 0.43 * Math.sin(t * 0.22 + i)
      m.visible = zoom < 0.7
    })
    if ((mode && (frame % 2 === 0 || drive.speed !== 0)) || (!mode && frame % 18 === 0))
      renderer.shadowMap.needsUpdate = true
    project()
    renderer.render(scene, camera)
    if (arrived) {
      if (arrived === 'home') explore(false)
      else visit(arrived)
    }
    if (!stage.classList.contains('ready')) stage.classList.add('ready')
  }
  function click(e: MouseEvent) {
    if (controls.skip) return
    const rect = canvas.getBoundingClientRect()
    pointer.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((e.clientY - rect.top) / rect.height) * 2,
    )
    ray.setFromCamera(pointer, camera)
    const hit = ray.intersectObjects(scene.children, true)[0]
    if (!hit) return
    const p = places
      .filter((p) => distance(p, hit.point) < (p.id === 'education' ? 1.8 : 1.6))
      .sort((a, b) => distance(a, hit.point) - distance(b, hit.point))[0]
    if (p) trip(p.id)
  }
  function trip(id: string, fast = false) {
    if (reduce.matches && !fast) {
      if (id === 'home') explore(false)
      else visit(id)
      return
    }
    explore(true)
    const ticket = ++request
    load().then(() => {
      if (ticket !== request || dead || !mode) return
      drive.go(id, fast)
      if (fast) {
        if (id === 'home') explore(false)
        else {
          dirty = true
          requestAnimationFrame(() => {
            if (mode && request === ticket) visit(id)
          })
        }
      }
    })
  }
  function reset() {
    request++
    drive.reset()
    controls.reset()
    effects.clear()
    accumulator = 0
    dirty = true
  }
  function explore(on: boolean) {
    if (on) void load()
    if (mode === on) return
    mode = on
    physical?.visible(on)
    dirty = true
    document.body.classList.toggle('driving', on)
    if (!on) {
      reset()
      physical?.reset()
      renderer.shadowMap.needsUpdate = true
      guide(drive, 0)
    }
  }
  function toggleLights() {
    lightOverride = !(lightOverride ?? theme === 2)
    dirty = true
  }
  const visibility = () => {
    last = 0
    if (document.hidden) {
      drive.stop()
      audio.update(false, 0, 0)
    }
  }
  document.addEventListener('visibilitychange', visibility)
  canvas.addEventListener('click', click)
  canvas.addEventListener('webglcontextlost', fallback, { once: true })

  raf = requestAnimationFrame(render)
  return {
    drive,
    explore,
    trip,
    configure,
    controls,
    reset,
    toggleLights,
    audio,
    resetWorld() {
      reset()
      physical?.reset()
    },
    get mode() {
      return mode
    },
    set active(on: boolean) {
      active = on
      dirty = true
      last = 0
      if (!on) {
        request++
        drive.stop()
        audio.update(false, 0, 0)
      }
    },
    lighting(n: number) {
      theme = n
      lightOverride = undefined
      dirty = true
    },
    dispose() {
      cancelAnimationFrame(raf)
      observer.disconnect()
      dead = true
      controls.dispose()
      audio.dispose()
      car.dispose()
      document.removeEventListener('visibilitychange', visibility)
      canvas.removeEventListener('click', click)
      canvas.removeEventListener('webglcontextlost', fallback)
      scene.traverse((m) => {
        if (m instanceof T.Mesh || m instanceof T.Points) {
          m.geometry.dispose()
          if (m.material.map) m.material.map.dispose()
          m.material.dispose()
        }
      })
      sun.shadow.dispose()
      renderer.dispose()
    },
  }
}
