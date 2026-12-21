import * as T from 'three'
import type { Rider } from './ride'
import { ground, places, type Point } from './places.ts'
export const views = ['Trail', 'Isometric', 'Cinematic', 'Orbit', 'Top down']
export function rig(
  canvas: HTMLCanvasElement,
  rider: Rider,
  reduce: MediaQueryList,
  invalidate: () => void,
) {
  const camera = new T.PerspectiveCamera(49, 1, 0.028, 120)
  let view = 0,
    range = 1,
    az = 0,
    el = 0.205,
    px = 0,
    py = 0,
    skip = false,
    drag = false,
    pointer = -1,
    held = false,
    follow = false,
    delay = 0
  const forward = new T.Vector3(0, 0, 1),
    axis = new T.Vector3(0, 1, 0),
    focus = new T.Vector3(),
    direction = new T.Vector3(),
    desired = new T.Quaternion(),
    rotation = new T.Quaternion()
  let boom = 3.34,
    pitch = 0.205
  let orbit = 0,
    lift = 0,
    yaw = 0,
    elevation = 0
  canvas.ondblclick = () => {
    if (!follow) {
      orbit = lift = 0
      invalidate()
    }
  }
  const reset = () => {
    orbit = lift = 0
    view = 0
    az = rider.angle + Math.PI
    el = 0.205
    held = false
    delay = 0
    range = 1
    drag = skip = false
  }
  function down(e: PointerEvent) {
    skip = false
    if (drag) return
    pointer = e.pointerId
    px = e.clientX
    py = e.clientY
    drag = true
    canvas.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent) {
    if (!drag || pointer !== e.pointerId) return
    if (Math.hypot(e.clientX - px, e.clientY - py) < 3 && !skip) return
    skip = true
    if (!follow) {
      orbit = T.MathUtils.clamp(orbit + (px - e.clientX) * 0.004, -0.44, 0.46)
      lift = T.MathUtils.clamp(lift + (e.clientY - py) * 0.003, -0.08, 0.27)
      px = e.clientX
      py = e.clientY
      invalidate()
      return
    }
    delay = 0.7
    if (view !== 0 && view !== 3) view = 3
    az += (px - e.clientX) * 0.006
    el = T.MathUtils.clamp(el + (e.clientY - py) * 0.006, -1.48, 1.495)
    px = e.clientX
    py = e.clientY
  }
  function wheel(e: WheelEvent) {
    if (follow) {
      e.preventDefault()
      range = T.MathUtils.clamp(range + e.deltaY * 0.001, 0.65, 1.62)
    }
  }
  function up(e: PointerEvent) {
    if (pointer !== e.pointerId) return
    pointer = -1
    drag = false
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('lostpointercapture', up)
  canvas.addEventListener('wheel', wheel, { passive: false })
  function frame(w: number, h: number, dt: number, on: boolean, pos: Point, heading: number) {
    const portrait = w / h < 1
    camera.aspect = w / h
    const init = !follow
    follow = on
    if (!on) {
      const narrow = w / h < 1.05
      camera.fov = narrow ? 38 : 33
      const k = reduce.matches ? 1 : 1 - Math.exp(-13 * dt)
      yaw += (orbit - yaw) * k
      elevation += (lift - elevation) * k
      const r = narrow ? Math.max(8.05, 5.1 / (w / h)) : Math.max(6.76, 10.16 / (w / h))
      camera.position.set(
        r * Math.sin(yaw) * Math.cos(elevation),
        (narrow ? 1.68 : 1.55) + r * Math.sin(elevation),
        r * Math.cos(yaw) * Math.cos(elevation),
      )
      camera.lookAt(0, 1.39, 0)
      camera.setViewOffset(w, h, narrow ? 0 : -w * 0.183, narrow ? -h * 0.149 : -h * 0.031, w, h)
      camera.updateMatrixWorld()
      return
    }
    if (init) {
      camera.clearViewOffset()
      pitch = el
      az = heading + Math.PI
      rotation.setFromAxisAngle(axis, az)
    }
    if (!drag && !held) {
      if (delay > 0) delay -= dt
      else if (
        view === 0 &&
        (Math.abs(rider.speed) > 0.04 || Math.abs(rider.turnRate) > 0.1 || delay === -1)
      ) {
        az = heading + Math.PI
        if (Math.abs(rider.speed) > 0.04) delay = 0
        el = T.MathUtils.damp(el, 0.205, 2, dt)
      }
    }
    const wide = view === 4 || view === 1
    let arrival = 0
    if (view === 0 && !held && !drag && delay <= 0)
      for (const p of places) {
        const dx = p.x - pos.x,
          dz = p.z - pos.z
        const facing = -dx * Math.sin(az) - dz * Math.cos(az)
        if (p.id === 'home') {
          if (portrait)
            arrival = Math.max(
              arrival,
              0.64 *
                T.MathUtils.smoothstep(facing / Math.max(0.1, Math.hypot(dx, dz)), 0.81, 0.99) *
                (1 - T.MathUtils.smoothstep(Math.hypot(dx, dz), 5, 7)),
            )
          continue
        }
        if (facing > 0.2) {
          const close = 1 - T.MathUtils.smoothstep(Math.hypot(dx, dz), 3.25, 6.8)
          arrival = Math.max(
            arrival,
            close * T.MathUtils.smoothstep(facing, 0.2, 1.8) * Math.min(1, p.h / 4),
          )
        }
      }
    const theta = [az, -0.5, az + 0.94, az, 0][view]
    const tilt = [el - 0.143 * arrival, 0.78, 0.17, el, 1.563][view]
    desired.setFromAxisAngle(axis, theta)
    rotation.slerp(desired, init || reduce.matches ? 1 : 1 - Math.exp(-dt * (drag ? 18 : 6.4)))
    pitch = T.MathUtils.damp(pitch, tilt, drag ? 18 : 7, dt)
    direction.copy(forward).applyQuaternion(rotation)
    const y = ground(pos.x, pos.z) + 0.73 + arrival * 0.535
    if (init || Math.hypot(focus.x - pos.x, focus.z - pos.z) > 3.2) focus.set(pos.x, y, pos.z)
    focus.x = T.MathUtils.damp(focus.x, pos.x, 24, dt)
    focus.z = T.MathUtils.damp(focus.z, pos.z, 24, dt)
    focus.y = T.MathUtils.damp(focus.y, y, 8, dt)
    // Leave space for the courtyard and flagpoles on tall phone screens.
    const narrow = 1 - T.MathUtils.smoothstep(camera.aspect, 0.47, 0.73)
    const dist =
      [3.34 + arrival * (1.53 + 2.18 * narrow), 8.2, 3.1, 2.76, 18][view] * range * (portrait ? 1.23 : 1)
    // Past the horizon, tilt the view up without driving the boom underground.
    const boomPitch = Math.max(0.06, pitch)
    // Only shorten the boom. The mount's vertical gait cycle and ground normals never rotate this frame.
    let limit = dist
    if (!wide)
      for (const [x, z, r] of rider.blocks) {
        if (r < 0.05) continue // low fence rails are below the sightline
        const dx = x - focus.x,
          dz = z - focus.z,
          along = dx * direction.x + dz * direction.z
        if (along < 0.4 || along > dist + r || Math.abs(dx * direction.z - dz * direction.x) > r + 0.13)
          continue
        if (along * Math.tan(boomPitch) < Math.max(1, r * 2.1))
          limit = Math.min(limit, Math.max(dist * 0.76, along - r - 0.15))
      }
    boom = init ? limit : T.MathUtils.damp(boom, limit, limit < boom ? 6 : 3.4, dt)
    const fov = 53 + arrival * narrow * 14
    camera.fov = portrait
      ? init || reduce.matches
        ? fov
        : T.MathUtils.damp(camera.fov, fov, 7, dt)
      : 49
    camera.position.copy(focus).addScaledVector(direction, Math.cos(boomPitch) * boom)
    camera.position.y += Math.sin(boomPitch) * boom
    camera.lookAt(focus)
    camera.rotateX(boomPitch - pitch)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  return {
    camera,
    frame,
    reset,
    release() {
      drag = false
      pointer = -1
    },
    toggle() {
      held = !held
      delay = -1
    },
    get locked() {
      return held
    },
    next() {
      view = (view + 1) % views.length
      if (view === 3) el = 0.32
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
      canvas.ondblclick = null
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('wheel', wheel)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('lostpointercapture', up)
    },
  }
}
