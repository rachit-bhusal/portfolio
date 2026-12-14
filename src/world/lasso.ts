import * as T from 'three'
import type { mount } from './motion'
import type { countryside } from './sound'

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => {
  const v = clamp(x)
  return v * v * (3 - 2 * v)
}
const tau = Math.PI * 2
// Solve a two-link chain in torso space. The pole keeps the elbow outside the vest.
function throwingArm({ bones, person }: ReturnType<typeof mount>['rig']) {
  const [a, b, c] = person.arms[0].map((i) => bones[i])
  const upper = b.position.clone(),
    lower = c.position.clone(),
    u = upper.length(),
    v = lower.length()
  upper.normalize()
  lower.normalize()
  const foreQ = new T.Quaternion(),
    axis = new T.Vector3(),
    pole = new T.Vector3(),
    fore = new T.Vector3(),
    inv = new T.Quaternion(),
    goal = new T.Vector3()
  return {
    hand: c,
    pose(x: number, y: number, z: number, strength: number, wrist: number) {
      a.quaternion.identity()
      b.quaternion.identity()
      c.quaternion.identity()
      if (strength < 0.001) return
      axis.set(x + 0.207, y - 2.109, z - 0.01)
      const d = T.MathUtils.clamp(axis.length(), 0.092, u + v - 0.002)
      axis.normalize()
      const along = (d * d + u * u - v * v) / (2 * d)
      pole.set(-1, -0.52, -0.31)
      pole
        .addScaledVector(axis, -axis.dot(pole))
        .normalize()
        .multiplyScalar(Math.sqrt(Math.max(0, u * u - along * along)))
      goal.copy(axis).multiplyScalar(along).add(pole)
      fore.copy(axis).multiplyScalar(d).sub(goal)
      inv.setFromUnitVectors(upper, goal.normalize())
      a.quaternion.slerp(inv, strength)
      inv.invert()
      inv.multiply(foreQ.setFromUnitVectors(lower, fore.normalize()))
      b.quaternion.slerp(inv, strength)
      c.rotation.set(-0.38 * strength, 0, wrist * strength)
    },
  }
}
type Button = HTMLButtonElement
export function lasso(
  horse: ReturnType<typeof mount>,
  audio: ReturnType<typeof countryside>,
  reduced: MediaQueryList,
) {
  const { bones, person } = horse.rig,
    arm = throwingArm(horse.rig),
    head = bones[person.face],
    hat = bones[person.brim],
    chest = bones[person.torso]
  const nav = document.querySelector<HTMLElement>('.home header .dock')!
  const canvas = document.createElement('canvas')
  canvas.id = 'lasso'
  canvas.ariaHidden = 'true'
  canvas.hidden = true
  document.body.append(canvas)
  const g = canvas.getContext('2d')!,
    point = new T.Vector3(),
    tip = new T.Vector3()
  let target: Button | null = null,
    label: HTMLElement | null = null,
    held = 0,
    flight = 0,
    raise = 0,
    phase = 0,
    spin = 0,
    click = 0,
    catchTime = 0
  let cast = 0,
    x = 0,
    y = 0,
    rx = 0,
    ry = 0,
    tilt = 0,
    prevWidth = 0,
    prevHeight = 0,
    leave = 0,
    aim = 0
  let idle = 0,
    gesture = 0,
    age = 0,
    next = 2.1,
    gestureAt = 8,
    elapsed = 0
  const hatY = hat.position.y
  const events = new AbortController()
  const opts = { signal: events.signal }
  function release() {
    target?.classList.remove('caught')
    if (label) label.style.translate = ''
    target = null
    label = null
    leave = 0
  }
  function select(button: Button) {
    if (reduced.matches || button === target) {
      leave = 0
      return
    }
    release()
    target = button
    label = button.querySelector('span')
    catchTime = leave = 0
    if (held < 0.01) audio.rope('draw')
  }
  nav.querySelectorAll<Button>('button').forEach((button) => {
    button.addEventListener(
      'pointerenter',
      (e) => {
        if (e.pointerType !== 'touch') select(button)
      },
      opts,
    )
    button.addEventListener(
      'pointerleave',
      () => {
        if (target === button) leave = 0.065
      },
      opts,
    )
    button.addEventListener(
      'focus',
      () => {
        if (button.matches(':focus-visible')) select(button)
      },
      opts,
    )
    button.addEventListener(
      'blur',
      () => {
        if (target === button) leave = 0.065
      },
      opts,
    )
    button.addEventListener(
      'click',
      (e) => {
        if (e instanceof PointerEvent && e.pointerType === 'touch') return
        select(button)
        click = 0.34
        audio.rope('snap')
      },
      opts,
    )
  })
  window.addEventListener('blur', release, opts)
  function stroke() {
    g.lineCap = 'round'
    g.lineJoin = 'round'
    g.strokeStyle = 'rgba(52,26,9,.78)'
    g.lineWidth = 4.3
    g.stroke()
    g.strokeStyle = '#d89b53'
    g.lineWidth = 3
    g.stroke()
    g.setLineDash([1.3, 3])
    g.strokeStyle = '#ffdfa0'
    g.lineWidth = 2
    g.stroke()
    g.setLineDash([])
  }
  function frame(
    camera: T.Camera,
    dt: number,
    home: boolean,
    summer: number,
    rain: number,
    wind: number,
  ) {
    elapsed += dt
    const moving = !reduced.matches
    if (!moving || (target && !target.offsetWidth)) release()
    click = Math.max(0, click - dt)
    if (leave > 0 && (leave -= dt) <= 0 && !click) release()
    if (leave < 0 && !click) release()
    if (!home || target || !moving) {
      if (idle > 0) next = 17 + 10 * Math.random()
      idle = 0
      age = 0
      gestureAt = 4
      gesture = 0
    } else {
      idle += dt
      if (idle >= next) {
        next = idle + 16 + Math.random() * 13
        gesture = 1
        age = 0
        gestureAt = idle + 6
        audio.rope('draw')
      } else if (idle >= gestureAt && next - idle > 2.6) {
        age = 0
        gestureAt = idle + 3 + Math.random() * 3
        gesture = summer + rain > 0.4 && Math.random() < 0.68 ? 2 : 2 + Math.floor(Math.random() * 4)
      }
      age += dt
    }
    const trick = gesture === 1 && age < 3.95
    const wave = ease(age / 0.48) * ease((2.4 - age) / 0.58)
    const adjust = gesture === 2 ? wave : trick ? ease(age / 0.36) * ease((1 - age) / 0.4) : 0
    const pat = gesture === 3 ? wave : 0,
      glance = gesture >= 4 ? wave : 0
    const casting = !!target || (trick && age > 0.57)
    const old = held
    held = clamp(held + dt * (target ? 3.25 : -2.62))
    if (target) catchTime += dt
    if (!target) cast = clamp(cast - dt / 0.386)
    else if (catchTime > 0.265 || cast > 0) cast = clamp(cast + dt / 0.395)
    flight = ease(cast)
    const tug = click > 0 ? Math.sin((Math.PI * click) / 0.34) : 0
    raise = T.MathUtils.damp(raise, casting ? 1 : 0, casting ? 13 : 9, dt)
    spin = T.MathUtils.damp(spin, casting ? (1 - flight) * 12 : 0, 5, dt)
    const prev = phase
    phase += dt * spin
    if (spin > 2 && Math.floor(phase / tau) !== Math.floor(prev / tau)) audio.rope('spin', spin / 12)
    if (target && catchTime >= 0.265 && catchTime - dt < 0.265) audio.rope('throw')
    if (!target && old > 0 && old >= 1 - dt * 2.62 && held < 1 - dt * 2.62) audio.rope('return')
    const bound = label?.getBoundingClientRect()
    const w = innerWidth,
      h = innerHeight
    const dx = bound ? bound.x + bound.width / 2 - w * 0.68 : 0
    aim = T.MathUtils.damp(
      aim,
      target ? Math.max(-0.48, Math.min(0.77, (dx / w) * 1.4 + 0.34)) : 0,
      10,
      dt,
    )
    head.rotation.y += aim + glance * (gesture === 4 ? -0.55 : 0.42)
    head.rotation.x -= 0.29 * raise + 0.12 * adjust + 0.1 * glance
    chest.rotation.z += 0.077 * raise
    chest.rotation.x += 0.22 * pat - 0.08 * summer * wave * (gesture === 5 ? 1 : 0) - 0.076 * tug
    hat.position.y = hatY + adjust * (0.023 + 0.061 * summer)
    hat.rotation.x += adjust * 0.145
    const reach = flight * (1 - 0.26 * tug)
    const px = -0.36 + 0.079 * Math.sin(phase) * (1 - reach) + 0.13 * reach,
      py = 2.566 + 0.029 * Math.cos(phase) - 0.181 * reach,
      pz = 0.105 + 0.086 * Math.cos(phase) + 0.292 * reach
    const blend = Math.max(adjust, pat)
    arm.pose(
      T.MathUtils.lerp(px, pat ? -0.139 : -0.098 + 0.085 * Math.sin(age * 3) * summer, blend),
      T.MathUtils.lerp(
        py,
        pat ? 1.91 + 0.037 * Math.sin(age * 10) : 2.49 - 0.082 * (rain + summer),
        blend,
      ),
      T.MathUtils.lerp(pz, pat ? 0.619 : 0.203, blend),
      Math.max(raise, blend),
      0.38 * Math.sin(phase),
    )
    if (!moving || (raise < 0.018 && !target)) {
      if (!canvas.hidden) canvas.hidden = true
      if (canvas.dataset.state !== 'rest') canvas.dataset.state = 'rest'
      return
    }
    // Keep the desktop idle overlay above the saddle. The riding dock is at the bottom.
    const sheet = home && w > 980 ? Math.ceil(h * 0.59) : h
    if (w !== prevWidth || sheet !== prevHeight) {
      const scale = Math.min(devicePixelRatio, 1.5)
      canvas.width = w * scale
      canvas.style.height = sheet + 'px'
      canvas.height = sheet * scale
      g.setTransform(scale, 0, 0, scale, 0, 0)
      prevWidth = w
      prevHeight = sheet
    }
    if (canvas.hidden) canvas.hidden = false
    arm.hand.getWorldPosition(point).project(camera)
    const ax = (point.x + 1) * w * 0.5,
      ay = (1 - point.y) * h * 0.5
    head.localToWorld(tip.set(0, 0.62, 0)).project(camera)
    const radius = Math.min(w * 0.112, h * 0.18) * (home ? 1 : 0.56)
    const a = (tip.x + 1) * w * 0.5 + radius * 0.31 * Math.cos(phase),
      b = Math.max(32, (1 - tip.y) * h * 0.5) + radius * 0.081 * Math.sin(phase)

    if (bound && target && label) {
      const tight = ease((catchTime - 0.63) / 0.17)
      if (tight > 0 && !target.classList.contains('caught')) {
        target.classList.add('caught')
        audio.rope('catch')
      }
      const d = Math.hypot(ax - bound.left, ay - bound.top) || 1
      const force =
        tight * (2 + 3 * Math.sin((catchTime - 0.63) * 20) * Math.exp(-7 * (catchTime - 0.63)) + 7 * tug)
      label.style.translate =
        ((ax - bound.left) * force) / d + 'px ' + ((ay - bound.top) * force) / d + 'px'
      const k = flight < 0.2 ? 1 : 1 - Math.exp(-dt * 24)
      x += (bound.left + bound.width * 0.5 - x) * k
      y += (bound.top + bound.height * 0.5 - y) * k
      rx += (bound.width * 0.62 + 16 - 7 * tight - rx) * k
      ry += (bound.height * 0.61 + 12 - 6 * tight - ry) * k
    }
    const spread = ease(raise) * ease((raise - 0.06) / 0.62)
    const cx = T.MathUtils.lerp(ax + (a - ax) * spread, x, flight)
    const cy =
      T.MathUtils.lerp(ay + (b - ay) * spread, y, flight) - Math.sin(flight * Math.PI) * h * 0.057
    const wide = T.MathUtils.lerp(radius * spread * (0.95 + 0.098 * Math.sin(phase)), rx, flight)
    const high = T.MathUtils.lerp(radius * spread * (0.19 + 0.052 * Math.cos(phase)), ry, flight)
    tilt = (1 - flight) * (0.134 * Math.cos(phase) + 0.045 * Math.sin(elapsed + wind))
    const r = Math.atan2((ay - cy) * wide, (ax - cx) * high) - tilt
    const kx = cx + wide * Math.cos(r) * Math.cos(tilt) - high * Math.sin(r) * Math.sin(tilt)
    const ky = cy + high * Math.sin(r) * Math.cos(tilt) + wide * Math.cos(r) * Math.sin(tilt)
    const sag =
      Math.min(58, Math.hypot(kx - ax, ky - ay) * 0.158) * (1 - 0.6 * flight - 0.3 * tug) +
      2 * Math.sin(elapsed * 3)
    g.clearRect(0, 0, w, sheet)
    g.globalAlpha = clamp(raise * 2)
    g.beginPath()
    g.moveTo(ax, ay)
    g.bezierCurveTo(
      ax + (kx - ax) * 0.27 + wind * 5,
      ay + (ky - ay) * 0.24 + sag,
      ax + (kx - ax) * 0.68,
      ay + (ky - ay) * 0.77 + sag,
      kx,
      ky,
    )
    g.ellipse(cx, cy, wide, high, tilt, r, r + tau)
    stroke()
    g.fillStyle = '#70421c'
    g.beginPath()
    g.ellipse(kx, ky, 5.4, 4.1, r, 0, tau)
    g.fill()
    g.fillStyle = '#ffda93'
    g.fillRect(kx - 2, ky - 2, 4, 2)
    canvas.dataset.state = target ? (flight > 0.99 ? 'caught' : 'casting') : held ? 'return' : 'swing'
  }
  return {
    frame,
    release() {
      release()
      canvas.hidden = true
    },
    dispose() {
      events.abort()
      release()
      canvas.remove()
    },
  }
}
