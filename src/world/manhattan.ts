import * as T from 'three'
import { Batch, pi, slate, white, gold, red, randomizer } from './kit'
import { banner, label } from './details'
import type { Climate } from '../climate'
const limestone = '#d4b58d',
  bronze = '#885237',
  pane = '#f7bb69',
  copper = '#488578'
export function manhattan(local: T.Group, b: Batch, trim: Batch, fine: Batch) {
  const rand = randomizer(485)
  b.box(0, 1.105, 0, 3.57, 2.19, 2.11, '#954c35')
  for (const h of [0.103, 0.88, 2.151, 2.248])
    b.box(0, h, 0, 3.67, 0.081, 2.212, h === 2.151 ? bronze : limestone)
  for (let i = -3; i <= 3; i++) {
    const x = 0.492 * i
    for (let j = 0; j < 3; j++) {
      if (j === 0 && i === 0) continue
      const y = [0.485, 1.219, 1.799][j]
      trim.box(x, y, 1.066, 0.352, 0.48, 0.048, (i + 3 * j) % 4 === 0 ? pane : '#30414a')
      trim.box(x, y - 0.233, 1.1, 0.401, 0.043, 0.084, limestone)
      fine.box(x, y + 0.061, 1.109, 0.349, 0.025, 0.017, slate)
      for (const d of [-1, 1]) fine.box(x + 0.06 * d, y, 1.104, 0.018, 0.46, 0.033, slate)
    }
    trim.box(x + (0.224 * i) / Math.max(1, Math.abs(i)), 1.52, 1.079, 0.052, 1.21, 0.064, bronze)
    for (const d of [-1, 1])
      trim.box(1.79 * d, 1.34, i * 0.287, 0.039, 0.692, 0.206, i % 2 ? slate : pane)
  }
  for (const d of [-1, 1]) {
    trim.box(d * 0.386, 0.465, 1.115, 0.096, 0.907, 0.11, limestone)
    trim.box(d * 0.139, 0.402, 1.107, 0.231, 0.674, 0.056, slate)
    fine.box(d * 0.062, 0.419, 1.147, 0.017, 0.214, 0.024, gold)
  }
  label(local, '</>  •  NEW YORK', 0, 0.851, 1.212, 1.026, '#182937')
  trim.tube(0, 1.321, 1.13, 0.233, 0.12, bronze, 0.233, 24, 0, 0, pi / 2)
  trim.tube(0, 1.321, 1.195, 0.198, 0.025, white, 0.198, 24, 0, 0, pi / 2)
  const hands = new Batch()
  hands.box(0.06, 0, 0, 0.123, 0.014, 0.017, slate)
  hands.box(0, 0.084, 0, 0.013, 0.167, 0.018, slate)
  const clock = hands.mesh()
  clock.position.set(0, 1.32, 1.215)
  local.add(clock)
  b.tube(1.135, 2.755, -0.114, 0.342, 0.61, bronze)
  b.tube(1.135, 3.17, -0.114, 0.397, 0.224, slate, 0.01)
  for (const y of [2.52, 2.94]) trim.tube(1.135, y, -0.114, 0.355, 0.038, slate)
  for (const s of [-1, 1])
    for (const d of [-1, 1])
      trim.box(1.135 + s * 0.209, 2.403, -0.114 + d * 0.183, 0.047, 0.314, 0.047, slate)
  const flag = banner(local, b, -2.03, 2.32, 1.47, false, 0.754)
  const skyline = new T.Group(),
    city = new Batch(),
    lit = new Batch()
  skyline.rotation.y = -0.602
  skyline.scale.set(0.91, 0.654, 0.93)
  skyline.position.set(0.78, 0, -1.12)
  local.add(skyline)
  function tower(
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    rows: number,
    n: number,
    y = 0,
  ) {
    city.box(x, y + h / 2, z, w, h, d, color)
    const face = z + d / 2 + 0.008
    for (let i = 0; i < n; i++) {
      const u = x + w * ((i + 0.5) / n - 0.5)
      city.box(u, y + h * 0.51, face, (w * 0.59) / n, h * 0.94, 0.02, '#283745')
      for (let j = 0; j < rows; j++) {
        if (rand() < 0.33) continue
        const v = y + (h * (j + 0.56)) / rows,
          a = (w * 0.43) / n
        city.quad(
          [u - a / 2, v - 0.041, face + 0.012],
          [u + a / 2, v - 0.041, face + 0.012],
          [u + a / 2, v + 0.041, face + 0.012],
          [u - a / 2, v + 0.041, face + 0.012],
          pane,
        )
      }
    }
  }
  // Empire State Building. Fluted shaft, successive limestone setbacks and illuminated mast.
  const z = -5.6
  tower(0, z, 2.11, 1.91, 1.57, limestone, 9, 12)
  tower(0, z, 1.58, 1.36, 1.38, white, 7, 11, 1.91)
  tower(0, z, 1.18, 2.97, 1.02, limestone, 17, 9, 3.27)
  for (const s of [-1, 1]) {
    city.box(0.595 * s, 4.39, z, 0.146, 2.28, 0.73, white)
    city.box(0.46 * s, 4.78, z + 0.528, 0.048, 2.96, 0.057, white)
  }
  for (let i = 0; i < 4; i++)
    city.box(0, 6.29 + 0.156 * i, z, 1.19 - 0.174 * i, 0.168, 1.08 - 0.149 * i, i % 2 ? pane : limestone)
  city.tube(0, 7.125, z, 0.286, 0.54, white, 0.198, 12)
  for (let j = 0; j < 6; j++)
    lit.tube(
      0,
      6.89 + j * 0.095,
      z,
      0.315 - j * 0.017,
      0.051,
      j % 2 ? gold : '#fffbd2',
      0.315 - j * 0.017,
      12,
    )
  city.tube(0, 7.53, z, 0.231, 0.264, slate, 0.093, 12)
  city.tube(0, 8.068, z, 0.057, 0.894, white, 0.014, 10)
  lit.ball(0, 8.53, z, 0.052, 0.052, 0.052, red)
  // Chrysler crown with stacked silver arches.
  tower(2.23, -5.17, 1.39, 1.5, 1.24, '#9b938c', 7, 8)
  tower(2.23, -5.17, 0.99, 3.12, 0.99, '#b7ab92', 18, 7, 1.5)
  for (let i = 0; i < 6; i++) {
    const r = 0.63 - i * 0.089,
      y = 4.74 + i * 0.212
    city.tube(2.23, y, -5.17, r, 0.295, '#abbfc5', r * 0.56, 8)
    lit.tube(2.23, y - 0.12, -5.17, r, 0.026, '#d6f9ff', r, 8)
  }
  city.tube(2.23, 6.284, -5.17, 0.091, 0.96, white, 0.003)
  // One World Trade Center, a faceted glass taper.
  const ox = -2.7
  for (let i = 0; i < 4; i++) {
    const pt = (j: number, top: boolean) => [
      ox + Math.sin((j * pi) / 2 + (top ? 0 : pi / 4)) * (top ? 0.62 : 1.08),
      top ? 5.43 : 0,
      -5.45 + Math.cos((j * pi) / 2 + (top ? 0 : pi / 4)) * (top ? 0.62 : 1.08),
    ]
    city.tri(pt(i, false), pt(i + 1, false), pt(i + 1, true), '#376480')
    city.tri(pt(i, false), pt(i, true), pt(i + 1, true), '#719caf')
    city.beam(pt(i, false), pt(i, true), 0.042, white)
    city.beam(pt(i, true), pt(i + 1, true), 0.046, white)
  }
  city.tube(ox, 6.065, -5.45, 0.044, 1.3, white, 0.005)
  // Flatiron wedge and historic brownstones.
  for (let j = 0; j < 18; j++) {
    const y = j * 0.173
    city.beam([3.4, y, -3.97], [4.93, y, -5.4], 0.168, j % 3 ? '#bc8c64' : white)
    city.beam([3.4, y, -3.97], [3.24, y, -5.6], 0.147, limestone)
    for (let k = 0; k < 5; k++)
      city.box(3.47 + k * 0.285, y, -3.87 - k * 0.274, 0.098, 0.095, 0.041, pane, -0.77)
  }
  for (let i = 0; i < 9; i++) {
    const x = i * 1.04 - 4.2,
      h = 1.65 + rand() * 1.29
    tower(x, -3.77, 0.944, h, 0.81, i % 2 ? '#843d30' : '#aa684b', 9, 4)
    city.box(x, h, -3.77, 1, 0.082, 0.92, bronze)
    if (i % 2) {
      city.tube(x, h + 0.34, -3.77, 0.224, 0.49, bronze, 0.224, 10)
      city.tube(x, h + 0.668, -3.77, 0.255, 0.191, slate, 0, 10)
      for (let j = 0; j < 4; j++) {
        city.box(x, 0.34 + j * 0.31, -3.27, 0.51, 0.031, 0.18, slate)
        city.beam([x - 0.24, 0.34 + j * 0.31, -3.19], [x + 0.24, 0.65 + j * 0.31, -3.19], 0.029, slate)
      }
    }
  }
  for (let i = 0; i < 17; i++) {
    const x = i * 0.84 - 6.72
    tower(x, -8.5, 0.75, 1.4 + rand() * 3.2, 0.68, '#455666', 13, 4)
  }
  const night = lit.mesh(new T.MeshBasicMaterial({ vertexColors: true }))
  skyline.add(city.mesh(), night)

  // A miniature of Liberty Island and the suspension cables above the river.
  const harbor = new Batch()
  const sx = -3.23,
    sz = -1.21
  harbor.tube(sx, 0.25, sz, 0.52, 0.5, '#82776d', 0.432, 8)
  harbor.tube(sx, 0.68, sz, 0.36, 0.5, limestone, 0.276, 6)
  harbor.tube(sx, 1.394, sz, 0.3, 0.943, copper, 0.15, 11)
  harbor.ball(sx, 1.79, sz, 0.197, 0.139, 0.132, copper)
  for (let j = -2; j <= 2; j++)
    harbor.beam([sx + j * 0.118, 0.98, sz + 0.161], [sx + 0.049 * j, 1.74, sz + 0.108], 0.036, '#579b88')
  harbor.beam([sx + 0.128, 1.81, sz], [sx + 0.202, 1.59, sz + 0.149], 0.085, copper)
  harbor.ball(sx, 2.023, sz, 0.134, 0.187, 0.136, copper)
  harbor.tube(sx, 2.083, sz, 0.211, 0.054, copper, 0.191, 12)
  for (let i = -3; i <= 3; i++)
    harbor.beam([sx, 2.09, sz], [sx + 0.099 * i, 2.39 - 0.05 * Math.abs(i), sz], 0.031, copper)
  harbor.beam([sx - 0.14, 1.79, sz], [sx - 0.338, 2.45, sz], 0.119, copper)
  harbor.tube(sx - 0.338, 2.518, sz, 0.066, 0.167, bronze, 0.109, 9)
  harbor.tube(sx - 0.338, 2.712, sz, 0.088, 0.232, pane, 0.009)
  harbor.box(sx + 0.191, 1.72, sz + 0.113, 0.183, 0.302, 0.078, '#275e53', 0, 0.31)
  for (const x of [-6.4, -4.48]) {
    for (const side of [-1, 0, 1])
      harbor.box(x + side * 0.161, 0.83, -2.21, 0.078, 1.68, 0.25, limestone)
    harbor.box(x, 1.524, -2.21, 0.439, 0.175, 0.259, white)
  }
  harbor.box(-5.45, 0.72, -2.21, 4.65, 0.11, 0.44, bronze)
  for (let j = -12; j < 12; j++) {
    const cable = (k: number) => [-5.44 + 0.16 * k, 0.901 + 0.73 * ((Math.abs(k) - 6) / 6) ** 2, -1.986]
    harbor.beam(cable(j), cable(j + 1), 0.027, white)
    harbor.beam(cable(j), [cable(j)[0], 0.72, -1.986], 0.012, bronze)
  }
  // Flush station apron. Lamps and planters hug the facade clear of the riding lane.
  for (let i = -7; i <= 7; i++)
    for (let j = 0; j < 4; j++)
      harbor.box(
        0.312 * i,
        0.006,
        0.85 + j * 0.274,
        0.308,
        0.018,
        0.27,
        (i + j) % 2 ? '#867973' : '#95887d',
      )
  for (const side of [-1, 1]) {
    const x = side * 1.86
    harbor.box(x, 0.113, 0.66, 0.22, 0.226, 1.04, bronze)
    for (let j = 0; j < 5; j++) harbor.ball(x, 0.255, 0.28 + j * 0.2, 0.156, 0.171, 0.156, '#354a33')
    for (let j = 0; j < 5; j++) {
      const z = j * 0.386 - 0.811
      harbor.box(side * 1.789, 0.429, z, 0.032, 0.383, 0.214, '#30414a')
      harbor.box(side * 1.816, 0.429, z, 0.021, 0.431, 0.025, bronze)
      harbor.box(side * 1.814, 0.642, z, 0.062, 0.045, 0.282, white)
    }
    harbor.box(side * 1.796, 0.18, 0, 0.079, 0.067, 2.13, white)
    for (const x of [side * 2.16, side * 2.7]) {
      harbor.tube(x, 0.45, -0.521, 0.032, 0.89, slate, 0.023, 7)
      harbor.tube(x, 0.081, -0.521, 0.073, 0.16, bronze, 0.047, 7)
      harbor.tube(x, 0.98, -0.521, 0.075, 0.191, pane, 0.104, 6)
      harbor.tube(x, 1.122, -0.521, 0.129, 0.104, slate, 0.025, 6)
      harbor.ball(x, 1.181, -0.521, 0.029, 0.041, 0.029, gold)
    }
  }
  for (const x of [-1.71, -1.16, 1.16, 1.71]) {
    b.tube(x, 0.263, 1.112, 0.023, 0.531, slate)
    b.ball(x, 0.568, 1.112, 0.052, 0.089, 0.052, pane)
  }
  for (const edge of [-1, 1]) {
    const x = -4.7 + edge * 0.91
    for (let i = 0; i < 9; i++) {
      harbor.box(x, 0.14, -0.6 - i * 0.45, 0.034, 0.33, 0.034, slate)
    }
    harbor.box(x, 0.3, -2.4, 0.041, 0.048, 3.68, slate)
  }
  local.add(harbor.mesh())
  const taxi = new Batch(),
    ferry = new Batch()
  taxi.box(0, 0.125, 0, 0.44, 0.155, 0.19, gold)
  taxi.box(0, 0.232, 0, 0.278, 0.086, 0.18, gold)
  for (const j of [-1, 1]) taxi.ball(j * 0.146, 0.057, 0, 0.052, 0.054, 0.103, slate)
  ferry.box(0, 0, 0, 0.36, 0.086, 0.769, slate)
  ferry.box(0, 0.1, 0, 0.31, 0.121, 0.49, white)
  ferry.box(0, 0.212, 0, 0.254, 0.073, 0.326, pane)
  const cab = taxi.mesh(),
    boat = ferry.mesh()
  skyline.add(cab)
  local.add(boat)
  const garland = new Batch()
  for (let j = 0; j < 30; j++)
    garland.ball(
      j * 0.12 - 1.74,
      0.748 - 0.051 * Math.sin(j * 0.424) ** 2,
      1.14,
      0.016,
      0.016,
      0.016,
      [gold, red, white][j % 3],
    )
  const festive = garland.mesh(new T.MeshBasicMaterial({ vertexColors: true }))
  local.add(festive)
  const steam = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.085),
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0.21, color: '#dae2ec' }),
    6,
  )
  steam.frustumCulled = false
  local.add(steam)
  const dummy = new T.Object3D()
  return (t: number, s: Climate, low: boolean) => {
    clock.rotation.z = -t * 0.045
    flag(t, 0.67 + s.storm * 0.33)
    festive.visible = s.festive > 0.45
    night.visible = s.night + s.sunset > 0.32
    cab.position.set(((t * 1.22) % 9) - 4.5, 0, -2.64)
    boat.position.set(-4.7 + 0.12 * Math.sin(t), -0.092, -1.64 + 1.09 * Math.sin(t * 0.43))
    steam.visible = !low
    if (!low)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6 + t * 0.42) % 1
        dummy.position.set(-1.31 + 0.14 * a, 2.281 + a * 0.59, 0.312)
        dummy.scale.setScalar(Math.sin(a * pi))
        dummy.updateMatrix()
        steam.setMatrixAt(i, dummy.matrix)
      }
    steam.instanceMatrix.needsUpdate = true
  }
}
