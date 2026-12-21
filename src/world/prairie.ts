import { fir } from './timber'
import { routePost } from './details'
import * as T from 'three'
import { Batch, randomizer } from './kit'
import { stable } from './stable'
import { dirt } from './trail'
export function vista(surface: T.Material) {
  const group = new T.Group(),
    b = new Batch(),
    rand = randomizer(873),
    front = new Batch(),
    field = new Batch()
  const stableView = new T.Group(),
    hall = new Batch(),
    near = new T.Group()
  const animate = stable(stableView, hall, hall, near, new Batch())
  near.visible = false
  stableView.add(hall.mesh())
  stableView.position.set(3.14, -0.026, -8.15)
  stableView.rotation.y = -0.36
  stableView.scale.setScalar(1.19)
  group.add(stableView)
  const roll = tumbleweed(group)
  // Receding alpine ridges behind the Arkansas foothills.
  for (let j = 0; j < 10; j++) {
    const x = -21 + j * 4.8,
      z = -23 + rand() * 2,
      y = j === 3 ? 6.32 : 2.94 + rand() * 2.34
    const peak = [x, y, z]
    for (let k = 0; k < 12; k++) {
      const pt = (i: number, f: number) => [
        x + (Math.sin(i * 0.524) * 6.9 + 0.78) * f,
        y * (1 - f),
        z + Math.cos(i * 0.524) * 4.5 * f,
      ]
      const a = pt(k, 0.26 + rand() * 0.19),
        c = pt(k + 1, 0.23 + rand() * 0.19),
        p = pt(k, 1),
        q = pt(k + 1, 1)
      b.tri(a, c, q, k % 3 ? '#677580' : '#7c8482')
      b.tri(peak, a, c, k % 3 ? '#fff1da' : '#b9bbc0')
      b.tri(a, p, q, k % 3 ? '#677580' : '#7c8482')
    }
  }
  for (let j = 0; j < 30; j++) {
    const x = (rand() - 0.5) * 36
    b.ball(
      x,
      rand() * 0.91,
      -15 + rand() * 3,
      3 + rand() * 2,
      1.4 + rand() * 1.26,
      2.34,
      j % 2 ? '#677148' : '#9a8a52',
    )
  }
  function pine(x: number, z: number, h: number) {
    b.tube(x, h * 0.31, z, 0.037, h * 0.61, '#563522')
    fir(b, x, z, h, rand)
  }
  for (let j = 0; j < 52; j++) {
    const x = rand() * 26 - 13,
      z = -7.4 + rand() * 3
    if (x < 0.76 || x > 6.58) pine(x, z, 0.71 + rand() * 1.61)
  }
  for (const [x, z, h] of [
    [-3.61, -1.5, 3.37],
    [3.42, -1.23, 3.58],
    [4.15, -1.62, 2.61],
    [-3.09, -2.4, 2.84],
  ])
    pine(x, z, h)
  for (let j = -10; j < 10; j++) {
    const x = j * 0.78,
      z = -1.64 + 0.11 * Math.sin(j)
    front.box(x, 0.321, z, 0.089, 0.692, 0.089, '#593720')
    for (const h of [0.228, 0.502])
      front.beam([x, h, z], [x + 0.782, h, -1.64 + 0.11 * Math.sin(j + 1)], 0.073, '#845332')
  }
  b.box(0, -0.131, -1, 54, 0.22, 55, '#ad9742')
  for (let j = -18; j < 18; j++) {
    const x = j * 0.49
    const pt = (x: number, s: number) => [
      x,
      -0.001,
      s * (1.09 + 0.178 * Math.sin(x * 2.62)) + 0.19 * Math.sin(x),
    ]
    field.quad(pt(x, -1), pt(x, 1), pt(x + 0.49, 1), pt(x + 0.49, -1), '#ffdfb6')
  }
  for (let i = 0; i < 2900; i++) {
    const x = (rand() - 0.5) * 10,
      z = rand() * 8 - 5
    if (Math.abs(z - 0.19 * Math.sin(x)) < 1 + 0.24 * Math.sin(x * 2.62) + 0.22 * rand()) {
      if (i % 17 === 0) front.ball(x, 0.002, z, 0.042 * rand(), 0.012, 0.027, '#836041')
      continue
    }
    const h = 0.027 + rand() ** 2 * 0.268
    const col = ['#b5963d', '#968034', '#655828', '#dab654', '#d2a542'][i % 5]
    front.tri([x, -0.022, z], [x + 0.047, -0.022, z], [x + 0.12 * rand(), h, z + 0.045], col)
    if (i % 13 === 0 && h > 0.167) front.ball(x + 0.062, h, z, 0.016, h * 0.28, 0.017, '#ffdb82')
  }
  routePost(group, front, 1.79, 0, -1.96, -0.27, 0.81)
  const birds = new Batch()
  for (let j = 0; j < 6; j++) {
    const x = 2.37 + j * 0.51,
      y = 3.36 + Math.sin(j) * 0.22,
      z = -6 + j * 0.25
    for (const s of [-1, 1])
      birds.tri(
        [x, y, z],
        [x + s * 0.151, y + 0.067, z],
        [x + s * 0.073, y + 0.012, z + 0.039],
        '#543d27',
      )
  }
  const flock = birds.mesh()
  const hills = b.mesh()
  hills.renderOrder = 4
  const fence = front.mesh()
  group.add(hills, dirt(field, surface, 0.41), fence, flock)
  group.traverse((m) => {
    m.castShadow = m === fence || m === hills || m.name.startsWith('Highway sign ·')
  })
  return {
    group,
    stableView,
    update(t: number, wind: number) {
      animate(t, 0.5 + 0.5 * wind)
      roll(t)
      flock.position.x = 0.45 * Math.sin(t * 0.23)
      flock.position.y = 0.108 * Math.cos(t * 0.56)
    },
  }
}
export function shade() {
  const c = document.createElement('canvas')
  c.width = c.height = 96
  const g = c.getContext('2d')!,
    gradient = g.createRadialGradient(48, 48, 1, 48, 48, 48)
  gradient.addColorStop(0, '#160e08bd')
  gradient.addColorStop(0.57, '#24140770')
  gradient.addColorStop(1, '#321a1200')
  g.fillStyle = gradient
  g.fillRect(0, 0, 96, 96)
  const mesh = new T.Mesh(
    new T.PlaneGeometry(1.91, 3.41),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }),
  )
  mesh.rotation.x = -Math.PI / 2
  return mesh
}

