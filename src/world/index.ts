import * as T from 'three'
import { island } from './island'
import { rover } from './models'
import { bridgeHeight, places, distance, road } from './places'
import { driving } from './drive'

export function createWorld(stage: HTMLElement, visit: (id: string) => void, fallback: () => void) {
  const canvas = stage.querySelector('canvas')!
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  const camera = new T.OrthographicCamera(-12, 12, 10, -10, 0.1, 120),
    scene = new T.Scene()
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
  scene.add(sky, sun)
  const land = island(scene),
    car = rover(),
    drive = driving(land.obstacles)
  scene.add(car.group)
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.89, 24),
    new T.MeshBasicMaterial({ color: 0x471600, transparent: true, opacity: 0.24, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.scale.x = 0.68
  car.group.add(shadow)
  shadow.position.y = -0.015
  const pins = [...stage.querySelectorAll<HTMLElement>('.pin')]
  const dot = document.querySelector<HTMLElement>('#dot')!,
    near = document.querySelector<HTMLButtonElement>('#near')!
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let mode = false,
    theme = 0,
    active = true,
    last = 0,
    t = 0,
    w = 0,
    h = 0,
    zoom = 0,
    cx = 0,
    cz = 0,
    dark = 0,
    sunset = 0,
    dx = 0,
    dy = 0,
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
    pins.forEach((el, i) => {
      const p = places[i]
      vec.set(p.x, p.h, p.z).project(camera)
      const hidden =
        (mode && vec.y > 0.68) ||
        (!mode && i >= 4) ||
        vec.x < -0.93 ||
        vec.x > 0.93 ||
        vec.y > 0.82 ||
        vec.y < -0.88
      if (el.hidden !== hidden) el.hidden = hidden
      if (!hidden) {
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
    const { pos, vel } = drive
    const arrived = mode ? drive.tick(dt) : ''
    if (arrived) visit(arrived)
    zoom = damp(zoom, Number(mode), 4.7, dt)
    dark = damp(dark, theme === 2 ? 1 : 0, 4, dt)
    sunset = damp(sunset, theme === 1 ? 1 : 0, 4, dt)
    sky.color.copy(day).lerp(warm, sunset).lerp(night, dark)
    sky.groundColor.copy(warm).lerp(night, dark)
    sky.intensity = 1.93 - dark * 0.56
    sun.intensity = 2.18 - 1.55 * dark - 0.25 * sunset
    sun.color.copy(day).lerp(warm, sunset).lerp(night, dark)
    const intro = reduce.matches ? 0 : Math.exp(-3.6 * t)
    const span = T.MathUtils.lerp(
      Math.max(23.85, (18.15 * w) / h) * (1 + intro * 0.15),
      Math.max(10.2, (9.3 * w) / h),
      zoom,
    )
    camera.left = -span / 2
    camera.right = span / 2
    camera.top = (span * h) / w / 2
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    const x = pos.x * zoom,
      z = pos.z * zoom
    cx = damp(cx, x, 7, dt)
    cz = damp(cz, z, 7, dt)
    const y = 1.69 - 0.91 * zoom
    camera.position.set(
      cx + dx * (1 - zoom) + intro * 4,
      y + 18 + zoom * (10 + Math.min(25, Math.max(0, -pos.z * 7))) + dy,
      cz + 31,
    )
    camera.lookAt(cx, y, cz)
    camera.updateMatrixWorld()
    const speed = Math.hypot(vel.x, vel.z)
    car.group.position.set(pos.x, 0.098 + bridgeHeight(pos.x, pos.z), pos.z)
    car.group.rotation.y = drive.angle
    car.group.scale.setScalar(1.14 - 0.18 * zoom)
    car.body.position.y = 0.016 * Math.sin(t * 4) + speed * 0.006 * Math.sin(t * 17)
    car.body.rotation.x = speed * 0.009 * Math.cos(t * 10)
    car.wheels.forEach((w) => (w.rotation.x += speed * dt * 3))
    land.animate(t, dark)
    land.clouds.forEach((m, i) => {
      m.position.x = clouds[i] + 0.43 * Math.sin(t * 0.22 + i)
      m.visible = zoom < 0.7
    })
    if (mode) {
      dot.style.left = 50 + pos.x * 4.6 + '%'
      dot.style.top = 50 + pos.z * 6 + '%'
      const p = places.find((p) => distance(pos, road(p.t)) < 1.32)
      near.hidden = !p && !drive.target
      near.dataset.open = drive.target ? '' : (p?.id ?? '')
      const label = drive.target
        ? 'Traveling to ' + places.find((q) => q.id === drive.target)?.name + ' · Cancel'
        : p
          ? 'Visit ' + p.name + ' ↵'
          : ''
      if (near.textContent !== label) near.textContent = label
    }
    if (mode && speed > 0.01 && frame % 3 === 0) renderer.shadowMap.needsUpdate = true
    project()
    renderer.render(scene, camera)
    if (!stage.classList.contains('ready')) stage.classList.add('ready')
  }
  function move(e: PointerEvent) {
    if (reduce.matches || mode) return
    dx = (e.clientX / innerWidth - 0.5) * 2.1
    dy = (e.clientY / innerHeight - 0.5) * 1.5
  }
  function click(e: MouseEvent) {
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
  function trip(id: string) {
    if (reduce.matches || id === 'namaste') visit(id)
    else {
      explore(true)
      drive.go(id)
      if (!drive.target) visit(id)
    }
  }
  function explore(on: boolean) {
    mode = on
    dirty = true
    document.body.classList.toggle('driving', on)
    if (!on) {
      drive.reset()
      renderer.shadowMap.needsUpdate = true
    }
  }
  canvas.addEventListener('click', click)
  canvas.addEventListener('webglcontextlost', fallback, { once: true })
  window.addEventListener('pointermove', move)
  raf = requestAnimationFrame(render)
  return {
    drive,
    explore,
    trip,
    configure,
    get mode() {
      return mode
    },
    set active(on: boolean) {
      active = on
      dirty = true
      last = 0
      if (!on) drive.stop()
    },
    lighting(n: number) {
      theme = n
      dirty = true
    },
    dispose() {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('pointermove', move)
      canvas.removeEventListener('click', click)
      canvas.removeEventListener('webglcontextlost', fallback)
      scene.traverse((m) => {
        if (m instanceof T.Mesh || m instanceof T.Points) {
          m.geometry.dispose()
          m.material.dispose()
        }
      })
      sun.shadow.dispose()
      renderer.dispose()
    },
  }
}
