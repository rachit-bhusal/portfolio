import { Batch, red, white, timber, glass, pi } from './kit'
export function house(b: Batch, x: number, z: number, s: number, color: string) {
  b.box(x, 0.55 * s, z, 1.53 * s, 1.12 * s, 1.26 * s, white)
  for (const k of [-1, 1]) {
    b.box(x + 0.44 * s * k, 1.27 * s, z, 1.08 * s, 0.145 * s, 1.68 * s, color, 0, -k * 0.49)
    b.box(x + k * 0.49 * s, 0.6 * s, z + 0.643 * s, 0.31 * s, 0.43 * s, 0.04, glass)
    b.box(x + k * 0.49 * s, 0.61 * s, z + 0.668 * s, 0.04, 0.44 * s, 0.04, timber)
    b.box(x + k * 0.77 * s, 0.57 * s, z, 0.05, 0.51 * s, 0.69 * s, glass)
    b.box(x, 0.93 * s, z + k * 0.65 * s, 1.6 * s, 0.12 * s, 0.08, red)
  }
  b.box(x, 0.37 * s, z + 0.65 * s, 0.39 * s, 0.75 * s, 0.05, timber)
  b.box(x + 0.39 * s, 1.46 * s, z - 0.21 * s, 0.27 * s, 0.62 * s, 0.3 * s, timber)
}
export function balloon() {
  const b = new Batch()
  for (let k = 0; k < 16; k++) {
    const p = (i: number, r: number, y: number) => [
      Math.sin((i * pi) / 8) * r,
      y,
      Math.cos((i * pi) / 8) * r,
    ]
    const layers = [
      [0.23, 0],
      [0.73, 0.74],
      [0.84, 1.19],
      [0.68, 1.58],
      [0.43, 1.82],
      [0, 1.9],
    ]
    for (let j = 1; j < layers.length; j++) {
      const a = layers[j - 1],
        d = layers[j]
      b.quad(
        p(k, a[0], a[1]),
        p(k + 1, a[0], a[1]),
        p(k + 1, d[0], d[1]),
        p(k, d[0], d[1]),
        k % 2 ? '#ff612c' : '#ffecbc',
      )
    }
    if (k % 4 === 0) b.beam(p(k, 0.22, 0), p(k, 0.17, -0.36), 0.027, timber)
  }
  b.tube(0, -0.45, 0, 0.16, 0.25, '#ad592b', 0.215, 8)
  b.tube(0, 0, 0, 0.24, 0.14, red)
  return b.mesh()
}
