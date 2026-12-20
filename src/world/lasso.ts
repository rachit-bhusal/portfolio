import { hemp } from './hemp'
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
  const shoulderY = a.position.y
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
    pose(x: number, y: number, z: number, strength: number, wrist: number, lift = 0) {
      a.position.y = shoulderY + lift
      a.quaternion.identity()
      b.quaternion.identity()
      c.quaternion.identity()
      if (strength < 0.001) return
      axis.set(x + 0.207, y - 2.109 - lift, z - 0.01)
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
  const signal = new AbortController(),
    opts = { signal: signal.signal }
  const canvas = document.createElement('canvas')
  canvas.id = 'lasso'
  canvas.ariaHidden = 'true'
  canvas.hidden = true
  document.body.append(canvas)
  const line = hemp(canvas),
    point = new T.Vector3(),
    tip = new T.Vector3()
  const scalp = bones[person.scalp],
    smile = bones[person.smile]
  const seat = horse.rig.rest[person.torso],
    hatRest = hat.position.clone()
  const labels = Array.from(nav.querySelectorAll<Button>('button')).map((button) => {
    const label = button.querySelector('span')!
    const item = { button, label, pull: 0, velocity: 0, dx: 0, dy: 0 }
    button.addEventListener(
      'pointerenter',
      (e) => {
        if (e.pointerType !== 'touch') select(item)
      },
      opts,
    )
    button.addEventListener(
      'pointerleave',
      () => {
        if (target === item) leave = 0.054
      },
      opts,
    )
    button.addEventListener(
      'focus',
      () => {
        if (button.matches(':focus-visible')) select(item)
      },
      opts,
    )
    button.addEventListener(
      'blur',
      () => {
        if (target === item) leave = 0.045
      },
      opts,
    )
    button.addEventListener(
      'click',
      (e) => {
        if (
          reduced.matches ||
          signal.signal.aborted ||
          (e instanceof PointerEvent && e.pointerType === 'touch')
        )
          return
        audio.rope('snap')
      },
      opts,
    )
    return item
  })
  type Item = (typeof labels)[number]
  let target: Item | null = null
  let age = 0,
    greeting = true,
    hatLift = 0,
    grip = 0,
    smiling = 0
  let clock = 0,
    next = 4.4,
    rest = 0,
    trick = 0,
    variation = 0,
    leave = 0
  let phase = 0,
    spin = 0,
    raise = 0,
    cast = 0,
    catchAge = 0,
    aim = 0
  let x = 0,
    y = 0,
    rx = 0,
    ry = 0
  function drop() {
    target?.button.classList.remove('caught')
    target = null
    leave = 0
  }
  function select(item: Item) {
    if (reduced.matches) return
    leave = 0
    if (item === target) return
    drop()
    cast = Math.min(cast, 0.43)
    target = item
    greeting = false
    trick = 0
    rest = 0
    next = 14
    catchAge = 0
    if (raise < 0.05) audio.rope('draw')
  }
  function release() {
    drop()
    audio.stopRope()
    bones[person.coil].scale.set(1, 1, 1)
    greeting = false
    for (const item of labels) {
      item.pull = item.velocity = 0
      item.label.style.transform = ''
      for (const el of item.label.children) (el as HTMLElement).style.transform = ''
    }
    trick = raise = hatLift = grip = smiling = cast = spin = aim = 0
    hat.position.copy(hatRest)
    hat.rotation.set(0, 0, 0)
    smile.scale.set(1, 1, 1)
    arm.pose(0, 0, 0, 0, 0)
    line.reset()
  }
  window.addEventListener('blur', release, opts)
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') release()
    },
    opts,
  )
  window.addEventListener(
    'pointerdown',
    () => {
      if (greeting) greeting = false
    },
    opts,
  )
  function frame(camera: T.Camera, dt: number, summer: number, rain: number, wind: number) {
    if (reduced.matches) {
      if (greeting || !canvas.hidden) release()
      return
    }
    clock += dt
    if ((leave > 0 && (leave -= dt) <= 0) || (target && !target.button.offsetWidth)) drop()
    if (!target) rest += dt
    if (!target && rest >= next) {
      trick = 1
      rest = 0
      next = 17 + Math.random() * 10
      variation = Math.random()
      audio.rope('draw')
    }
    if (trick && rest > 4.36) trick = 0
    if (rest > 8 && rest < 8.1 && !trick && !greeting) {
      greeting = true
      age = 0
      rest = 8.2
    }
    // Only one gesture controls the wrist. Seat the hat before a queued cast.
    if (greeting) {
      age += dt
      if (age >= 2.82) greeting = false
    }
    const gesture = greeting ? ease(age / 0.46) * ease((2.81 - age) / 0.48) : 0
    if (greeting) {
      grip = ease((age - 0.18) / 0.58) * ease((2.75 - age) / 0.63)
      hatLift = ease((age - 0.78) / 0.51) * ease((2.12 - age) / 0.48)
      smiling = ease((age - 0.65) / 0.56) * ease((2.67 - age) / 0.59)
    } else {
      hatLift = Math.max(0, hatLift - dt * 8)
      if (hatLift === 0) grip = Math.max(0, grip - dt * 6.7)
      smiling = Math.max(0, smiling - dt * 4)
    }
    const ready = grip < 0.04 && !greeting
    const casting = ready && (!!target || trick === 1)
    if (target && ready) catchAge += dt
    if (target && catchAge >= 0.235 && catchAge - dt < 0.235) audio.rope('throw')
    if (!target && cast === 1) audio.rope('return')
    if (!target) cast = clamp(cast - dt / 0.46)
    else if (ready && (cast > 0 || catchAge > 0.235)) cast = clamp(cast + dt / 0.378)
    const flight = ease(cast)
    const tight = target ? ease((catchAge - 0.59) / 0.17) * flight : 0
    if (tight > 0.07 && target && !target.button.classList.contains('caught')) {
      target.button.classList.add('caught')
      audio.rope('catch')
    }
    raise = T.MathUtils.damp(raise, casting ? 1 : 0, casting ? 13 : 7.4, dt)
    bones[person.coil].scale.set(1, 1 - 0.33 * raise, 1 - 0.16 * raise)
    spin = T.MathUtils.damp(
      spin,
      casting ? (1 - flight) * (target ? 13 : 7.2 + variation * 4) : 0,
      6,
      dt,
    )
    const prev = phase
    phase += dt * spin
    if (spin > 2 && Math.floor(phase / tau) !== Math.floor(prev / tau)) audio.rope('spin', spin / 12)
    const w = innerWidth,
      h = innerHeight
    const bound = target?.button.getBoundingClientRect()
    const direction = bound ? (bound.left + bound.width * 0.5) / w - 0.63 : 0
    aim = T.MathUtils.damp(
      aim,
      bound ? T.MathUtils.clamp(0.38 + direction * 1.84, -0.56, 0.94) : 0,
      8,
      dt,
    )
    head.rotation.y += aim + gesture * 0.389
    head.rotation.x += -0.32 * raise + 0.145 * ease((age - 1.14) / 0.32) * hatLift
    smile.scale.set(1 + 0.09 * smiling, 1 + 0.52 * smiling, 1)
    chest.rotation.z += 0.086 * raise - 0.028 * grip - 0.051 * tight
    chest.rotation.x += 0.033 * grip - 0.066 * raise + 0.042 * tight + 0.02 * raise * Math.sin(phase)
    hat.position.copy(hatRest)
    hat.position.y += hatLift * 0.158
    hat.position.z += hatLift * 0.042
    hat.position.x -= hatLift * 0.019
    hat.rotation.x -= hatLift * 0.224
    hat.rotation.z = -hatLift * 0.111
    scalp.scale.y = 0.79 + 0.19 * hatLift
    if (grip > 0.001) {
      hat.localToWorld(point.set(-0.18, 0.023, 0.178))
      chest.worldToLocal(point).add(seat)
      arm.pose(point.x, point.y, point.z, grip, -0.26, hatLift * 0.117)
    } else {
      const swing = 1 - flight
      const wipe =
        summer + rain > 0.4 && rest > 12 && rest < 14
          ? ease((rest - 12) / 0.65) * ease((14 - rest) / 0.64)
          : 0
      const pat = rest > 14.5 && rest < 16.5 ? ease((rest - 14.5) / 0.5) * ease((16.5 - rest) / 0.56) : 0
      const a = wipe + pat
      arm.pose(
        T.MathUtils.lerp(
          -0.358 + 0.11 * Math.sin(phase) * swing + 0.13 * flight,
          pat ? -0.117 : -0.112 + 0.064 * Math.sin(rest * 5),
          a,
        ),
        T.MathUtils.lerp(
          2.571 + 0.054 * Math.cos(phase) * swing - 0.154 * flight + 0.054 * tight,
          pat ? 1.85 + 0.037 * Math.sin(rest * 9) : 2.423,
          a,
        ),
        T.MathUtils.lerp(
          0.114 + 0.118 * Math.cos(phase) * swing + 0.342 * flight - 0.125 * tight,
          pat ? 0.603 : 0.207,
          a,
        ),
        Math.max(raise, a),
        0.48 * Math.sin(phase),
      )
    }
    arm.hand.localToWorld(point.set(0, 0.004, 0.021)).project(camera)
    const ax = (point.x + 1) * w * 0.5,
      ay = (1 - point.y) * h * 0.5
    for (const item of labels) {
      const selected = item === target
      if (!selected && item.pull === 0 && !item.velocity) continue
      if (selected && bound) {
        const dx = ax - bound.x - bound.width / 2,
          dy = ay - bound.y - bound.height / 2
        const d = Math.max(1, Math.hypot(dx, dy))
        item.dx = dx / d
        item.dy = dy / d
      }
      for (let remain = dt; remain > 0; remain -= 0.01) {
        const step = Math.min(0.01, remain)
        item.velocity += (610 * ((selected ? tight : 0) - item.pull) - 26 * item.velocity) * step
        item.pull += item.velocity * step
      }
      if (!selected && Math.abs(item.pull) < 0.001 && Math.abs(item.velocity) < 0.02) {
        item.pull = item.velocity = 0
      }
      const amount = item.pull
      item.label.style.transform = amount
        ? 'translate(' +
          item.dx * amount * 8.7 +
          'px,' +
          item.dy * amount * 8.7 +
          'px) rotate(' +
          item.dx * amount * 3.6 +
          'deg) scaleX(' +
          (1 - 0.079 * amount) +
          ')'
        : ''
      for (let j = 0; j < item.label.children.length; j++) {
        const e = item.label.children[j] as HTMLElement
        e.style.transform = amount
          ? 'translateY(' +
            (0.154 * item.velocity * Math.sin(j * 0.8) + 0.31 * amount * Math.sin(j)) +
            'px)'
          : ''
      }
    }
    canvas.dataset.gesture = hatLift > 0.9 ? 'salute' : greeting ? 'greeting' : casting ? 'rope' : 'idle'
    if ((raise < 0.016 && !target) || !ready) {
      if (!canvas.hidden) line.reset()
      return
    }
    if (target) {
      const b = target.label.getBoundingClientRect()
      const k = flight < 0.08 || tight > 0.42 ? 1 : 1 - Math.exp(-27 * dt)
      x += (b.left + b.width * 0.5 - x) * k
      y += (b.top + b.height * 0.5 - y) * k
      rx += (b.width * 0.5 + 28 - 22 * tight - rx) * k
      ry += (target.label.offsetHeight * 0.5 + 21 - 20 * tight - ry) * k
    }
    if (!target) {
      rx += dt * 43 * flight
      ry += dt * 52 * flight
    }
    head.localToWorld(tip.set(0, 0.665, 0)).project(camera)
    // Wind down through a final smaller turn at the saddle before hiding the overlay.
    const recovery = !casting && cast < 0.04 && raise < 0.43
    const spread = ease((raise - 0.075) / 0.76) * ease(raise)
    const r = Math.min(w * 0.123, h * 0.172) * spread * (0.91 + 0.15 * variation)
    const tx = (tip.x + 1) * w * 0.5 + r * (0.266 * Math.cos(phase) - 0.12)
    const ty = Math.max(48, (1 - tip.y) * h * 0.5) + r * 0.095 * Math.sin(phase)
    const cx =
      T.MathUtils.lerp(ax + (tx - ax) * spread, x, flight) +
      Math.sin(flight * Math.PI) * (x < ax ? -26 : 26)
    const cy =
      T.MathUtils.lerp(ay + (ty - ay) * spread, y, flight) - Math.sin(flight * Math.PI) * h * 0.059
    const coil = recovery ? Math.sin((raise / 0.43) * Math.PI) * Math.min(26, w * 0.04) : 0
    const width = coil + T.MathUtils.lerp(r * (0.97 + 0.103 * Math.sin(phase)), rx, flight)
    const height =
      coil * 0.79 +
      T.MathUtils.lerp(r * (0.206 + 0.066 * Math.cos(phase)), ry, flight) +
      Math.sin(flight * Math.PI) * 16
    const tilt =
      (1 - flight) * (0.159 * Math.cos(phase) + 0.057 * Math.sin(clock + wind)) +
      (target?.dx || 0) * 0.063 * tight
    line.draw(dt, ax, ay, cx, cy, width, height, tilt, phase, tight, wind, raise, target?.label || null)
    canvas.dataset.state = target ? (tight > 0.07 ? 'caught' : 'casting') : trick ? 'swing' : 'return'
  }
  return {
    frame,
    release,
    dispose() {
      signal.abort()
      release()
      canvas.width = canvas.height = 0
      canvas.remove()
    },
  }
}
