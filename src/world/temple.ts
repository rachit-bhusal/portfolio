import * as T from 'three'
import { Batch, pi, slate, white } from './kit'
import { banner } from './details'
import { vapor } from './stable'

const gilt = '#edb34e',
  brass = '#b2762b',
  wood = '#3e2119',
  copper = '#874324',
  silver = '#dbd4c9'
export function temple(local: T.Group, b: Batch, trim: Batch, near: T.Group, fine: Batch) {
  // Coordinates on each of four hip roof faces, rotated about the sanctuary.
  for (let j = 0; j < 4; j++) {
    const p = (u: number, y: number, r: number) =>
      [
        [u, y, r],
        [r, y, -u],
        [-u, y, -r],
        [-r, y, u],
      ][j]
    for (const [y, w, h, r] of [
      [1.63, 1.6, 2.29, 0.709],
      [2.9, 1.14, 3.24, 0.168],
    ]) {
      b.quad(p(-w, y, w), p(w, y, w), p(r, h, r), p(-r, h, r), '#c38a42')
      b.beam(p(-w, y, w), p(w, y, w), 0.062, gilt)
      b.beam(p(-w, y - 0.077, w - 0.045), p(w, y - 0.077, w - 0.045), 0.096, wood)
      trim.beam(p(-w, y - 0.061, w), p(w, y - 0.061, w), 0.014, copper)
      for (let i = -10; i <= 10; i++) {
        const u = i / 10
        trim.beam(
          p(u * w, y + 0.019, w),
          p(u * r, h + 0.014, r),
          i % 10 ? 0.015 : 0.038,
          i % 2 ? '#f9cf78' : brass,
        )
        if (Math.abs(i) < 10) {
          fine.beam(p(u * w, y - 0.047, w - 0.075), p(u * w, y - 0.195, w - 0.13), 0.041, copper)
          if (i % 2) fine.tube(...xyz(p(u * w, y - 0.212, w - 0.13)), 0.035, 0.058, gilt, 0.014, 6)
        }
      }
      trim.beam(p(w, y, w), p(w * 1.05, y + 0.063, w * 1.05), 0.046, gilt)
      trim.beam(p(w * 1.05, y + 0.063, w * 1.05), p(w * 1.058, y + 0.156, w * 1.058), 0.031, gilt)
      const radius = y < 2 ? 0.934 : 0.664,
        base = y < 2 ? 0.379 : 2.302
      for (let i = -4; i <= 4; i++) {
        if (j === 0 && y < 2 && Math.abs(i) < 2) continue
        trim.beam(
          p((radius * i) / 4, base + 0.074, radius),
          p(((w - 0.23) * i) / 4, y - 0.109, w - 0.21),
          0.061,
          wood,
        )
        fine.beam(
          p((radius * i) / 4, base + 0.17, radius + 0.031),
          p(((w - 0.23) * i) / 4, y - 0.117, w - 0.194),
          0.021,
          brass,
        )
      }
      for (let k = -14; k <= 14; k++)
        fine.beam(
          p((k * radius) / 14, base, radius + 0.005),
          p((k * radius) / 14, y, radius + 0.005),
          0.023,
          copper,
        )
      for (let k = 0; k < 7; k++)
        trim.beam(
          p(-radius, base + (k * (y - base)) / 7, radius + 0.016),
          p(radius, base + (k * (y - base)) / 7, radius + 0.016),
          0.024,
          wood,
        )
    }
  }
  for (let i = 0; i < 3; i++) {
    const w = 2.69 - 0.218 * i
    b.box(0, 0.067 + i * 0.115, 0, w, 0.128, w, i % 2 ? '#924830' : '#cbac89')
    trim.box(0, 0.05 + i * 0.099, 1.556 - i * 0.134, 1.01, 0.106, 0.232, '#c4ae99')
  }
  for (const [y, r, h] of [
    [0.971, 0.934, 1.231],
    [2.58, 0.664, 0.63],
  ]) {
    b.box(0, y, 0, r * 2, h, r * 2, wood)
    for (const s of [-1, 1])
      trim.box(0, y + s * h * 0.405, 0, r * 2 + 0.096, 0.058, r * 2 + 0.096, brass)
  }
  b.box(0, 0.876, 1.007, 0.934, 1.063, 0.171, copper)
  for (const s of [-1, 1]) {
    trim.box(s * 0.193, 0.858, 1.12, 0.361, 0.951, 0.048, silver)
    trim.box(s * 0.437, 0.858, 1.12, 0.055, 1.05, 0.068, gilt)
    for (let i = 0; i < 4; i++) {
      fine.box(s * 0.193, 0.512 + i * 0.218, 1.146, 0.266, 0.184, 0.025, '#928882')
      fine.box(s * 0.193, 0.512 + i * 0.218, 1.165, 0.088, 0.088, 0.03, silver, 0, pi / 4)
    }
    fine.ball(0.091 * s, 0.846, 1.19, 0.037, 0.04, 0.026, gilt)
    const x = 2.64 * s
    b.box(x, 0.48, -0.37, 1.58, 0.96, 1.58, '#ac5537')
    b.box(x, 0.549, 0.45, 1.48, 0.446, 0.066, wood)
    for (let i = -5; i <= 5; i++) trim.box(x + i * 0.127, 0.546, 0.495, 0.032, 0.433, 0.049, copper)
    b.tube(x, 1.131, -0.37, 1.38, 0.45, slate, 0.41, 4, pi / 4)
    trim.tube(x, 1.448, -0.37, 0.082, 0.217, gilt, 0.015)
    b.box(2.78 * s, 0.145, 1.01, 1.88, 0.29, 0.201, '#aa5538')
    trim.box(2.78 * s, 0.309, 1.01, 1.93, 0.055, 0.247, white)
  }
  for (let i = -6; i <= 6; i++)
    for (let k = 0; k < 4; k++)
      trim.box(
        i * 0.397,
        0.009,
        1.36 + k * 0.268,
        0.385,
        0.025,
        0.258,
        (i + k) % 2 ? '#b28167' : '#ca987d',
      )
  b.tube(0, 3.364, 0, 0.3, 0.25, gilt, 0.112, 16)
  for (let i = 0; i < 6; i++)
    trim.tube(0, 3.3 + 0.114 * i, 0, 0.298 - i * 0.044, 0.069, i % 2 ? brass : gilt, 0.258 - i * 0.044)
  b.tube(0, 3.99, 0, 0.071, 0.361, gilt, 0.003)
  for (const s of [-1, 1]) {
    trim.tube(s * 0.37, 3.39, 0, 0.088, 0.37, gilt, 0.019)
    trim.ball(s * 0.37, 3.431, 0, 0.067, 0.069, 0.067, brass)
  }
  for (const s of [-1, 0, 1])
    fine.beam([0.37, 3.52, 0], [0.37 + 0.07 * s, 3.651 - 0.038 * Math.abs(s), 0], 0.018, gilt)
  const bell = new Batch()
  for (const s of [-1, 1]) trim.box(1.15 + s * 0.236, 0.546, 1.85, 0.053, 1.09, 0.053, wood)
  trim.box(1.15, 1.09, 1.85, 0.636, 0.056, 0.078, copper)
  bell.tube(0, -0.175, 0, 0.019, 0.35, wood)
  bell.tube(0, -0.244, 0, 0.139, 0.19, brass, 0.068)
  bell.tube(0, -0.34, 0, 0.151, 0.04, gilt)
  bell.ball(0, -0.384, 0, 0.037, 0.051, 0.037, wood)
  const hanging = bell.mesh()
  hanging.position.set(1.15, 1.09, 1.85)
  local.add(hanging)
  fine.tube(-0.76, 0.128, 1.62, 0.075, 0.208, brass, 0.144)
  const smoke = vapor(near, -0.76, 0.237, 1.62, 0.81)
  const flag = banner(local, b, -1.75, 2.47, 1.94, true, 0.668)
  return (t: number, wind = 1) => {
    flag(t, wind)
    hanging.rotation.z = 0.096 * Math.sin(1.68 * t)
    if (near.visible) smoke(t)
  }
}
function xyz(p: number[]): [number, number, number] {
  return [p[0], p[1], p[2]]
}
