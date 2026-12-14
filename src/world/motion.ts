import * as T from 'three'
import { quarterHorse } from './quarterHorse.ts'
import { ground, places, type Point } from './places.ts'
import type { Rider } from './ride.ts'
export type Strike = (x: number, z: number, angle: number, speed: number) => void
const tau = 2 * Math.PI
// Duty factor, stride length (metres), clearance, suspension, left hind / fore, right hind / fore contact phases.
const gaits = [
  [0.68, 1.74, 0.117, 0.028, 0, 0.25, 0.5, 0.75],
  [0.445, 2.46, 0.19, 0.058, 0, 0.5, 0.5, 0],
  [0.34, 3.79, 0.258, 0.08, 0, 0.326, 0.326, 0.627],
  [0.237, 5.24, 0.314, 0.116, 0, 0.398, 0.153, 0.573],
]
const unit = 0.355
export function mount() {
  const rig = quarterHorse(),
    { mesh, bones, root, head, neck, tip, tail, eyes, ears, locks, person, legs } = rig
  mesh.name = 'Rachit and the bay'
  // Keep authored tracks separate from additive breathing and IK, even if the mixer skips an unchanged track.
  const pose = new T.Group(),
    channels = [root, neck, head, person.hip, person.torso, person.face]
  const targets = channels.map((index) => {
    const node = new T.Object3D()
    node.name = bones[index].name
    node.position.copy(bones[index].position)
    pose.add(node)
    return node
  })
  const mixer = new T.AnimationMixer(pose)
  const times = Array.from({ length: 33 }, (_, i) => i / 32)
  // A common normalized stride clock lets a planted hoof survive a gait change.
  const actions = gaits.map((g, i) => {
    const track = (key: string, fn: (a: number) => number) =>
      new T.NumberKeyframeTrack(
        key,
        times,
        times.map((t) => fn(t * tau)),
        T.InterpolateSmooth,
      )
    const pulses = i < 2 ? 2 : 1
    const clip = new T.AnimationClip(['Walk', 'Trot', 'Canter', 'Gallop'][i], 1, [
      track('Barrel.position[y]', (a) => 1.27 - g[3] * (0.24 + 0.67 * Math.cos(pulses * a - 0.63))),
      track(
        'Neck.rotation[x]',
        (a) => 0.034 * Math.cos(pulses * a + 0.6) + (i === 1 ? 0.018 : 0.058) * Math.sin(a),
      ),
      track('Poll.rotation[x]', (a) => -0.052 * Math.cos(a + 0.18)),
      track('Seat.rotation[x]', (a) => 0.048 * Math.sin(pulses * a - 0.37)),
      track(
        'Rider.rotation[x]',
        (a) => [0.022, 0.104, 0.196, 0.315][i] - 0.057 * Math.cos(pulses * a - 0.67),
      ),
      track('Hat.rotation[x]', (a) => -0.064 * i + 0.022 * Math.sin(a)),
    ])
    const action = mixer.clipAction(clip)
    action.paused = true
    action.play()
    return action
  })
  const weights = [1, 0, 0, 0],
    contact = legs.map(() => true)
  let phase = 0,
    lastRun = 0,
    voice = 0,
    look = 0,
    idle = 0,
    amp = 0,
    previous = 0,
    wasAirborne = false,
    stop = 0
  function update(
    pos: Point,
    yaw: number,
    r: Rider,
    time: number,
    dt: number,
    portrait: boolean,
    strike: Strike,
  ) {
    const speed = portrait ? 0 : r.speed,
      v = Math.abs(speed),
      jump = portrait ? 0 : r.jump,
      land = portrait ? 0 : r.landing
    const co = Math.cos(yaw),
      si = Math.sin(yaw),
      alt = portrait ? 0 : ground(pos.x, pos.z)
    const grade = portrait
      ? 0
      : Math.atan2(
          ground(pos.x + si * 0.33, pos.z + co * 0.33) - ground(pos.x - si * 0.33, pos.z - co * 0.33),
          0.66,
        )
    const turn = portrait ? 0 : r.turnRate
    // A pivot still needs short, alternating steps. Combine stride and angular travel at the shoulder.
    const travel = Math.hypot(v, turn * 0.26)
    amp = T.MathUtils.damp(amp, Math.min(1, travel * 4.7), 12, dt)
    stop = T.MathUtils.damp(stop, Math.max(0, (previous - v) / Math.max(dt, 0.001)) * 0.011, 7, dt)
    previous = v
    const blend =
      T.MathUtils.smoothstep(v, 0.72, 1.19) +
      T.MathUtils.smoothstep(v, 1.69, 2.24) +
      T.MathUtils.smoothstep(v, 3.04, 3.74)
    let stride = 0
    for (let i = 0; i < 4; i++) {
      weights[i] = T.MathUtils.damp(weights[i], Math.max(0, 1 - Math.abs(blend - i)), 13, dt)
      stride += weights[i] * gaits[i][1]
    }
    const progress = r.progress ?? lastRun + speed * dt
    const advance = Math.abs(progress - lastRun) < 0.38 ? progress - lastRun : 0
    lastRun = progress
    phase =
      (phase +
        (portrait
          ? 0
          : ((speed < 0 ? -1 : 1) * Math.hypot(advance, turn * 0.26 * dt)) / (unit * stride)) +
        1) %
      1
    for (let i = 0; i < 4; i++) {
      actions[i].time = phase
      actions[i].setEffectiveWeight(weights[i] * amp * (1 - jump * 0.85))
    }
    mixer.update(0)
    for (let j = 0; j < channels.length; j++) {
      const b = bones[channels[j]]
      b.position.copy(targets[j].position)
      b.quaternion.copy(targets[j].quaternion)
    }
    const bob = bones[root].position.y - 1.27 + 0.007 * Math.sin(time * 2.4) - 0.076 * land
    bones[root].position.y = 1.27 + bob
    bones[root].rotation.set(-grade - 0.116 * jump + 0.044 * land, 0, turn * v * 0.013)
    bones[neck].rotation.x += 0.044 * Math.sin(time * 1.21) + jump * 0.11 + stop * 0.52
    bones[neck].rotation.y = turn * 0.087 + 0.039 * Math.sin(time * 0.79)
    bones[head].rotation.x += 0.044 * Math.cos(time * 1.64)
    voice = Math.max(0, voice - dt)
    const call = Math.min(1, (2.68 - voice) * 5, voice * 1.25)
    idle = travel > 0.08 || jump || portrait || call ? 0 : idle + dt
    const graze = Math.max(0, Math.sin(idle * 0.57 - 2.9)) ** 3
    bones[neck].rotation.x += graze * 0.87 - call * 0.32
    bones[head].rotation.x += graze * 0.17 - call * (0.21 + 0.038 * Math.sin(voice * 25))
    bones[rig.jaw].rotation.x =
      call * (0.176 + 0.047 * Math.sin(voice * 23)) + 0.052 * graze * (1 + Math.sin(time * 6))
    bones[tail].rotation.set(
      0.064 * v + 0.064 * Math.sin(time * 2),
      0.18 * Math.sin(time * 1.8),
      0.083 * Math.cos(time * 2.4),
    )
    bones[tip].rotation.set(0.14 * Math.cos(time * 3) + 0.068 * v, 0, 0.24 * Math.sin(time * 2.43))
    for (let i = 0; i < locks.length; i++)
      bones[locks[i]].rotation.x = 0.093 * Math.sin(time * 3.5 + i * 0.42) + 0.14 * v
    for (let i = 0; i < 2; i++) {
      bones[rig.nostrils[i]].scale.y = 1 + call * 0.42 + v * 0.043 + 0.094 * Math.sin(time * 3.7)
      bones[ears[i]].rotation.x = call * -0.49 + 0.31 * Math.max(0, Math.cos(time * 3.81 + i)) ** 18
      bones[person.lids[i]].scale.y = 1 - 0.95 * Math.max(0, 1 - Math.abs((time % 4.09) - 2.14) * 12)
      bones[ears[i]].rotation.z = 0.16 * Math.sin(time * 2 + i * 1.6) + 0.17 * Math.sin(time * 5 + i)
      bones[eyes[i]].scale.y = 1 - 0.93 * Math.max(0, 1 - Math.abs((time % 4.87) - 1.43) * 11)
    }
    let aim = 0,
      best = 4.8
    if (!portrait)
      for (const p of places) {
        const x = p.x - pos.x,
          z = p.z - pos.z,
          d = Math.hypot(x, z)
        if (d < best && z * co + x * si > 0) {
          aim = T.MathUtils.clamp(Math.atan2(x * co - z * si, x * si + z * co), -0.45, 0.45)
          best = d
        }
      }
    look = T.MathUtils.damp(look, aim, 3, dt)
    bones[person.brim].rotation.x = bob * 0.32 + 0.018 * Math.sin(time * 2.5)
    bones[person.torso].rotation.x += graze * 0.16 - call * 0.082 + 0.25 * jump + stop + 0.066 * land
    bones[person.torso].rotation.z = -turn * 0.052
    bones[person.face].rotation.y =
      look + turn * 0.123 + 0.08 * Math.sin(time * 0.92) + (portrait ? 0.54 : 0)
    bones[person.face].rotation.x += 0.026 * Math.sin(time * 1.71)
    bones[person.curls].rotation.set(
      0.048 * Math.sin(time * 2.4) + 0.16 * v,
      0.059 * Math.sin(time * 2.12),
      0.035 * Math.sin(time * 3),
    )
    bones[person.scalp].scale.y = 0.79
    mesh.geometry.setDrawRange(0, portrait ? Infinity : mesh.geometry.userData.baseCount)
    const scale = portrait ? 1 : unit
    mesh.scale.setScalar(scale)
    mesh.rotation.y = yaw
    mesh.position.set(portrait ? 0 : pos.x, alt + 0.39 * jump, portrait ? 0 : pos.z)
    for (let j = 0; j < legs.length; j++) {
      const l = legs[j]
      let reach = 0,
        lift = 0,
        planted = 0
      for (let i = 0; i < 4; i++) {
        const g = gaits[i],
          f = (phase + 1 - g[4 + j]) % 1,
          duty = g[0]
        const u = Math.max(0, (f - duty) / (1 - duty))
        // Constant-speed stance followed by an eased recovery with toe break-over.
        const delta = f < duty ? 0.5 - f / duty : -0.5 * Math.cos(Math.PI * u)
        reach += weights[i] * delta * duty * stride
        lift += weights[i] * g[2] * Math.sin(Math.PI * u) ** 1.55
        if (f < duty) planted += weights[i]
      }
      const velocity = (speed < 0 ? -1 : 1) / Math.max(0.14, travel)
      const step =
        reach * amp * (1 - jump) * (speed - l.x * turn * unit) * velocity + (1 - amp) * l.s * 0.068
      const lateral = T.MathUtils.clamp(
        reach * amp * (1 - jump) * l.z * turn * unit * velocity,
        -0.132,
        0.132,
      )
      const offset = l.z + step + (l.front ? -0.31 : 0.15) * jump
      const wx = pos.x + unit * ((l.x + lateral) * co + offset * si),
        wz = pos.z + unit * (offset * co - (l.x + lateral) * si)
      const rise = portrait ? 0 : (ground(wx, wz) - alt) / unit - offset * Math.sin(grade)
      const up =
        (l.front && l.s > 0 ? 0.068 * Math.max(0, Math.sin(idle * 1.13 - 1.1)) ** 12 : 0) +
        lift * amp +
        (l.front ? 0.362 : 0.23) * jump
      // Two-link sagittal IK. Shift the scapula above full extension, keeping the toe on the sampled surface.
      const a = Math.hypot(l.y - l.jointY, l.jointZ - l.z),
        b = Math.hypot(l.jointY - 0.165, l.jointZ - l.z)
      const dz = offset - l.z
      const down = l.y - 0.165 + bob - up - T.MathUtils.clamp(rise, -0.16, 0.16)
      const span = Math.hypot(down, dz),
        length = Math.min(a + b - 0.0001, span)
      const flex =
        Math.acos(T.MathUtils.clamp((length * length - a * a - b * b) / (2 * a * b), -1, 1)) *
        (l.front ? 1 : -1)
      const alpha = Math.atan2(-dz, down) - Math.atan2(b * Math.sin(flex), a + b * Math.cos(flex))
      const restA = Math.atan2(l.z - l.jointZ, l.y - l.jointY),
        restB = Math.atan2(l.jointZ - l.z, l.jointY - 0.165)
      const upper = bones[l.upper],
        lower = bones[l.lower]
      upper.position.y = l.y - 1.27 - ((span - length) * down) / span
      upper.position.z = l.z + ((span - length) * dz) / span
      upper.rotation.order = 'ZXY'
      upper.rotation.z = Math.atan2(lateral, down)
      upper.rotation.x = alpha - restA
      lower.rotation.x = flex + restA - restB
      bones[l.foot].rotation.x = -(upper.rotation.x + lower.rotation.x) + up * 1.54 + grade
      const hit = planted > 0.48 && jump < 0.04
      if (hit && !contact[j] && travel > 0.11 && !portrait && !wasAirborne) strike(wx, wz, yaw, travel)
      contact[j] = hit
    }
    if (wasAirborne && land > 0 && !portrait) strike(pos.x, pos.z, yaw, Math.max(1, v))
    wasAirborne = jump > 0
  }
  return {
    mesh,
    rig,
    call() {
      voice = 2.68
    },
    update,
    dispose() {
      mixer.stopAllAction()
      mixer.uncacheRoot(pose)
      mesh.skeleton.dispose()
    },
  }
}
