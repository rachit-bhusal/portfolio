import { outline, field, moon, sun } from '../pennant.ts'
import * as T from 'three'
import { Batch, pi, slate, gold } from './kit'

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
    g.font = 'bold 62px Geist, sans-serif'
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
