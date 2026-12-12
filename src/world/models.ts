import * as T from 'three'
import { Batch, slate, red, gold, white, timber, glass, cyan, pi } from './kit'
export function temple(b: Batch, x: number, z: number) {
  for (let i = 0; i < 3; i++)
    b.box(
      x,
      0.085 + i * 0.16,
      z,
      2.45 - i * 0.23,
      0.17,
      2.45 - i * 0.23,
      i === 1 ? '#aea390' : '#f8dfbd',
    )
  for (let i = 0; i < 3; i++) {
    const y = 0.48 + i * 0.94,
      s = 1 - i * 0.215
    b.box(x, y + 0.33, z, s * 1.8, 0.67, s * 1.8, '#a6301a')
    for (let j = -1; j <= 1; j += 2)
      for (let k = -1; k <= 1; k += 2) {
        b.box(x + j * s * 0.94, y + 0.36, z + k * s * 0.94, 0.105, 0.78, 0.105, timber)
        b.box(x + j * 0.41 * s, y + 0.35, z + k * 0.91 * s, 0.49 * s, 0.49, 0.04, '#452734')
        b.box(x + j * 0.91 * s, y + 0.35, z + k * 0.41 * s, 0.04, 0.49, 0.49, '#452734')
      }
    for (let k = -3; k <= 3; k++) {
      b.box(x + k * 0.21 * s, y + 0.34, z + 0.94 * s, 0.035, 0.56, 0.045, '#ff9443')
    }
    b.box(x, y + 0.64, z, 2.18 * s, 0.13, s * 2.18, gold)
    for (let k = 0; k < 4; k++) {
      const edge = (j: number, r: number, h: number) => [
        x + Math.cos(((j + 0.5) * pi) / 2) * r * s,
        y + h,
        z + Math.sin(((j + 0.5) * pi) / 2) * r * s,
      ]
      for (let j = 0; j < 8; j++) {
        const a = edge(k, 2, 0.85),
          d = edge(k + 1, 2, 0.85),
          mid = [(a[0] + d[0]) / 2, y + 0.67, (a[2] + d[2]) / 2]
        const p = (f: number) =>
          a.map((v, i) => (1 - f) ** 2 * v + 2 * f * (1 - f) * mid[i] + f * f * d[i])
        const inner = (f: number) =>
          edge(k, 0.62, 1.22).map((v, i) => v * (1 - f) + edge(k + 1, 0.62, 1.22)[i] * f)
        b.quad(p(j / 8), p((j + 1) / 8), inner((j + 1) / 8), inner(j / 8), j % 2 ? '#283345' : '#394859')
        b.beam(p(j / 8), p((j + 1) / 8), 0.07, red)
      }
      b.beam(edge(k, 2, 0.85), edge(k, 0.62, 1.22), 0.054, gold)
      b.ball(...(edge(k, 2, 0.86) as [number, number, number]), 0.07, 0.09, 0.07, gold)
    }
  }
  b.tube(x, 3.82, z, 0.25, 0.72, gold, 0)
  b.ball(x, 3.93, z, 0.125, 0.125, 0.125, gold)
}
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
export function campus(b: Batch, x: number, z: number) {
  b.box(x, 0.7, z, 3.65, 1.42, 1.55, '#c46143')
  b.box(x, 1.45, z, 3.86, 0.19, 1.8, white)
  b.box(x, 0.14, z + 0.92, 2.19, 0.28, 0.65, white)
  for (let k = -4; k <= 4; k++) {
    for (const h of [0.46, 1.07]) b.box(x + k * 0.39, h, z + 0.79, 0.245, 0.42, 0.05, slate)
    if (Math.abs(k) <= 2) b.tube(x + k * 0.41, 0.89, z + 1.1, 0.08, 1.31, white)
  }
  b.box(x, 1.53, z + 0.85, 2.23, 0.16, 0.88, white)
  b.tri([x - 1.16, 1.6, z + 1.3], [x + 1.16, 1.6, z + 1.3], [x, 2.06, z + 1.3], white)
  b.tube(x, 1.96, z, 0.56, 1, white, 0.56, 4, pi / 4)
  b.tube(x, 2.57, z, 0.73, 0.71, slate, 0.03, 4, pi / 4)
  b.tube(x, 2.17, z + 0.414, 0.22, 0.04, slate, 0.22, 16, 0, 0, pi / 2)
  b.tube(x, 2.17, z + 0.44, 0.168, 0.03, white, 0.168, 16, 0, 0, pi / 2)
  b.box(x, 2.21, z + 0.47, 0.03, 0.12, 0.03, slate)
  b.box(x + 0.05, 2.17, z + 0.47, 0.12, 0.03, 0.03, slate)
}
export function lab(b: Batch, x: number, z: number) {
  for (const [y, r, h, c] of [
    [0.12, 1.49, 0.24, white],
    [0.29, 1.4, 0.12, slate],
    [0.77, 1.31, 0.9, '#147da2'],
    [1.23, 1.46, 0.16, white],
    [1.37, 1.31, 0.09, cyan],
    [1.49, 1.28, 0.16, slate],
  ] as const)
    b.tube(x, y, z, r, h, c, r, 24)
  for (let i = 0; i < 12; i++)
    b.box(
      x + 1.34 * Math.sin((i * pi) / 6),
      0.8,
      z + 1.34 * Math.cos((i * pi) / 6),
      0.095,
      1,
      0.09,
      white,
      (i * pi) / 6,
    )
  b.ball(x, 1.53, z, 1.14, 1.07, 1.14, '#8cd4ed')
  b.box(x, 2.32, z, 0.57, 0.22, 1.42, slate, 0, 0, -0.3)
  b.tube(x, 2.58, z + 0.64, 0.25, 1.24, white, 0.32, 16, 0, 0, 1.05)
  b.tube(x, 2.91, z + 1.2, 0.35, 0.19, slate, 0.35, 16, 0, 0, 1.05)
  b.tube(x, 2.968, z + 1.3, 0.26, 0.03, cyan, 0.26, 16, 0, 0, 1.05)
}
export function rover() {
  const b = new Batch(),
    rubber = '#172432',
    orange = '#ff630f'
  b.box(0, 0.28, 0, 0.83, 0.28, 1.43, rubber)
  b.box(0, 0.48, 0, 0.93, 0.32, 1.49, orange)
  b.box(0, 0.71, -0.09, 0.84, 0.42, 0.9, '#184263')
  b.box(0, 0.95, -0.09, 0.94, 0.12, 0.99, white)
  for (const k of [-1, 1]) {
    for (const z of [-0.47, 0.31]) b.box(k * 0.412, 0.73, z, 0.063, 0.44, 0.07, orange)
    b.box(k * 0.304, 0.5, 0.76, 0.193, 0.145, 0.054, '#ffffc1')
    b.box(k * 0.304, 0.5, -0.76, 0.2, 0.145, 0.054, red)
    b.box(0, 0.275, k * 0.766, 1.01, 0.1, 0.09, slate)
  }
  b.box(0, 0.49, 0.759, 0.3, 0.095, 0.05, rubber)
  b.beam([-0.32, 0.89, -0.4], [-0.39, 1.44, -0.55], 0.029, slate)
  b.ball(-0.39, 1.44, -0.55, 0.07, 0.07, 0.07, gold)
  const body = b.mesh(),
    group = new T.Group(),
    wheels = []
  group.add(body)
  for (const k of [-1, 1])
    for (const z of [-0.46, 0.46]) {
      const w = new Batch()
      w.tube(0, 0, 0, 0.274, 0.23, rubber, 0.274, 14, 0, pi / 2)
      w.tube(k * 0.121, 0, 0, 0.157, 0.03, white, 0.157, 10, 0, pi / 2)
      w.box(k * 0.15, 0, 0, 0.026, 0.08, 0.2, slate)
      const wheel = w.mesh()
      wheel.position.set(k * 0.48, 0.28, z)
      wheels.push(wheel)
      group.add(wheel)
    }
  return { group, body, wheels }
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
