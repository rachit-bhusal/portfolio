import { outline, field, moon, sun } from '../pennant.ts'
import * as T from 'three'
import { Batch, pi, white, slate, gold, red, cyan } from './kit'

function picture(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function label(
  group: T.Object3D,
  text: string,
  x: number,
  y: number,
  z: number,
  w: number,
  color = '#13314a',
  angle = 0,
) {
  const map = picture(512, 104, (g) => {
    g.fillStyle = color
    g.fillRect(0, 0, 512, 104)
    g.fillStyle = 'white'
    g.font = 'bold 62px Arial'
    g.textAlign = 'center'
    g.fillText(text, 256, 74, 480)
  })
  const m = new T.Mesh(
    new T.PlaneGeometry(w, w * 0.203),
    new T.MeshBasicMaterial({ map, side: T.DoubleSide }),
  )
  m.position.set(x, y, z)
  m.rotation.y = angle
  group.add(m)
  return m
}
function star(g: CanvasRenderingContext2D, x: number, y: number, r: number, n: number, ratio: number) {
  g.beginPath()
  for (let i = 0; i < n * 2; i++) {
    const a = (i * pi) / n - pi / 2,
      d = i % 2 ? r * ratio : r
    g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d)
  }
  g.closePath()
  g.fill()
}
export function banner(
  group: T.Object3D,
  b: Batch,
  x: number,
  y: number,
  z: number,
  nepal = false,
  w = 1.31,
) {
  const width = nepal ? 512 : 988,
    height = nepal ? 624 : 520,
    h = (w * height) / width
  const map = picture(width, height, (g) => {
    if (nepal) {
      g.fillStyle = '#003893'
      g.fill(new Path2D(outline))
      g.fillStyle = '#dc143c'
      g.fill(new Path2D(field))
      g.fillStyle = 'white'
      g.fill(new Path2D(moon))
      g.fill(new Path2D(sun))
    } else {
      for (let j = 0; j < 13; j++) {
        g.fillStyle = j % 2 ? 'white' : '#b22234'
        g.fillRect(0, j * 40, width, 40)
      }
      g.fillStyle = '#3c3b6e'
      g.fillRect(0, 0, 395.2, 280)
      g.fillStyle = 'white'
      for (let row = 0; row < 9; row++)
        for (let i = 0; i < 6 - (row % 2); i++)
          star(g, ((1 + 2 * i + (row % 2)) * 395.2) / 12, (row + 1) * 28, 16, 5, 0.382)
    }
  })
  const mesh = new T.Mesh(
    new T.PlaneGeometry(w, h, 28, 10),
    new T.MeshStandardMaterial({ map, alphaTest: 0.45, side: T.DoubleSide, roughness: 0.82 }),
  )
  mesh.name = nepal ? 'Flag of Nepal' : 'US flag'
  mesh.position.set(x + w * 0.5, y - h * 0.5, z)
  b.tube(x, y * 0.5, z, 0.026, y + 0.1, slate)
  b.ball(x, y + 0.09, z, 0.062, 0.062, 0.062, gold)
  mesh.castShadow = true
  group.add(mesh)
  const attr = mesh.geometry.attributes.position,
    base = attr.array.slice()
  return (t: number) => {
    for (let i = 0; i < attr.count; i++) {
      const u = base[i * 3] / w + 0.5,
        v = base[i * 3 + 1]
      attr.setXYZ(
        i,
        base[i * 3] - 0.046 * u * u,
        v + u * (0.038 * Math.sin(5 * u - 4 * t) - 0.048),
        u * 0.119 * Math.sin(9 * u - 4.6 * t + v * 1.2) + u * 0.041 * Math.sin(16 * u - 6 * t),
      )
    }
    attr.needsUpdate = true
    mesh.geometry.computeVertexNormals()
  }
}
export function centerDetails(scene: T.Scene) {
  const b = new Batch(),
    lit = new Batch()
  const flags = [
    banner(scene, b, -6.82, 3.68, -1.59, true, 1.07),
    banner(scene, b, 2.86, 2.82, -0.52, false, 1.15),
    banner(scene, b, 5.23, 3.19, -3.94, false, 1.39),
  ]
  // Copper figure, raised torch and radiating crown on a stone plinth
  const x = 5.32,
    z = -4.04,
    c = '#58aa91'
  b.box(x, 0.22, z, 0.64, 0.44, 0.62, '#f4d39e')
  b.tube(x, 0.54, z, 0.33, 0.39, '#957050', 0.26, 6)
  b.tube(x, 1.17, z, 0.308, 0.97, c, 0.164, 9)
  b.ball(x, 1.83, z, 0.168, 0.211, 0.161, c)
  b.beam([x - 0.09, 1.51, z], [x - 0.316, 2.22, z], 0.124, c)
  b.tube(x - 0.32, 2.28, z, 0.05, 0.19, gold, 0.121)
  lit.ball(x - 0.32, 2.46, z, 0.089, 0.162, 0.087, gold)
  b.box(x + 0.156, 1.41, z + 0.143, 0.208, 0.323, 0.084, '#40826b', 0, -0.2)
  for (let i = -3; i <= 3; i++)
    b.beam([x, 1.9, z], [x + 0.33 * Math.sin(i * 0.49), 1.9 + 0.33 * Math.cos(i * 0.49), z], 0.038, c)
  label(scene, 'BROADWAY', 6.55, 1.29, -3.52, 1.23, '#136753')
  b.tube(6.55, 0.62, -3.52, 0.026, 1.24, slate)
  const board = label(scene, 'NEW YORK', 3.22, 1.5, -4.92, 2.03, '#142633')
  // A yellow cab waiting at a zebra crossing below the Manhattan skyline.
  const taxi = new Batch()
  taxi.box(0, 0.149, 0, 0.89, 0.17, 0.404, gold)
  taxi.box(0, 0.301, 0, 0.514, 0.155, 0.367, slate)
  taxi.box(0, 0.392, 0, 0.49, 0.042, 0.381, gold)
  taxi.box(0, 0.45, 0, 0.171, 0.091, 0.119, white)
  for (const side of [-1, 1])
    for (const i of [-1, 1])
      taxi.tube(i * 0.27, 0.114, side * 0.204, 0.102, 0.053, slate, 0.102, 12, 0, 0, pi / 2)
  const cab = taxi.mesh()
  cab.position.set(3.21, 0.056, -3.93)
  cab.rotation.y = -0.28
  scene.add(cab)
  for (let i = -2; i <= 2; i++) {
    const a = 2.185 + i * 0.046
    b.box(6.92 * Math.sin(a), 0.064, 3.84 * Math.cos(a), 0.103, 0.013, 1.39, white, a)
  }
  for (const [x, z] of [
    [4.09, -4.01],
    [6.66, -2.82],
  ]) {
    b.tube(x, 0.693, z, 0.026, 1.38, slate)
    b.beam([x, 1.38, z], [x - 0.18, 1.5, z + 0.19], 0.048, slate)
    lit.box(x - 0.19, 1.47, z + 0.2, 0.19, 0.068, 0.16, '#ffedba')
  }
  // Suitcase beside the home cottage
  b.box(1, 0.28, 3.12, 0.29, 0.45, 0.18, '#d67824')
  b.box(1, 0.573, 3.12, 0.14, 0.16, 0.026, slate)
  for (const k of [-1, 1]) {
    b.box(1 + k * 0.08, 0.28, 3.12, 0.029, 0.454, 0.183, '#77382a')
    b.ball(1 + k * 0.09, 0.049, 3.12, 0.04, 0.05, 0.04, slate)
  }
  b.box(1.1, 3.05, -1.64, 0.53, 0.063, 0.53, slate, pi / 4)
  b.tube(1.1, 2.94, -1.64, 0.18, 0.18, slate)
  b.beam([1.1, 3.08, -1.65], [1.1, 3.08, -1.28], 0.027, gold)
  b.box(1.1, 3, -1.28, 0.048, 0.18, 0.043, gold)
  const keys = new Batch()
  for (let i = 0; i < 11; i++)
    for (let j = 0; j < 3; j++)
      keys.box(
        3.17 + i * 0.042,
        0.631,
        2.34 + j * 0.04,
        0.033,
        0.021,
        0.03,
        [cyan, white, gold][(i + j) % 3],
      )
  const kb = keys.mesh(new T.MeshBasicMaterial({ vertexColors: true }))
  const plane = new Batch()
  plane.tube(0, 0, 0, 0.091, 0.96, white, 0.071, 12, 0, 0, pi / 2)
  plane.ball(0, 0, 0.46, 0.075, 0.078, 0.14, white)
  plane.box(0, 0.032, 0, 1.12, 0.038, 0.23, white)
  plane.box(0, 0.14, -0.41, 0.048, 0.25, 0.184, red, 0, 0, -0.4)
  plane.box(0, 0.038, -0.38, 0.48, 0.035, 0.12, red)
  for (const s of [-1, 1])
    plane.tube(s * 0.289, -0.053, 0.04, 0.052, 0.227, slate, 0.052, 8, 0, 0, pi / 2)
  const jet = plane.mesh()
  const wisps = new T.InstancedMesh(
    new T.DodecahedronGeometry(1),
    new T.MeshBasicMaterial({ color: '#fff7ed', transparent: true, opacity: 0.48, depthWrite: false }),
    12,
  )
  const d = new T.Object3D()
  wisps.frustumCulled = false
  const birds = new Batch()
  for (let i = 0; i < 5; i++)
    for (const s of [-1, 1])
      birds.beam(
        [i * 0.427, 0, Math.abs(i - 2) * 0.48],
        [i * 0.427 + s * 0.183, 0.075, Math.abs(i - 2) * 0.48 - 0.083],
        0.034,
        slate,
      )
  const flock = birds.mesh()
  const moving = new T.Group()
  moving.add(jet, flock, wisps)
  scene.add(b.mesh(), kb, lit.mesh(new T.MeshBasicMaterial({ vertexColors: true })), moving)
  const sky = new T.InstancedMesh(
    new T.OctahedronGeometry(0.023),
    new T.MeshBasicMaterial({ color: '#fff6d1' }),
    220,
  )
  for (let j = 0; j < 220; j++) {
    d.position.set(Math.sin(j * 51) * 37, 7 + (j % 9) * 1.3, -10 + Math.cos(j * 19) * 25)
    d.updateMatrix()
    sky.setMatrixAt(j, d.matrix)
  }
  const shoot = new Batch()
  shoot.box(0, 0, 0, 1.24, 0.029, 0.029, white, 0, 0.42)
  const streak = shoot.mesh(new T.MeshBasicMaterial({ color: '#ffffff' }))
  scene.add(sky, streak)
  return (t: number, dark: number) => {
    flags.forEach((f) => f(t))
    ;(kb.material as T.MeshBasicMaterial).color.setHSL((t * 0.15) % 1, 0.62, 0.76)
    board.material.color.setHSL(0.025 + 0.05 * Math.cos(t), 0.82, 0.72 + 0.14 * Math.sin(t * 2.6))
    jet.position.set(
      9 * Math.sin(t * 0.21 - 1),
      6.42 + 0.63 * Math.sin(t * 0.42),
      -4.44 + 3.64 * Math.cos(t * 0.21 - 1),
    )
    jet.rotation.set(0.04, t * 0.21 - 1 + pi * 0.5, -0.21)
    flock.position.set(
      -3.1 + 4 * Math.cos(t * 0.24),
      5.03 + 0.33 * Math.cos(t * 1.15),
      -2 + Math.sin(t * 0.24) * 2.5,
    )
    flock.rotation.y = t * 0.24
    for (let i = 0; i < 12; i++) {
      const a = (t * 0.33 + i / 6) % 1
      d.position.set(
        (i < 6 ? 0.046 : -7.99) + 0.41 * a * a + 0.045 * Math.sin(t + i),
        1.66 + a * 1.6,
        i < 6 ? 1.26 : -2.05,
      )
      d.scale.setScalar(0.15 * Math.sin(a * pi))
      d.updateMatrix()
      wisps.setMatrixAt(i, d.matrix)
    }
    wisps.instanceMatrix.needsUpdate = true
    sky.visible = dark > 0.56
    streak.visible = sky.visible && t % 13 < 1.4
    streak.position.set(11 - (t % 13) * 16, 9 - (t % 13) * 6, -6)
  }
}
