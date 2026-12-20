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
    new T.PlaneGeometry(w, h, 42, 16),
    new T.MeshStandardMaterial({ map, alphaTest: 0.45, side: T.DoubleSide, roughness: 0.82 }),
  )
  mesh.name = nepal ? 'Flag of Nepal' : 'US flag'
  mesh.position.set(x + w * 0.5, y - h * 0.5, z)
  b.tube(x, y * 0.5, z, 0.026, y + 0.1, slate)
  b.ball(x, y + 0.09, z, 0.062, 0.062, 0.062, gold)
  mesh.castShadow = true
  group.add(mesh)

  // The same bounded displacement drives the cloth and its shadow. Wind affects
  // amplitude only, so weather transitions don't jump the phase of the waves.
  const wave = { value: new T.Vector3(0, 0, w) }
  mesh.customDepthMaterial = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    alphaTest: 0.45,
    map,
    side: T.DoubleSide,
  })
  for (const material of [mesh.material, mesh.customDepthMaterial]) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.wave = wave
      shader.vertexShader =
        `
       uniform vec3 wave;
       vec3 cloth(vec3 p){
         float u=clamp(p.x/wave.z+.5,0.,1.);
         float t=wave.x;
         float gust=.74+.17*sin(1.84*t+wave.z*8.)+.09*sin(3.21*t+u);
         float strength=(.52+.48*wave.y)*gust;
         float swell=9.*u-5.45*t+1.9*p.y+.68*sin(2.7*t-3.*u);
         float flutter=19.*u-9.33*t+5.*p.y+sin(swell);
         float drape=sin(3.14159*u);
         p.z+=strength*(u*(.107*sin(swell)+.037*sin(flutter)+.013*sin(29.*u-12.*t-8.*p.y))+.041*drape*cos(swell-.83));
         p.y+=u*(strength*(.048*sin(swell-1.21)+.019*sin(flutter))-.09*(1.-strength))-.038*drape;
         p.x-=u*(.023+.062*(1.-strength)+.019*sin(swell+.75)+.012*u*sin(flutter));
         return p;
       }
      ` +
        shader.vertexShader
          .replace('#include <begin_vertex>', 'vec3 transformed=cloth(position);')
          .replace(
            '#include <beginnormal_vertex>',
            `
      vec3 surface=cloth(position);
      vec3 objectNormal=normalize(cross(cloth(position+vec3(.002,0.,0.))-surface,cloth(position+vec3(0.,.002,0.))-surface));
      `,
          )
    }
  }
  // Maximum envelope [x,x+w] × [z-.20,z+.20] includes every weather state.
  mesh.geometry.boundingSphere = new T.Sphere(new T.Vector3(), Math.hypot(w, h) * 0.5 + 0.22)
  return (t: number, wind = 1) => {
    wave.value.set(t, Math.min(1, wind), w)
  }
}

// A vitreous enamel highway shield on weathered timber. Both faces read forwards.
let highway: T.MeshLambertMaterial | undefined
export function routePost(
  scene: T.Group,
  b: Batch,
  x: number,
  y: number,
  z: number,
  yaw: number,
  size = 1,
) {
  if (!highway) {
    const map = picture(256, 272, (g) => {
      const outline = new Path2D(
        'M128 12Q168 38 210 10L248 49C207 112 264 125 230 194C210 239 156 232 128 262C100 232 46 239 26 194C-8 125 49 112 8 49L46 10Q88 38 128 12Z',
      )
      g.fillStyle = '#fff0cb'
      g.fill(outline)
      g.strokeStyle = '#40291d'
      g.lineJoin = 'round'
      g.lineWidth = 10
      g.stroke(outline)
      g.clip(outline)
      g.fillStyle = '#9e3425'
      g.fillRect(0, 0, 256, 94)
      g.fillStyle = '#fff3d6'
      g.textAlign = 'center'
      g.font = '900 42px Georgia'
      g.fillText('ROUTE', 128, 79, 169)
      g.fillStyle = '#251e1b'
      g.font = '900 142px Arial'
      g.fillText('66', 128, 207, 176)
      g.fillStyle = '#362118'
      for (const v of [32, 228]) {
        g.beginPath()
        g.arc(128, v, 4, 0, 2 * pi)
        g.fill()
      }
      for (let i = 0; i < 1300; i++) {
        g.globalAlpha = 0.21
        g.fillRect((i * 937) % 256, (i * i * 373) % 271, 1 + (i % 4), 1.8)
      }
    })
    highway = new T.MeshLambertMaterial({ map, alphaTest: 0.45 })
  }
  b.box(x, y + 0.738 * size, z, 0.087 * size, 1.52 * size, 0.091 * size, '#573825', yaw)
  b.box(x, y + 1.53 * size, z, 0.099 * size, 0.033 * size, 0.102 * size, '#a27248', yaw)
  const g = new T.PlaneGeometry(0.62 * size, 0.66 * size)
  for (const s of [-1, 1]) {
    const m = new T.Mesh(g, highway)
    m.rotation.y = yaw + (s === 1 ? 0 : pi)
    m.position.set(
      x + s * 0.05 * size * Math.sin(yaw),
      y + 1.306 * size,
      z + s * 0.05 * size * Math.cos(yaw),
    )
    m.name = 'Route 66'
    scene.add(m)
  }
}
