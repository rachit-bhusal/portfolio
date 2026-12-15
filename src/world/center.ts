import * as T from 'three'
import { Batch, slate, white, pi, gold } from './kit'
import { label } from './details'

export function center(local: T.Group, b: Batch, trim: Batch, near: T.Group, fine: Batch) {
  const wood = '#ae663d',
    cream = '#d2bd9c'
  b.box(0, 0.859, -0.12, 4.23, 1.721, 1.86, '#235364')
  b.box(0, 0.103, 0, 4.39, 0.213, 2.41, cream)
  b.box(0, 1.743, 0, 4.57, 0.13, 2.52, cream)
  b.box(-0.47, 2, 0, 2.81, 0.49, 1.86, '#377481')
  b.box(-0.47, 2.28, 0, 3.04, 0.089, 2.08, slate)
  for (let i = -5; i <= 5; i++) trim.box(-0.47 + i * 0.248, 1.98, 0.95, 0.032, 0.46, 0.04, cream)
  for (const x of [-2.06, -0.496, 0.496, 2.06]) b.box(x, 0.928, 1.101, 0.105, 1.649, 0.216, wood)
  for (const x of [-0.25, 0.25]) {
    trim.box(x, 0.738, 1, 0.443, 1.07, 0.081, '#397280')
    trim.box(0.23 * x, 0.73, 1.05, 0.024, 0.226, 0.03, white)
  }
  b.box(0, 1.483, 1.163, 2.84, 0.357, 0.17, slate)
  label(local, 'RESEARCH  &  INNOVATION  CENTER', 0, 1.48, 1.254, 2.72).scale.y = 0.56
  for (let i = -10; i <= 10; i++) trim.box(i * 0.212, 1.662, 0.022, 0.081, 0.048, 2.46, wood)
  for (const s of [-1, 1]) {
    trim.box(1.27 * s, 0.432, 0.934, 1.4, 0.074, 0.44, cream)
    trim.box(1.27 * s, 1.243, 1, 1.42, 0.036, 0.122, '#f7bb69')
    for (let i = -4; i <= 4; i++) trim.box(2.126 * s, 0.97, i * 0.196, 0.061, 1.47, 0.072, wood)
    for (const x of [0.92, 1.64]) {
      trim.box(x * s, 0.871, 0.865, 0.68, 0.561, 0.079, x === 1.64 ? '#257385' : '#112b40')
      fine.box(x * s, 0.566, 0.975, 0.059, 0.191, 0.098, slate)
      fine.box(x * s, 0.601, 1.035, 0.33, 0.191, 0.051, slate)
      fine.box(x * s, 0.601, 1.064, 0.292, 0.146, 0.012, '#f7bb69')
    }
  }
  // Broad glass bays catch reflections across the recessed work benches.
  const glass = new T.Mesh(
    new T.PlaneGeometry(4.019, 1.038),
    new T.MeshStandardMaterial({
      color: '#89cdd8',
      roughness: 0.21,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    }),
  )
  glass.position.set(0, 0.762, 1.104)
  near.add(glass)
  for (const s of [-1, 1]) {
    trim.box(s * 1.274, 0.772, 1.106, 0.019, 1.02, 0.034, cream)
    fine.box(s * 1.274, 0.336, 1.101, 1.489, 0.09, 0.04, wood)
  }
  const exhibits = new Batch()
  for (let i = 0; i < 4; i++) {
    const x = -1.85 + 0.132 * i,
      y = 0.774 + 0.143 * (i % 2)
    exhibits.ball(x, y, 0.98, 0.067, 0.037, 0.029, i % 2 ? gold : white)
    exhibits.tri([x - 0.045, y, 0.98], [x - 0.096, y + 0.043, 0.98], [x - 0.096, y - 0.043, 0.98], gold)
    exhibits.ball(x + 0.036, y, 0.999, 0.011, 0.012, 0.01, slate)
    const u = -1.12 + 0.117 * i
    exhibits.add(new T.TorusGeometry(0.062, 0.013, 4, 8, pi), u, y, 0.975, 1, 0.69, 1, '#ffb683')
    exhibits.add(new T.TorusGeometry(0.09, 0.004, 3, 12), u, y, 0.98, 1, 0.62, 1, '#74ead2')
  }
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 5; j++)
      fine.box(
        0.684 + i * 0.091,
        0.726 + j * 0.084,
        0.941,
        0.082,
        0.072,
        0.018,
        Math.hypot(3 - i, 2 - j) < 1.62 ? '#ea7747' : '#3e8199',
      )
  const school = exhibits.mesh()
  const scan = new Batch()
  scan.box(0, 0.89, 1, 0.018, 0.466, 0.018, white)
  const line = scan.mesh()
  const pulse = new Batch()
  for (let i = 0; i < 36; i++)
    pulse.box(
      1.37 + i * 0.015,
      0.886,
      1,
      0.01,
      0.03 + 0.259 * Math.sin(i * 0.211) ** 8,
      0.011,
      '#8bf4cf',
    )
  const trace = pulse.mesh()
  near.add(school, trace, line)
  return (t: number) => {
    if (!near.visible) return
    school.position.set(0.048 * Math.sin(t), 0.044 * Math.sin(3 * t), 0)
    line.position.x = 0.92 + 0.27 * Math.sin(t * 1.72)
    trace.position.x = 0.034 * Math.sin(t * 3.1)
    trace.scale.y = 0.98 + 0.056 * Math.sin(t * 5)
  }
}
