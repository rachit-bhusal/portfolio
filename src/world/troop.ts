import * as T from 'three'
import { skin } from './skin'
import { ground, type Point } from './places'
import { Batch } from './kit'

// Local skeletons keep the troop independent of the character mixer and physics.
export function troop(scene: T.Group) {
  const animals = new T.Group()
  scene.add(animals)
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
    const limbs: number[] = []
    for (const s of [-1, 1]) {
      oval(head, face, [s * 0.07, 0.21, 0.099], [0.017, 0.024, 0.012], 0, 0, 6)
      oval(head, '#281d19', [s * 0.021, 0.223, 0.165], [0.007, 0.008, 0.005], 0, 0, 6)
      oval(head, '#fff2be', [s * 0.021, 0.226, 0.169], [0.002, 0.002, 0.002], 0, 0, 4)
      oval(head, palm, [s * 0.022, 0.237, 0.161], [0.023, 0.005, 0.005], 0, s * 0.21, 6)
      for (const f of [-1, 1]) {
        const x = s * 0.053,
          z = f * 0.061,
          arm = bone(f > 0 ? 'Arm' : 'Thigh', [x, 0.15, z], body)
        limbs.push(arm)
        tube(
          arm,
          fur,
          [
            [x, 0.162, z, 0.034, 0.039],
            [x, 0.09, z - f * 0.018, 0.024, 0.024],
            [x, 0.023, z + 0.025, 0.013, 0.016],
          ],
          7,
        )
        oval(arm, palm, [x, 0.018, z + 0.04], [0.019, 0.014, 0.034], 0, 0, 6)
        if (f > 0 && i % 2 === 0 && s > 0)
          oval(arm, '#f9ad37', [x, 0.009, z + 0.062], [0.022, 0.024, 0.023], 0, 0, 6)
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
    const wall = i === 2 || i === 5
    return (t: number, p: Point) => {
      const a = t * (0.7 + i * 0.053) + i * 3.62,
        h = Math.sin(a * 0.52),
        stride = Math.sin(a * 10),
        rest = Math.max(0, Math.min(1, h * 4)),
        s = i % 2 ? 1 : -1
      const x = wall
        ? (i === 2 ? 2.84 : -7.5) + 0.59 * Math.cos(a)
        : s * (1.6 + i * 0.46 + 0.69 * Math.sin(a) * (1 - rest))
      let z = wall
        ? i === 2
          ? -13.615 + 0.073 * Math.cos(a)
          : -12.75 - 0.19 * Math.cos(a)
        : -12.79 + 0.41 * Math.sin(a * 0.82)
      const climb = wall ? Math.min(1, Math.max(0, 0.5 + Math.sin(a * 0.73) * 3)) : 0
      if (wall) z += 0.41 * (1 - climb)
      const close = Math.max(0, 1 - Math.hypot(x - p.x, z - p.z) / 1.68)
      if (!wall) z -= close * 0.66
      const hop = Math.max(0, Math.sin(a * 1.63)) ** 9 * (1 - rest)
      m.position.set(x, ground(x, z) + climb * 0.314 + Math.sin(climb * Math.PI) * 0.12 + hop * 0.163, z)
      m.rotation.y = wall ? 0.37 * Math.cos(a) : s * Math.cos(a) * 1.37 * (1 - rest) + close * 1.44
      bones[body].rotation.x = -rest * 0.54 - 0.18 * hop
      bones[head].rotation.set(
        rest * (0.66 + 0.27 * Math.cos(a * 5)) - 0.14,
        0.51 * Math.sin(a * 1.67) - close * 0.83,
        0.077 * stride,
      )
      bones[tail].rotation.set(0.18 * Math.cos(a * 2) + rest * 0.62, 0.56 * Math.sin(a * 2.3), 0)
      limbs.forEach((l, j) => {
        bones[l].rotation.x =
          (j === 1 || j === 2 ? 1 : -1) * 0.54 * stride * (1 - rest) -
          rest * (j === 3 ? 1.86 + Math.sin(a * 9) * 0.28 : j === 1 ? 0.26 : 0.55)
      })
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
  let last = -1
  return (t: number, p: Point) => {
    const d = Math.hypot(p.x, p.z + 13)
    animals.visible = d < 10
    if (!animals.visible || t - last < (d > 5 ? 0.074 : 0.025)) return
    last = t
    monkeys.forEach((run) => run(t, p))
    birds.position.set(
      -3.23 + 0.21 * Math.sin(t * 0.7) - 0.4 * Math.max(0, 2.3 - d),
      0.922 + 0.021 * Math.abs(Math.sin(t * 6)),
      -13.42,
    )
  }
}
