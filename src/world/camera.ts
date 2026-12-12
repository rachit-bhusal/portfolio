import * as T from 'three'
import { angleDiff, type Driver } from './drive'
import { ground } from './places'
export const views = ['Chase', 'Isometric', 'Cinematic', 'Orbit', 'Top down']
export function rig(canvas: HTMLCanvasElement, driver: Driver, reduce: MediaQueryList) {
  const camera = new T.PerspectiveCamera(10, 1, 0.033, 320)
  let view = reduce.matches ? 1 : 0,
    range = 1,
    az = 0,
    el = 0.52,
    drag = false,
    px = 0,
    py = 0,
    skip = false,
    follow = false,
    reversing = false
  let yaw = 0,
    pitch = 0.53,
    distance = 55,
    x = 0,
    y = 1.69,
    z = 0,
    dx = 0,
    dy = 0
  const damp = (v: number, to: number, k: number, dt: number) =>
    reduce.matches ? to : T.MathUtils.damp(v, to, k, dt)
  const reset = () => {
    range = 1
    view = reduce.matches ? 1 : 0
    az = driver.angle + Math.PI
    el = 0.52
    reversing = skip = drag = false
  }
  function down(e: PointerEvent) {
    skip = false
    if (!follow) return
    px = e.clientX
    py = e.clientY
    drag = true
    skip = false
    canvas.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent) {
    if (!follow) {
      dx = (e.clientX / innerWidth - 0.5) * 0.077
      dy = (e.clientY / innerHeight - 0.5) * 0.039
      return
    }
    if (!drag) return
    if (Math.hypot(px - e.clientX, py - e.clientY) > 3 || skip) {
      if (view !== 3) {
        az = yaw
        el = pitch
        view = 3
      }
      skip = true
      az += (px - e.clientX) * 0.008
      el = T.MathUtils.clamp(el + (e.clientY - py) * 0.007, 0.16, 1.48)
      px = e.clientX
      py = e.clientY
    }
  }
  function wheel(e: WheelEvent) {
    if (follow) {
      e.preventDefault()
      range = T.MathUtils.clamp(range + e.deltaY * 0.001, 0.56, 1.67)
    }
  }
  function up() {
    drag = false
  }
  canvas.addEventListener('pointerdown', down)
  window.addEventListener('pointermove', move)
  canvas.addEventListener('lostpointercapture', up)
  canvas.addEventListener('wheel', wheel, { passive: false })
  function frame(w: number, h: number, t: number, dt: number, zoom: number, on: boolean) {
    follow = on
    const aspect = w / h,
      v = driver.speed,
      a = driver.angle,
      u = driver.pos.x,
      r = driver.pos.z
    if (v < -0.65) reversing = true
    if (v > 0.35) reversing = false
    const rear = a + (reversing ? 0 : Math.PI)
    const cameraYaw = [rear, -0.46, reduce.matches ? 0.76 : 0.47 + t * 0.21, az, 0][view]
    const angle = [0.395, 0.77, 0.36 + 0.12 * Math.cos(t * 0.37), el, 1.569][view]
    const top = view === 4,
      wide = view === 1 || top
    const homeHeight =
      Math.max(18.3, 23.85 / aspect) * (1 + (reduce.matches ? 0 : 0.12 * Math.exp(-t * 3.6)))
    const homeDist = homeHeight / (2 * Math.tan(Math.PI / 46))
    const intro = reduce.matches ? 0 : 0.128 * Math.exp(-3.67 * t)
    const look = reduce.matches ? 0 : dx + intro
    yaw += damp(0, angleDiff((on ? cameraYaw : look) - yaw), on ? 6 : 5, dt)

    const height = ground(u, r),
      lookAhead = wide ? 0 : Math.min(0.82, 0.16 + Math.abs(v) * 0.082)
    const lead = on && view === 0 ? lookAhead : 0
    x = damp(x, zoom * u - Math.sin(yaw) * lead, 18, dt)
    z = damp(z, zoom * r - Math.cos(yaw) * lead, 18, dt)
    y = damp(y, T.MathUtils.lerp(1.69, height + 0.35, zoom), 10, dt)
    const fov = top ? 18 : view === 1 ? 25 : 41 + Math.min(8, Math.abs(v) * 1.05) + (aspect < 1 ? 13 : 0)
    let dist = [4.06, 14.5, 6.55, 5.62, 43][view] * range
    if (aspect < 1) dist *= 1.2
    let lift = 0
    if (on && !wide) {
      // Lift above occluders between the focus and the desired camera position.
      for (const [ox, oz, radius] of driver.blocks) {
        const along = (ox - x) * Math.sin(yaw) + (oz - z) * Math.cos(yaw)
        if (along <= 0.21 || along > dist + 0.45) continue
        const cross = Math.abs((ox - x) * Math.cos(yaw) - (oz - z) * Math.sin(yaw))
        if (cross < radius + 0.22)
          lift = Math.max(lift, Math.atan2(Math.max(1.35, 2.36 * radius), along) - angle + 0.07)
      }
      if ((r < -2.1 && u < 1 && u > -9) || (u < -14 && u > -22 && r < -3) || (r < -2.3 && u > 1))
        lift = Math.max(lift, 1.04 - angle)
    }
    pitch = damp(
      pitch,
      on ? Math.min(1.55, angle + lift) : 0.533 + (reduce.matches ? 0 : dy),
      lift > 0 ? 13 : 6,
      dt,
    )
    const desired = T.MathUtils.lerp(homeDist, dist, zoom)
    distance = damp(distance, desired, 15, dt)
    const visible = T.MathUtils.lerp(
      homeHeight,
      2 * dist * Math.tan(T.MathUtils.degToRad(fov / 2)),
      zoom,
    )
    camera.aspect = aspect
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(visible / (2 * distance)))
    camera.position.set(
      x + Math.sin(yaw) * Math.cos(pitch) * distance,
      y + Math.sin(pitch) * distance,
      z + Math.cos(yaw) * Math.cos(pitch) * distance,
    )
    camera.lookAt(x, y, z)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  return {
    camera,
    frame,
    reset,
    next() {
      view = (view + 1) % views.length
      if (view === 3) {
        az = yaw
        el = pitch
      }
    },
    set range(v: number) {
      range = v
    },
    get range() {
      return range
    },
    get name() {
      return views[view]
    },
    get skip() {
      return skip
    },
    dispose() {
      window.removeEventListener('pointermove', move)
      canvas.removeEventListener('wheel', wheel)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('lostpointercapture', up)
    },
  }
}
