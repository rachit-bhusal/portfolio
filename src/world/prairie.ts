import * as T from 'three'
import { Batch, randomizer } from './kit'
import { campus } from './campus'
import { banner } from './details'
import { dirt } from './trail'
export function vista(surface: T.Material) {
  const group = new T.Group(),
    b = new Batch(),
    rand = randomizer(873),
    front = new Batch(),
    field = new Batch()
  const campusView = new T.Group(),
    hall = new Batch()
  campus(hall, 0, 0)
  const flag = banner(campusView, hall, 1.05, 2.74, 0.81, false, 0.665)
  campusView.add(hall.mesh())
  campusView.position.set(3.01, 0.04, -9.5)
  campusView.rotation.y = -0.18
  campusView.scale.setScalar(1.17)
  group.add(campusView)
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
    for (let j = 0; j < 3; j++)
      b.tube(
        x,
        h * (0.46 + j * 0.155),
        z,
        h * (0.208 - 0.033 * j),
        h * 0.484,
        ['#344738', '#4b5931', '#647040'][j],
        0.005,
        8,
      )
  }
  for (let j = 0; j < 52; j++) {
    const x = rand() * 26 - 13,
      z = -7.4 + rand() * 3
    if (x < 0.76 || x > 5.21) pine(x, z, 0.71 + rand() * 1.61)
  }
  for (const [x, z, h] of [
    [-3.61, -1.5, 3.37],
    [3.42, -1.23, 3.58],
    [3.15, -1.62, 2.61],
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
  group.add(b.mesh(), dirt(field, surface, 0.41), front.mesh(), flock)
  group.traverse((m) => {
    m.castShadow = false
  })
  return {
    group,
    campusView,
    update(t: number) {
      flag(t)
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
