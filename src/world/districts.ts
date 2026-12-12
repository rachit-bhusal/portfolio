import * as T from 'three'
import { Batch, pi, randomizer, red, timber, slate, white, glass, cyan, gold } from './kit'
import { campus, house } from './models'
import { road, incline, tau } from './places'
import { banner, label } from './details'
const asphalt = '#566574'
export function district(side: number) {
  const group = new T.Group(),
    b = new Batch(),
    details = new Batch(),
    lit = new Batch(),
    west = side === -1,
    center = 18 * side
  group.name = west ? 'Himalayan Pass' : 'University waterfront'
  const anim: ((t: number) => void)[] = [],
    rand = randomizer(west ? 7821 : 6398)
  const obstacles: number[][] = []
  const chunk = new T.Group(),
    cutaway = new Batch(),
    crossbars = new Batch()
  const rim = (i: number, k = 1, y = 0) => [
    center + 7.6 * k * Math.sin((i * tau) / 64),
    y,
    6.8 * k * Math.cos((i * tau) / 64),
  ]
  // Terraced headland
  for (let j = 0; j < 64; j++) {
    const p = rim(j),
      q = rim(j + 1)
    b.tri([center, 0, 0], p, q, '#97c558')
    b.quad(p, q, rim(j + 1, 0.99, -0.28), rim(j, 0.99, -0.28), '#609644')
    b.quad(
      rim(j, 0.99, -0.28),
      rim(j + 1, 0.99, -0.28),
      rim(j + 1, 0.88, -1.84),
      rim(j, 0.88, -1.84),
      ['#b8663e', '#d0794c', '#ac5c39'][j % 3],
    )
    b.tri(rim(j, 0.88, -1.84), rim(j + 1, 0.88, -1.84), [center, -2.49, 0], '#904739')
  }
  if (west) {
    for (let j = 0; j < 32; j++) {
      const a = -6.3 + (j * 12.6) / 32,
        d = a + 12.6 / 32
      const z = (u: number) => 6.78 * Math.sqrt(1 - (u / 7.6) ** 2)
      const p = (x: number, v: number) => [center + x, incline(center + x, v) + 0.004, v]
      b.quad(p(a, 1.1), p(d, 1.1), p(d, 3.7), p(a, 3.7), '#a2c658')
      b.quad(p(a, 3.7), p(d, 3.7), p(d, z(d)), p(a, z(a)), '#a5c956')
      b.quad(p(a, z(a)), p(d, z(d)), [center + d, -0.06, z(d)], [center + a, -0.06, z(a)], '#c47c4a')
    }
    for (const u of [-6.3, 6.3])
      b.quad(
        [center + u, 0, 1.1],
        [center + u, 0.74, 3.7],
        [center + u, 0.74, 3.79],
        [center + u, 0, 3.79],
        '#9b7655',
      )
  }
  const path = (t: number, s: number, y = 0.05) => {
    const p = road(t, side),
      x = p.x + Math.sin(t) * s,
      z = p.z + Math.cos(t) * s
    return [x, y + incline(x, z), z]
  }
  for (let i = 0; i < 128; i++) {
    const a = (i * tau) / 128,
      e = ((i + 1) * tau) / 128
    // Short transverse spans keep the asphalt on the two grade changes.
    const spans = west && Math.cos(a) > 0.05 ? 12 : 1
    for (let k = 0; k < spans; k++) {
      const l = -0.927 + (1.854 * k) / spans,
        r = -0.927 + (1.854 * (k + 1)) / spans
      b.quad(path(a, l), path(e, l), path(e, r), path(a, r), asphalt)
    }
    for (const s of [-1, 1])
      b.quad(path(a, 0.927 * s), path(e, 0.927 * s), path(e, 1.04 * s), path(a, 1.04 * s), white)
    if (i % 2 === 0)
      details.quad(
        path(a, -0.023, 0.056),
        path(e, -0.023, 0.056),
        path(e, 0.023, 0.056),
        path(a, 0.023, 0.056),
        '#ffdb7a',
      )
    if (i % 3 === 0 && Math.cos(a) > 0.69) {
      const p = path(a, 1.14, 0.33)
      b.box(p[0], p[1] - 0.12, p[2], 0.052, 0.34, 0.05, slate)
      b.beam(p, path(a + (3 * tau) / 128, 1.14, 0.33), 0.075, '#d9dbe2')
    }
  }
  // A pair of suspension bridges joins the three loops.
  b.box(9.79 * side, -0.054, 0, 5.8, 0.22, 1.86, asphalt)
  for (const s of [-1, 1]) {
    b.box(side * 9.79, 0.165, s * 0.91, 5.41, 0.27, 0.065, west ? red : white)
    for (const x of [8.79, 10.88]) {
      b.box(side * x, 1.05, s * 0.984, 0.21, 2.6, 0.25, west ? red : '#be946e')
      if (s === 1) crossbars.box(side * x, 2.03, 0, 0.23, 0.24, 2.11, west ? red : '#be946e')
    }
    for (let j = 0; j < 26; j++) {
      const point = (k: number) => {
        const x = 7.2 + k * 0.2
        return [
          side * x,
          x < 8.8
            ? 0.26 + (x - 7.2) * 1.26
            : x > 10.8
              ? 0.26 + (12.4 - x) * 1.26
              : 1.47 + 0.8 * (x - 9.8) ** 2,
          s * 0.978,
        ]
      }
      const p = point(j)
      b.beam(p, point(j + 1), 0.041, slate)
      details.beam(p, [p[0], 0.23, p[2]], 0.016, slate)
    }
  }
  for (let j = 0; j < 9; j++) details.box(side * (7.45 + j * 0.59), 0.061, 0, 0.307, 0.006, 0.04, gold)
  // Raised crossings, traffic signal, marked visitor parking.
  for (let j = 0; j < 7; j++) b.box(side * (12.04 + j * 0.21), 0.066, 0.57, 0.104, 0.01, 0.51, white)
  b.box(center + side * 4.68, 0.041, 0, 1.06, 0.022, 2.33, asphalt)
  for (let i = -2; i <= 2; i++)
    details.box(center + side * 4.57, 0.066, i * 0.53, 1.12, 0.008, 0.033, white)
  for (let j = 0; j < 10; j++) {
    const a = (j * tau) / 10 + 0.16
    if (Math.abs(Math.cos(a)) < 0.26) continue
    const [x, y, z] = path(a, 1.25)
    b.tube(x, y + 0.71, z, 0.035, 1.42, slate)
    b.beam([x, y + 1.38, z], [x - 0.23, y + 1.53, z], 0.058, slate)
    lit.box(x - 0.25, y + 1.52, z, 0.23, 0.09, 0.138, '#ffd899')
  }
  b.tube(side * 11.96, 0.72, 1.13, 0.035, 1.44, slate)
  b.box(side * 11.96, 1.44, 1.13, 0.234, 0.59, 0.166, slate)
  const lamp = new T.Mesh(new T.SphereGeometry(0.076, 10, 8), new T.MeshBasicMaterial())
  lamp.position.set(side * 11.96, 1.58, 1.234)
  group.add(lamp)
  anim.push((t) => {
    const green = t % 8 < 4
    lamp.material.color.set(green ? '#35fcb3' : '#fb3423')
    lamp.position.y = green ? 1.29 : 1.58
  })
  for (let j = 0; j < 58; j++) {
    const a = rand() * tau
    if (Math.abs(Math.cos(a)) < 0.24 || (!west && Math.cos(a) < -0.53) || (west && Math.cos(a) < -0.82))
      continue
    const [x, y, z] = path(a, 1.41 + rand() * 0.56)
    const h = 0.41 + rand() * 1.14
    obstacles.push([x, z, h * 0.13])
    b.tube(x, y + 0.18, z, 0.06, 0.42, timber)
    b.tube(x, y + h * 0.54, z, h * 0.31, h, '#25715a', 0.009, 7)
    details.tube(x, y + h * 0.78, z, h * 0.225, h * 0.78, '#389861', 0.008, 7)
  }
  if (west) {
    house(b, -20, -1.32, 1.18, red)
    house(b, -18, -2.21, 0.76, slate)
    house(b, -21.31, -0.04, 0.73, red)
    label(group, 'MOMO', -20, 1.21, -0.48, 1.38, '#943426')
    const cafe = new Batch()
    house(cafe, -16.3, 2, 0.97, red)
    const shop = cafe.mesh()
    shop.position.y = 0.42
    group.add(shop)
    b.box(-16.3, 0.21, 2, 1.6, 0.44, 1.4, timber)
    label(group, 'CHIYA', -16.3, 1.47, 2.78, 1.23, '#275749')
    for (let i = -4; i <= 4; i++)
      details.box(-16.3 + i * 0.155, 1.232, 2.76, 0.111, 0.111, 0.046, i % 2 ? white : red, 0, pi / 4)
    b.box(-16, 1.07, -1.22, 2.07, 2.14, 1.41, slate)
    for (let i = 0; i < 4; i++) {
      b.box(-16, 0.38 + i * 0.46, -1.22, 2.159, 0.29, 1.44, glass)
      for (let j = -3; j <= 3; j++)
        lit.box(-16 + 0.28 * j, 0.38 + i * 0.46, -0.478, 0.188, 0.15, 0.05, i % 2 ? cyan : '#ffde7e')
    }
    label(group, '</>  STUDIO', -16, 2.04, -0.45, 1.84)
    b.tube(-18, 0.076, 0, 0.888, 0.151, white, 0.888, 26)
    b.tube(-18, 0.164, 0, 0.78, 0.09, '#77af42', 0.78, 26)
    b.tube(-18, 0.64, 0, 0.53, 0.89, '#8e4032', 0.33, 8)
    b.tube(-18, 1.23, 0, 0.65, 0.45, slate, 0.04, 8)
    for (let j = 0; j < 32; j++) {
      const angle = (j * tau) / 32
      const p = (a: number, r: number) => [-18 + Math.cos(a) * r, 0.031, Math.sin(a) * r]
      b.quad(p(angle, 0.86), p(angle, 1.39), p(angle + 0.197, 1.39), p(angle + 0.197, 0.86), asphalt)
    }
    // Road cut and arched tunnel
    for (const s of [-1, 1]) {
      cutaway.box(-18, 1.04, -4.46 + s * 1.24, 3.91, 2.08, 0.42, '#756d62')
      cutaway.tube(-18, 2.91, -4.44 + s * 0.63, 2.24, 2, '#6f7b80', 0.74, 9)
      cutaway.tube(-18, 4.16, -4.44 + s * 0.63, 1.09, 1.29, '#fffafa', 0.07, 9)
      for (let j = 0; j < 9; j++) {
        const a = ((j + 0.5) * pi) / 9
        cutaway.box(
          -18 + s * 1.966,
          1.06 + Math.sin(a) * 1.03,
          -4.44 + Math.cos(a) * 1.03,
          0.255,
          0.36,
          0.39,
          '#dbc8aa',
          0,
          0,
          -a,
        )
      }
      cutaway.box(-18 + s * 1.13, 1.97, -4.44, 0.44, 0.036, 0.15, '#ffcb81')
    }
    cutaway.box(-18, 2.11, -4.46, 3.89, 0.23, 2.42, '#847567')
    b.beam([-23.4, 5.12, -3.41], [-12.6, 7.12, -3.41], 0.027, slate)
    for (const s of [-1, 1]) {
      const x = -18 + s * 5.4
      obstacles.push([x, -3.41, 0.12])
      b.tube(x, 3.06 + s * 0.5, -3.41, 0.054, 6.12 + s, slate)
    }
    const cabin = new Batch()
    cabin.box(0, 0, 0, 0.68, 0.55, 0.5, red)
    cabin.box(0, 0.065, 0, 0.695, 0.26, 0.521, glass)
    cabin.box(0, 0.419, 0, 0.057, 0.31, 0.05, slate)
    const cab = cabin.mesh()
    group.add(cab)
    anim.push((t) => {
      const a = Math.sin(t * 0.44)
      cab.position.set(-18 + 5 * a, 5.58 + 0.926 * a, -3.41)
      cab.rotation.z = 0.044 * Math.cos(t)
    })
    // Bike, lookout telescope and gym
    for (const s of [-1, 1]) {
      b.add(new T.TorusGeometry(0.16, 0.041, 6, 16), -19 + s * 0.32, 0.21, -0.02, 1, 1, 1, slate)
      b.beam([-19 + s * 0.32, 0.21, -0.02], [-19, 0.44, -0.02], 0.069, slate)
    }
    b.box(-19, 0.475, -0.02, 0.45, 0.108, 0.17, red)
    b.box(-18.79, 0.576, -0.02, 0.046, 0.24, 0.05, slate)
    b.box(-18.79, 0.69, -0.02, 0.046, 0.039, 0.25, slate)
    b.tube(-19.9, 1.08, 5.86, 0.048, 0.68, slate)
    b.tube(-19.9, 1.48, 5.86, 0.072, 0.52, slate, 0.136, 12, 0, 0, 1.26)
    for (const x of [-21.52, -20.22]) b.box(x, 0.46, 1.31, 0.086, 0.92, 0.074, slate)
    b.box(-20.87, 0.885, 1.31, 1.36, 0.089, 0.09, slate)
    label(group, 'GYM', -20.87, 1.22, 1.3, 0.87)
    anim.push(banner(group, b, -21.32, 2.82, -0.67, true, 1.03))
  } else {
    campus(b, 16.22, -1.36)
    label(group, 'STUDENT COUNCIL', 16.22, 1.41, -0.011, 2.22, '#155645')
    b.box(19.66, 0.94, -1.48, 2.51, 1.88, 1.81, '#ae4d32')
    for (let j = 0; j < 5; j++) b.box(18.8 + j * 0.425, 0.92, -0.55, 0.27, 1.48, 0.09, glass)
    b.box(19.66, 1.91, -1.48, 2.74, 0.12, 2.05, white)
    label(group, 'LIBRARY', 19.66, 1.75, -0.46, 1.76, '#155645')
    anim.push(banner(group, b, 17.82, 3.21, -0.35, false, 1.45))
    for (let j = 0; j < 10; j++) {
      const x = 14.31 + j * 0.815,
        h = 1.1 + rand() * 3.61
      const z = -6.07 + Math.abs(j - 4.5) * 0.19
      b.box(x, h / 2, z, 0.78, h, 0.78, j % 2 ? slate : glass)
      b.box(x, h + 0.15, z, 0.46, 0.3, 0.52, '#9cb2c2')
      for (let k = 0.3; k < h; k += 0.35)
        for (const s of [-1, 1])
          lit.box(x + s * 0.176, k, z + 0.4, 0.135, 0.144, 0.02, rand() > 0.35 ? '#ffd985' : '#77bbd5')
    }
    // Aquaculture lake and tank
    b.tube(18, 0.06, 1.7, 1.78, 0.12, '#50cbc7', 1.78, 32)
    b.tube(18, 0.12, 1.7, 1.54, 0.08, '#238cb5', 1.54, 32)
    b.box(19.9, 0.37, 1.7, 1.83, 0.74, 1.04, slate)
    b.box(19.9, 0.76, 1.7, 1.94, 0.114, 1.12, white)
    const tank = new T.Mesh(
      new T.BoxGeometry(1.83, 0.84, 1.04),
      new T.MeshStandardMaterial({
        color: '#35e8fc',
        transparent: true,
        opacity: 0.36,
        roughness: 0.16,
        depthWrite: false,
      }),
    )
    tank.position.set(19.9, 1.22, 1.7)
    group.add(tank)
    label(group, 'AQUASCAN', 19.9, 0.49, 2.23, 1.47)
    b.tube(15.86, 0.42, 1.65, 0.69, 0.84, white)
    b.tube(15.86, 0.86, 1.65, 0.61, 0.064, '#3086b4')
    for (let i = 0; i < 7; i++)
      details.ball(
        15.86 + 0.42 * Math.cos(i * 3),
        0.916,
        1.65 + 0.34 * Math.sin(i * 1.1),
        0.108,
        0.038,
        0.037,
        '#ff9688',
      )
    for (let j = 0; j < 4; j++) {
      const f = new Batch()
      f.ball(0, 0, 0, 0.136, 0.078, 0.062, j % 2 ? gold : red)
      f.tri([-0.11, 0, 0], [-0.207, 0.083, 0], [-0.207, -0.083, 0], red)
      f.ball(0.096, 0.018, 0.037, 0.019, 0.019, 0.019, slate)
      const fish = f.mesh()
      group.add(fish)
      anim.push((t) => {
        const a = j * 1.48 + t * 1.14
        fish.position.set(19.9 + 0.623 * Math.sin(a), 1.02 + j * 0.131, 1.7 + 0.29 * Math.cos(a))
        fish.rotation.y = a
      })
      const ripple = new T.Mesh(
        new T.RingGeometry(0.44, 0.465, 32),
        new T.MeshBasicMaterial({ color: '#b3ffff', transparent: true }),
      )
      ripple.rotation.x = -pi / 2
      ripple.position.set(18, 0.172, 1.7)
      group.add(ripple)
      anim.push((t) => {
        const a = (t * 0.23 + j * 0.25) % 1
        ripple.scale.setScalar(a * 3.25)
        ripple.material.opacity = 1 - a
      })
    }
    const taxi = new Batch()
    taxi.box(0, 0.17, 0, 0.48, 0.184, 0.948, gold)
    taxi.box(0, 0.319, 0, 0.429, 0.17, 0.536, glass)
    taxi.box(0, 0.42, 0, 0.442, 0.049, 0.549, gold)
    taxi.box(0, 0.473, 0, 0.256, 0.093, 0.088, white)
    for (const s of [-1, 1])
      for (const j of [-1, 1])
        taxi.tube(s * 0.225, 0.119, j * 0.284, 0.112, 0.072, slate, 0.112, 10, 0, pi / 2)
    const car = taxi.mesh()
    group.add(car)
    anim.push((t) => {
      const a = t * 0.28
      car.position.set(18 + 5.94 * Math.sin(a), 0.056, 5.05 * Math.cos(a))
      car.rotation.y = a + pi / 2
    })
    for (const x of [16, 19.2]) {
      b.tube(x, 1.44, 5.59, 0.105, 2.88, white, 0.061)
      const fan = new Batch()
      for (let j = 0; j < 3; j++) {
        const a = (j * tau) / 3
        fan.box(Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0, 0.932, 0.086, 0.07, white, 0, a)
      }
      fan.ball(0, 0, 0, 0.114, 0.11, 0.09, red)
      const rotor = fan.mesh()
      rotor.position.set(x, 2.88, 5.7)
      group.add(rotor)
      anim.push((t) => (rotor.rotation.z = t * 1.8))
    }
  }
  const beams = crossbars.mesh()
  group.add(beams)
  const tunnel = west ? cutaway.mesh() : undefined
  if (tunnel) group.add(tunnel)
  const lights = lit.mesh(new T.MeshBasicMaterial({ vertexColors: true }))
  chunk.add(details.mesh())
  group.add(b.mesh(), chunk, lights)
  return {
    group,
    obstacles,
    update(t: number, dark: number, near: boolean, pos: { x: number; z: number }) {
      beams.visible = Math.abs(pos.x - side * 9.84) > 2.05 || Math.abs(pos.z) > 1.5
      if (tunnel) tunnel.visible = !(pos.z < -3 && Math.abs(pos.x + 18) < 2.96)
      chunk.visible = near
      ;(lights.material as T.MeshBasicMaterial).color.setScalar(
        0.59 + dark * (1.4 + 0.12 * Math.sin(t * 2)),
      )
      if (near) anim.forEach((f) => f(t))
    },
  }
}
