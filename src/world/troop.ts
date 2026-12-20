import * as T from 'three'
import { skin } from './skin.ts'
import { ground, places, type Point } from './places.ts'
import { Batch } from './kit.ts'

// Local skeletons keep the troop independent of the character mixer and physics.
export function troop(scene: T.Group) {
  const animals = new T.Group()
  scene.add(animals)
  animals.position.z = places[1].z + 15
  const monkeys = Array.from({ length: 6 }, (_, i) => {
    const { bone, bones, oval, tube, finish } = skin(),
      fur = ['#866249', '#8b7763', '#6f5242'][i % 3],
      face = '#d18b78',
      palm = '#604438'
    const body = bone('Pelvis', [0, 0.128, -0.036]),
      head = bone('Skull', [0, 0.189, 0.072], body),
      tail = bone('Tail', [0, 0.14, -0.098], body)
    oval(body, fur, [0, 0.151, 0], [0.073, 0.088, 0.131], -0.47, 0, 8)
    oval(body, '#bd9976', [0, 0.137, 0.045], [0.058, 0.079, 0.083], -0.39, 0, 7)
    oval(head, fur, [0, 0.217, 0.095], [0.073, 0.078, 0.069])
    oval(head, face, [0, 0.21, 0.141], [0.051, 0.053, 0.027])
    oval(head, '#db9e84', [0, 0.188, 0.157], [0.039, 0.026, 0.026], 0, 0, 7)
    oval(head, palm, [0, 0.195, 0.181], [0.012, 0.006, 0.004], 0, 0, 5)
    const limbs: number[] = [],
      knees: number[] = [],
      lids: number[] = []
    for (const s of [-1, 1]) {
      oval(head, face, [s * 0.07, 0.21, 0.099], [0.017, 0.024, 0.012], 0, 0, 6)
      const lid = bone('Eyes' + s, [s * 0.021, 0.223, 0.165], head)
      lids.push(lid)
      oval(lid, '#281d19', [s * 0.021, 0.223, 0.165], [0.007, 0.008, 0.005], 0, 0, 6)
      oval(lid, '#fff2be', [s * 0.021, 0.226, 0.169], [0.002, 0.002, 0.002], 0, 0, 4)
      oval(head, palm, [s * 0.022, 0.237, 0.161], [0.023, 0.005, 0.005], 0, s * 0.21, 6)
      for (const f of [-1, 1]) {
        const x = s * 0.053,
          z = f * 0.061,
          arm = bone(f > 0 ? 'Arm' : 'Thigh', [x, 0.15, z], body)
        limbs.push(arm)
        const joint = bone(f > 0 ? 'Elbow' : 'Knee', [x, 0.076, z], arm)
        knees.push(joint)
        tube(
          arm,
          fur,
          [
            [x, 0.162, z, 0.034, 0.039],
            [x, 0.076, z, 0.025, 0.026, joint, 0.5],
            [x, -0.003, z, 0.013, 0.016, joint, 1],
          ],
          7,
        )
        oval(joint, palm, [x, -0.002, z + 0.012], [0.019, 0.014, 0.034], 0, 0, 6)
        if (f > 0 && i % 2 === 0 && s > 0)
          oval(joint, '#f9ad37', [x, -0.01, z + 0.031], [0.022, 0.024, 0.023], 0, 0, 6)
      }
    }
    tube(
      tail,
      fur,
      [
        [0, 0.14, -0.088, 0.016, 0.019],
        [0, 0.137, -0.165, 0.014, 0.015],
        [0.023, 0.072, -0.245, 0.01, 0.012],
        [0.073, 0.06, -0.294, 0.004, 0.006],
      ],
      7,
    )
    const m = finish()
    m.scale.setScalar(i === 1 || i === 4 ? 0.79 : 1.19)
    animals.add(m)
    // Each animal follows a bounded strip of courtyard or one of two stone walls.
    const wall = i === 2 || i === 5,
      side = i === 2 || i === 3 || i === 4 ? 1 : -1
    const starts = [-2.21, -2.43, 2.86, 2.07, 1.68, -7.47]
    const scales = m.scale.x
    let x = starts[i],
      z = wall ? -13 : -12.93,
      yaw = side * 1.44,
      phase = i * 0.173,
      alarm = 0,
      previous = 0
    const smooth = T.MathUtils.smoothstep
    const blink = 3.29 + i * 0.437
    return (t: number, p: Point, neigh: number, speed: number) => {
      const dt = Math.min(0.064, t - previous)
      previous = t
      const pair = i < 2,
        young = i === 1 || i === 4
      const clock = pair ? t * 0.427 - (young ? 0.15 : 0) : t * (0.44 + i * 0.041) + i * 2.7
      const vicinity = Math.hypot(p.x - x, p.z - z)
      const fear = Math.max(
        neigh * 0.49 * (1 - smooth(vicinity, 1, 5)),
        (1 - smooth(vicinity, 0.49, 1.87)) * Math.min(1, 0.31 + Math.abs(speed) * 0.3),
      )
      alarm = T.MathUtils.damp(alarm, fear, fear > alarm ? 7 : 2, dt)
      const lounge = smooth(Math.sin(clock), 0.14, 0.77) * (1 - alarm)
      const walk = 0.5 - 0.5 * Math.cos(clock)
      const climb = wall ? smooth(Math.sin(clock * 0.81 + 0.31), -0.18, 0.19) : 0
      const hold = wall ? climb : lounge
      const goalX =
        starts[i] + (wall ? 0.32 : pair ? -0.645 : 0.84) * walk * (1 - hold) + side * alarm * 0.19
      const goalZ = wall
        ? (i === 2 ? -13.99 : -12.78 - (x + 7.47) * 0.31) + 0.42 * (1 - climb)
        : -12.67 -
          0.21 * Math.cos(clock * 1.41) -
          alarm * 0.48 +
          (i === 1 ? 0.089 : 0) +
          (i === 4 ? 0.36 : 0)
      const ox = x,
        oz = z
      x = T.MathUtils.damp(x, goalX, 4 + alarm * 6, dt)
      z = T.MathUtils.damp(z, goalZ, 5 + alarm * 6, dt)
      const dist = Math.hypot(x - ox, z - oz),
        velocity = dist / Math.max(dt, 0.001)
      const stride = smooth(velocity, 0.012, 0.22)
      const social = pair ? lounge : 0
      const toward = velocity > 0.066 ? Math.atan2(x - ox, z - oz) : pair ? 1.12 : 0.27 * Math.cos(clock)
      const turn = Math.atan2(Math.sin(toward - yaw), Math.cos(toward - yaw))
      yaw += T.MathUtils.clamp(turn * (1 - Math.exp(-6 * dt)), -4.8 * dt, 4.8 * dt)
      phase = (phase + dist / (0.245 * scales)) % 1
      const air = young ? Math.max(0, Math.sin(clock * 2.3)) ** 16 * stride : 0
      const landing = Math.max(0, Math.sin(clock * 2.3 - 0.48)) ** 26 * stride
      m.position.set(x, ground(x, z) + climb * 0.313 + 0.135 * Math.sin(climb * Math.PI) + 0.16 * air, z)
      m.rotation.y = yaw
      const look = 1 - smooth(vicinity, 1.4, 4.6)
      const aim = Math.atan2(p.x - x, p.z - z) - yaw
      const gaze =
        0.43 * Math.sin(clock * 2.8) * (1 - look) +
        look * 0.82 * Math.sin(aim) * smooth(vicinity, 0.12, 0.64)
      const lean = -hold * 0.64 - air * 0.17
      const sink =
        0.038 * hold + 0.014 * landing + 0.008 * stride * (0.5 + 0.5 * Math.cos(phase * 4 * Math.PI))
      bones[body].rotation.x = lean
      bones[body].position.y = 0.128 - sink
      bones[head].rotation.set(
        -lean * 0.82 - 0.18 + hold * 0.21 * Math.sin(t * 3.14 + i) - alarm * 0.31,
        T.MathUtils.damp(bones[head].rotation.y, gaze, 9, dt),
        0.096 * Math.sin(clock * 4),
      )
      for (const k of lids)
        bones[k].scale.y = 1 - 0.92 * Math.max(0, 1 - 13 * Math.abs((t % blink) - 1.39))
      bones[tail].rotation.set(
        0.11 * Math.cos(clock * 3) + hold * 0.87,
        0.46 * Math.sin(clock * 3.5),
        0.09 * Math.cos(clock),
      )
      // Distance-based stance and two-link IK maintain contact through speed and posture changes.
      for (let j = 0; j < 4; j++) {
        const upper = bones[limbs[j]],
          lower = bones[knees[j]],
          front = j % 2 === 1
        const f = (phase + [0, 0.49, 0.55, 0.055][j]) % 1
        const q = Math.max(0, (f - 0.56) / 0.44)
        const step = stride * 0.132 * (q === 0 ? 0.5 - f / 0.56 : -0.5 * Math.cos(Math.PI * q))
        const lift = 0.039 * Math.sin(q * Math.PI) * stride + 0.031 * air
        const sign = front ? 1 : -1
        const dz = 0.019 + step
        const down = 0.132 - sink + Math.sin(-lean) * (sign * 0.061 + 0.036) - lift
        const bend =
          Math.acos(
            T.MathUtils.clamp(
              (down * down + dz * dz - 0.074 ** 2 - 0.079 ** 2) / (0.148 * 0.079),
              -0.998,
              0.999,
            ),
          ) * sign
        const theta =
          Math.atan2(-dz, down) - Math.atan2(0.079 * Math.sin(bend), 0.074 + 0.079 * Math.cos(bend))
        const scratch = (i % 2 ? j === 1 : j === 3) && front ? hold : 0
        const groom = i === 1 && front ? social : 0
        const paw = Math.max(scratch, groom)
        const shoulderAngle = T.MathUtils.lerp(
          theta - lean,
          pair && groom ? -0.99 : -1.15 + 0.14 * Math.sin(t * (7 + i)),
          paw,
        )
        const elbowAngle = T.MathUtils.lerp(
          bend,
          pair && groom ? -0.51 : -1.33 + 0.22 * Math.sin(t * 6.3),
          paw,
        )
        // A startled animal can switch from a resting pose to a full stride within a step.
        // Bound angular speed even when the IK target moves across the whole stance.
        const limit = dt * 11.4
        upper.rotation.x += T.MathUtils.clamp(shoulderAngle - upper.rotation.x, -limit, limit)
        lower.rotation.x += T.MathUtils.clamp(elbowAngle - lower.rotation.x, -limit, limit)
        upper.rotation.z = (j >= 2 ? 1 : -1) * 0.18 * paw
      }
    }
  })
  const flock = new Batch()
  for (let j = 0; j < 7; j++) {
    const x = j * 0.23,
      z = 0.17 * Math.sin(j * 4)
    flock.ball(x, 0.063, z, 0.039, 0.047, 0.079, '#646172')
    flock.ball(x, 0.116, z + 0.052, 0.029, 0.032, 0.03, '#354c52')
    flock.ball(x, 0.117, z + 0.083, 0.011, 0.008, 0.018, '#ecad76')
  }
  const birds = flock.mesh()
  animals.add(birds)
  let last = -1,
    flight = 0
  return (t: number, rider: Point, neigh: number, speed: number, low: boolean) => {
    const p = { x: rider.x, z: rider.z - animals.position.z }
    const d = Math.hypot(p.x, p.z + 13)
    animals.visible = d < (low ? 7 : 10) + neigh + speed * 0.1
    if (!animals.visible || t - last < (d > 5 ? 0.074 : low ? 0.025 : 0.008)) return
    flight = T.MathUtils.damp(flight, d < 2.1 || neigh > 0 ? 1 : 0, 2, Math.min(0.09, t - last))
    last = t
    monkeys.forEach((run) => run(t, p, neigh, speed))
    birds.position.set(
      -3.23 + 0.21 * Math.sin(t * 0.7) - 0.4 * Math.max(0, 2.3 - d),
      0.922 + flight * 1.96 + 0.021 * Math.abs(Math.sin(t * 6)),
      -13.42 - flight * 2.8,
    )
  }
}