// Forked stems follow irregular meridians. Ground speed drives rotation between hops.
function tumbleweed(group: T.Group) {
  const rand = randomizer(215),
    twigs = new Batch()
  for (let j = 0; j < 37; j++) {
    const az = j * 2.39996,
      r = 0.153 + rand() * 0.094,
      lean = rand() - 0.5
    let a = [0, 0, 0]
    for (let k = 1; k <= 5; k++) {
      const u = az + k * 0.247,
        rad = r * Math.sin(0.334 * k)
      const b = [rad * Math.cos(u), rad * Math.sin(u), r * (lean * 2 + 0.22 * Math.sin(k))]
      const color = ['#a86c31', '#79451f', '#c18b45'][j % 3]
      twigs.beam(a, b, 0.014 - 0.0015 * k, color)
      if (k > 2) twigs.beam(a, [b[0] * 1.12, b[1] * 1.06, b[2] + (rand() - 0.5) * 0.164], 0.006, color)
      a = b
    }
  }
  const brush = twigs.mesh(),
    contact = shade()
  brush.name = 'Tumbleweed'
  const dust = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.032),
    new T.MeshBasicMaterial({ color: '#d8aa66', transparent: true, opacity: 0.29, depthWrite: false }),
    16,
  )
  const pose = new T.Object3D()
  dust.frustumCulled = false
  group.add(dust)
  contact.scale.set(0.261, 0.12, 1)
  group.add(brush, contact)
  let start = 4.1
  return (t: number) => {
    const age = t - start
    if (age > 6.1) start = t + 12 + Math.random() * 17
    dust.visible = brush.visible = contact.visible = age >= 0 && age <= 6.1
    if (!brush.visible) return
    const x = 8 - age * 2.84 + 0.21 * Math.sin(4 * age),
      z = 0.79 + 0.094 * Math.cos(3 * age)
    const hop = Math.abs(Math.sin(6.1 * age)) * (0.091 + 0.224 * Math.sin(2 * age) ** 6)
    for (let j = 0; j < 16; j++) {
      const f = (age * 1.63 + j / 16) % 1
      pose.position.set(
        x + f * (0.88 + 0.28 * Math.sin(j)),
        0.042 + f * (0.145 + 0.088 * Math.sin(j * 4.23)),
        z + 0.16 * Math.sin(j * 7),
      )
      pose.scale.setScalar((2.3 + Math.sin(j * 12)) * Math.sin(Math.PI * f) * (0.6 - hop))
      pose.updateMatrix()
      dust.setMatrixAt(j, pose.matrix)
    }
    dust.instanceMatrix.needsUpdate = true
    brush.position.set(x, 0.21 + hop, z)
    brush.rotation.set(0.37 * Math.sin(age * 6), 0.193 * Math.cos(age * 7), -x * 4.81)
    contact.position.set(x, 0.008, z)
    contact.material.opacity = 0.71 - hop * 1.52
  }
}
