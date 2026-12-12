import * as T from 'three'
import { Batch, slate, red, gold, white, timber, glass, cyan, pi, randomizer } from './kit'
import { balloon, temple, campus, house, lab } from './models'
import { bridgeHeight, river, road, places, distance } from './places'

export function island(scene: T.Scene) {
  const b = new Batch(),
    water = new Batch(),
    flags = new Batch(),
    lit = new Batch(),
    trees = new Batch(),
    rand = randomizer(8128)
  const dots: number[][] = [],
    obstacles: number[][] = []
  const shade = (x: number, z: number, r: number, d = r) => dots.push([x, z, r, d])
  const pine = (x: number, z: number, h: number) => {
    const c = ['#255f50', '#288567', '#35885b', '#237567', '#408c58'][Math.floor(rand() * 5)]
    trees.tube(x, h * 0.22, z, 0.056 * h, h * 0.42, timber, 0.042 * h, 6)
    for (let j = 0; j < 3; j++)
      trees.tube(
        x,
        h * (0.42 + j * 0.185),
        z,
        h * (0.28 - j * 0.045),
        h * 0.49,
        j === 2 ? '#54a567' : c,
        0.01,
        8,
      )
    shade(x, z, h * 0.52)
    obstacles.push([x, z, h * 0.15])
  }
  const cliff = Array.from({ length: 52 }, (_, i) => {
    const a = (i * pi) / 26,
      r = 1 + 0.032 * Math.cos(5 * a) + 0.034 * rand()
    return [10 * r * Math.sin(a), 7.36 * r * Math.cos(a)]
  })
  cliff.forEach(([x, z], i) => {
    const [u, v] = cliff[(i + 1) % cliff.length]
    const p = (a: number, h: number) => [x * a, h, z * a],
      q = (a: number, h: number) => [u * a, h, v * a]
    b.tri([0, 0, 0], p(1, 0), q(1, 0), '#a0c958')
    b.quad(p(1, 0), p(1.012, -0.18), q(1.012, -0.18), q(1, 0), '#86b84d')
    b.quad(p(1.012, -0.18), p(1, -0.4), q(1, -0.4), q(1.012, -0.18), '#649740')
    b.quad(p(1, -0.4), p(0.96, -1.48), q(0.96, -1.48), q(1, -0.4), i % 3 ? '#c87647' : '#db8956')
    b.quad(p(0.96, -1.48), p(0.82, -2.44), q(0.82, -2.44), q(0.96, -1.48), '#a35943')
    b.tri(p(0.82, -2.44), [0, -2.72, 0], q(0.82, -2.44), '#744038')
    if (z > 0 || Math.abs(x) > 8) {
      b.ball(
        x * 0.882,
        -1.47,
        z * 0.88,
        0.95 + rand() * 0.44,
        0.67 + rand() * 0.67,
        1.01,
        ['#b96842', '#a55940', '#80443c', '#d6844e'][i % 4],
      )
      if (rand() < 0.38) b.ball(x * 0.97, -0.45, z * 0.96, 0.51, 0.54, 0.48, '#70a03c')
    }
  })
  function peak(x: number, z: number, r: number, h: number) {
    const ridges = Array.from({ length: 15 }, (_, i) => {
      const a = (i * pi * 2) / 15,
        s = 0.73 + rand() * 0.43,
        c = 0.39 + rand() * 0.31
      return [0, 0.34, c, 0.84, 1].map((l, k) => [
        x + Math.cos(a) * r * s * (1 - l) * (k === 2 ? 0.82 : 1) + 0.39 * l,
        l * h - 0.08,
        z + Math.sin(a) * r * s * 0.46 * (1 - l),
      ])
    })
    ridges.forEach((row, i) => {
      const next = ridges[(i + 1) % 15]
      for (let j = 0; j < 4; j++) {
        const snow = j > 1
        b.tri(row[j], row[j + 1], next[j], snow ? '#f8faff' : j === 0 ? '#637a76' : '#94a3af')
        b.tri(
          row[j + 1],
          next[j + 1],
          next[j],
          snow || (j === 1 && i % 3 === 1) ? '#e6f2fc' : j === 0 ? '#748786' : '#718399',
        )
      }
    })
  }
  peak(-6.22, -4.94, 2.96, 4.2)
  peak(-1, -6.19, 2.95, 4.65)
  peak(-3.88, -5.86, 3.7, 6.63)
  peak(-2.35, -5.17, 2.04, 3.62)
  for (let i = 0; i < 120; i++) {
    const t = (i * pi) / 60
    const point = (k: number, s: number) => {
      const { x, z } = road(k)
      return [x + s * Math.sin(k), 0.048 + bridgeHeight(x, z), z + s * Math.cos(k)]
    }
    for (const [a, d, c] of [
      [-0.87, -0.75, '#e3b875'],
      [-0.75, 0.75, '#ffdc9e'],
      [0.75, 0.87, '#e3b875'],
    ] as const)
      b.quad(point(t, a), point(t, d), point(t + pi / 60, d), point(t + pi / 60, a), c)
  }
  for (let i = 0; i < 24; i++) {
    const z = -2.3 + i * 0.395
    for (const [s, c, y] of [
      [1.08, '#f2d28f', 0.012],
      [0.94, '#32bbce', 0.021],
      [0.67, '#1caec7', 0.026],
    ] as const)
      b.quad(
        [river(z) - s, y, z],
        [river(z + 0.395) - s, y, z + 0.395],
        [river(z + 0.395) + s, y, z + 0.395],
        [river(z) + s, y, z],
        c,
      )
    if (i % 2 === 0)
      for (const k of [-1, 1])
        b.ball(river(z) + k * 0.97, 0.05, z, 0.14 + rand() * 0.17, 0.14, 0.23, '#b4afa0')
    water.box(river(z) + rand() - 0.5, 0.068, z, 0.1 + rand() * 0.33, 0.02, 0.045, '#aff8ec')
  }
  const fall = river(7.18)
  for (let j = 0; j < 14; j++) {
    const x = fall + (j - 6.5) * 0.135
    b.box(x, -1.4, 7.22, 0.144, 2.9, 0.47, ['#32d9eb', '#55e1ee', '#16b9d4'][j % 3], 0, 0, -0.09)
    water.box(x, -rand() * 2.15 - 0.3, 7.6, 0.055, 0.25 + rand() * 0.59, 0.045, '#bbf6ff')
    b.ball(x, -2.76 + rand() * 0.22, 7.58 + rand() * 0.27, 0.36, 0.26 + rand() * 0.18, 0.43, '#e2fcfc')
  }
  for (let j = 0; j <= 18; j++) {
    const x = -4.66 + j * 0.183,
      z = 4.58 * Math.sqrt(1 - (x / 6.92) ** 2),
      y = bridgeHeight(x, z) + 0.087
    b.box(x, y, z, 0.2, 0.094, 2.16, j % 2 ? '#b46939' : '#d88244', 0, -(x + 3) * 0.17)
    for (const k of [-1, 1]) {
      if (j % 3 === 0) {
        b.box(x, y + 0.26, z + k * 0.96, 0.113, 0.6, 0.114, red)
        b.ball(x, y + 0.575, z + k * 0.96, 0.093, 0.073, 0.093, gold)
      }
      if (j < 18) {
        const u = x + 0.183
        b.beam(
          [x, y + 0.454, z + k * 0.96],
          [u, bridgeHeight(u, z) + 0.541, 4.58 * Math.sqrt(1 - (u / 6.92) ** 2) + k * 0.96],
          0.096,
          red,
        )
      }
    }
  }
  temple(b, -5.35, -0.3)
  campus(b, 1.45, -1.65)
  lab(b, 4.5, 1.05)
  house(b, -8.33, -0.66, 0.89, red)
  house(b, -0.38, 1.5, 1.09, '#d94523')
  house(b, 1.51, 2.21, 0.79, '#356580')
  house(b, -0.24, 5.92, 0.76, '#d94928')
  for (const p of places) shade(p.x, p.z, 2.5, 1.84)
  for (let i = 0; i < 8; i++) {
    const x = 2.32 + i * 0.697,
      z = -5.54 + Math.pow(i * 0.61, 2) * 0.106,
      h = [2.48, 3.04, 2.59, 4.46, 3.29, 2.85, 3.65, 2.04][i]
    b.box(x, h / 2, z, 0.69, h, 0.78, [glass, '#507294', '#6989a0'][i % 3])
    b.box(x, h + 0.04, z, 0.72, 0.11, 0.8, slate)
    if (i === 3 || i === 6) {
      b.box(x, h + 0.27, z, 0.45, 0.63, 0.49, white)
      b.tube(x, h + 0.96, z, 0.082, 1.16, slate, 0.022)
    }
    for (let j = 0.23; j < h - 0.16; j += 0.32)
      for (let k = -1; k <= 1; k++) {
        const win = rand() > 0.57 ? lit : b
        win.box(x + k * 0.191, j, z + 0.4, 0.108, 0.147, 0.032, win === lit ? '#ffe895' : '#a5d7e5')
      }
  }
  // trophy
  b.tube(5.2, 0.23, -4.1, 0.49, 0.46, slate)
  b.tube(5.2, 0.64, -4.1, 0.21, 0.46, gold, 0.122)
  b.tube(5.2, 1.09, -4.1, 0.18, 0.65, '#ff9d00', 0.514)
  for (const k of [-1, 1])
    b.add(new T.TorusGeometry(0.245, 0.048, 6, 15), 5.2 + 0.385 * k, 1.137, -4.1, 1, 1.1, 1, gold)
  b.box(7.97, 0.68, -2.39, 1.17, 1.36, 1.05, slate)
  for (let i = 0; i < 5; i++) lit.box(7.98, 0.29 + i * 0.213, -1.85, 0.83, 0.058, 0.04, cyan)
  b.tube(-6.28, 0.68, 3.69, 0.24, 1.36, white, 0.16)
  b.tube(-6.28, 1.33, 3.69, 0.18, 0.43, white, 0.76, 18, 0, 0.61, 0.37)
  b.beam([-6.28, 1.33, 3.69], [-6.9, 2.1, 4], 0.058, slate)
  b.ball(-6.9, 2.1, 4, 0.12, 0.12, 0.12, red)
  // strings of wind flags
  for (const [x, z, u, v, y] of [
    [-8.45, 1.15, -4.04, 1.17, 2.1],
    [-4.04, 1.17, -1.5, -2.52, 2.1],
    [0.1, 6.73, 5.6, 5.48, 1.37],
  ]) {
    for (const [a, d] of [
      [x, z],
      [u, v],
    ])
      b.tube(a, y / 2, d, 0.035, y, timber)
    const pt = (f: number, dy = 0) => [
      x + (u - x) * f,
      y - 0.49 * Math.sin(f * pi) + dy,
      z + (v - z) * f,
    ]
    for (let i = 0; i < 12; i++) {
      const a = i / 12,
        d = a + 0.064
      b.beam(pt(a), pt(a + 1 / 12), 0.021, slate)
      flags.quad(
        pt(a),
        pt(a, -0.34),
        pt(d, -0.34),
        pt(d),
        ['#1766cd', white, '#e03324', '#0c9b66', '#ffce19'][i % 5],
      )
    }
  }
  // Nepal's double pennant
  b.tube(-6.78, 1.79, -1.63, 0.044, 3.58, timber)
  for (const y of [3.54, 3.06]) {
    flags.tri([-6.78, y, -1.63], [-6.78, y - 0.67, -1.63], [-5.84, y - 0.67, -1.63], '#17418e')
    flags.tri([-6.743, y - 0.09, -1.61], [-6.743, y - 0.63, -1.61], [-5.97, y - 0.63, -1.61], '#ee1435')
    flags.ball(-6.53, y - 0.46, -1.568, 0.104, 0.101, 0.023, white)
  }
  for (let i = 0; i < 530; i++) {
    const x = rand() * 20 - 10,
      z = rand() * 14.8 - 7.4,
      r = Math.hypot(x / 10, z / 7.36)
    if (
      r > 0.973 ||
      Math.abs(Math.hypot(x / 6.92, z / (z < 0 ? 3.84 : 4.58)) - 1) < 0.225 ||
      Math.abs(x - river(z)) < 1.22 ||
      places.some((p) => distance(p, { x, z }) < 1.56) ||
      Math.hypot(x - 0.04, z - 5.94) < 1 ||
      Math.hypot(x - 1.5, z - 2.2) < 0.85
    )
      continue
    if (
      i < 260 &&
      (r > 0.72 || z < -2.2) &&
      !obstacles.some(([u, v]) => Math.hypot(u - x, v - z) < 0.48)
    ) {
      pine(x, z, 0.63 + rand() * (z > 3 ? 0.93 : 1.63))
    } else {
      const s = 0.095 + rand() * 0.207
      b.ball(x, s * 0.41, z, s, s * 0.97, s, rand() > 0.22 ? '#79ad33' : '#ffae27')
    }
  }
  for (const [x, z, h] of [
    [-8.9, 1.6, 2.1],
    [-9.34, 0.5, 1.42],
    [-7.7, 2.24, 1.43],
    [-4.48, 2.41, 1.55],
    [8.7, 0.66, 2.4],
    [8.27, 1.27, 1.72],
    [3.34, 2.77, 1.1],
    [-1.57, 3.12, 1.18],
  ])
    pine(x, z, h)
  // Lights and the lab workstation face the road.
  for (const [x, y, z] of [
    [-0.38, 1.52, 1.5],
    [-8.32, 1.26, -0.65],
    [1.52, 1.12, 2.2],
    [-0.24, 1.12, 5.92],
  ]) {
    for (const k of [-1, 1])
      lit.box(x + k * y * 0.32, y * 0.4, z + y * 0.431, 0.17 * y, 0.23 * y, 0.018, '#ffc372')
  }
  b.box(3.42, 0.56, 2.23, 1.16, 0.11, 0.44, slate)
  for (const k of [-1, 1]) {
    b.box(3.42 + k * 0.4, 0.28, 2.23, 0.065, 0.56, 0.31, white)
    b.box(3.42 + k * 0.25, 0.84, 2.23, 0.47, 0.41, 0.08, slate)
    lit.box(3.42 + k * 0.25, 0.84, 2.28, 0.414, 0.35, 0.02, '#1176a3')
    for (let j = 0; j < 3; j++)
      lit.box(
        3.37 + k * 0.25,
        0.95 - j * 0.082,
        2.3,
        0.16 + rand() * 0.15,
        0.029,
        0.01,
        j === 1 ? gold : cyan,
      )
  }
  const contact = new Batch()
  for (const [x, z, w, d] of dots) {
    for (let j = 1; j <= 4; j++)
      contact.tube(x, 0.03 + j * 0.001, z, ((w + d) * j) / 8, 0.001, '#253216', ((w + d) * j) / 8, 9)
  }
  const ao = contact.mesh(
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.085,
      depthWrite: false,
    }),
  )
  ao.castShadow = false
  const town = b.mesh(),
    pines = trees.mesh(),
    stream = water.mesh(),
    cloth = flags.mesh(),
    lightMat = new T.MeshBasicMaterial({ vertexColors: true }),
    light = lit.mesh(lightMat)
  const air = balloon()
  air.position.set(8.46, 5.46, -3.48)
  const motes = new T.BufferGeometry()
  const dust = new Float32Array(180 * 3)
  for (let i = 0; i < dust.length; i += 3) {
    dust[i] = (rand() - 0.5) * 20
    dust[i + 1] = 0.3 + rand() * 7
    dust[i + 2] = (rand() - 0.5) * 12
  }
  motes.setAttribute('position', new T.BufferAttribute(dust, 3))
  const fireflies = new T.Points(
    motes,
    new T.PointsMaterial({ color: 0xffeabc, size: 0.057, transparent: true, depthWrite: false }),
  )
  scene.add(fireflies)
  const clouds = Array.from({ length: 6 }, (_, i) => {
    const c = new Batch()
    for (let j = 0; j < 6; j++)
      c.ball((j - 2.5) * 0.57, rand() * 0.37, rand() * 0.5, 0.79, 0.42 + rand() * 0.45, 0.77, '#fffcf5')
    const m = c.mesh()
    m.castShadow = false
    m.position.set(
      ...([
        [-9, 3.35, -6.3],
        [1.44, 5.36, -7.6],
        [9.44, -0.23, -5.81],
        [-10.27, -1.06, 2.01],
        [6.1, -2.04, 6.3],
        [-7, -3, 6],
      ][i] as [number, number, number]),
    )
    m.scale.setScalar([0.81, 0.55, 0.75, 0.61, 0.63, 0.44][i])
    return m
  })
  scene.add(town, pines, stream, cloth, light, ao, air, ...clouds)
  const geo = cloth.geometry,
    attr = geo.attributes.position,
    base = attr.array.slice()
  return {
    obstacles,
    pines,
    clouds,
    animate(t: number, dark: number) {
      air.position.y = 5.35 + 0.23 * Math.sin(t * 0.65)
      air.rotation.z = 0.05 * Math.sin(t)

      stream.position.y = Math.sin(t * 3) * 0.021
      stream.position.z = Math.cos(t * 2) * 0.057
      lightMat.color.setScalar(0.83 + dark * 1.6)
      fireflies.material.opacity = dark * (0.72 + 0.25 * Math.sin(t * 1.7))
      fireflies.visible = dark > 0.02
      fireflies.rotation.y = t * 0.05
      fireflies.position.y = 0.32 * Math.sin(t * 0.7)
      pines.rotation.z = 0.00135 * Math.sin(t * 1.45)
      for (let i = 0; i < attr.count; i++)
        attr.setZ(i, base[i * 3 + 2] + 0.07 * Math.sin(base[i * 3] * 5 + t * 4 + base[i * 3 + 1] * 2))
      attr.needsUpdate = true
    },
  }
}
