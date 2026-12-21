import type { SignKind } from './places'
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
const enamel = new Map<SignKind, T.MeshLambertMaterial>()
function plate(g: CanvasRenderingContext2D, kind: SignKind) {
  const cream = '#fff4d9',
    ink = '#211c19',
    red = '#b72317'
  g.lineJoin = 'round'
  g.lineCap = 'round'
  g.textAlign = 'center'
  function words(text: string, size: number, y: number, w: number, color = ink) {
    g.fillStyle = color
    g.font = '900 ' + size + 'px Arial'
    g.fillText(text, 128, y, w)
  }
  function fill(shape: Path2D, colour: string, edge: string, width: number) {
    g.fillStyle = colour
    g.fill(shape)
    g.strokeStyle = edge
    g.lineWidth = width
    g.stroke(shape)
    g.clip(shape)
  }
  if (kind === 'stop') {
    const octagon = new Path2D('M78 17H178L247 86V186L178 255H78L9 186V86Z')
    fill(octagon, red, '#591d12', 12)
    g.strokeStyle = cream
    g.lineWidth = 17
    g.stroke(octagon)
    words('STOP', 82, 166, 208, cream)
  } else if (kind === 'interstate') {
    const shield = new Path2D(
      'M128 19Q170 35 216 13Q266 64 234 156Q206 227 128 256Q50 227 22 156Q-10 64 40 13Q86 35 128 19Z',
    )
    fill(shield, '#153f78', cream, 12)
    g.fillStyle = red
    g.fillRect(0, 0, 256, 88)
    g.fillStyle = cream
    g.fillRect(0, 87, 256, 6)
    words('INTERSTATE', 29, 74, 196, cream)
    words('40', 125, 202, 161, cream)
  } else if (kind === 'speed') {
    const rect = new Path2D()
    rect.roundRect(41, 10, 174, 252, 12)
    fill(rect, cream, ink, 9)
    words('SPEED', 42, 77, 147)
    words('LIMIT', 43, 121, 145)
    words('15', 126, 228, 150)
  } else if (kind === 'camp') {
    const rect = new Path2D()
    rect.roundRect(12, 20, 232, 232, 14)
    fill(rect, '#634027', cream, 9)
    g.fillStyle = cream
    g.fill(
      new Path2D(
        'M38 164L93 74L85 60L93 55L100 66L108 55L116 60L108 74L162 164H126L100 114L74 164Z M133 84L174 84L221 164H174Z',
      ),
    )
    words('CAMP', 42, 214, 158, cream)
  } else if (kind === 'bridge' || kind === 'curve' || kind === 'junction') {
    const diamond = new Path2D('M128 14L250 136L128 258L6 136Z')
    fill(diamond, '#ffbc28', ink, 8)
    g.strokeStyle = ink
    g.lineWidth = 20
    if (kind === 'junction') {
      g.fillStyle = ink
      g.fill(new Path2D('M66 98H190V125H142V201H114V125H66Z'))
    } else if (kind === 'bridge') {
      words('NARROW', 33, 133, 156)
      words('BRIDGE', 34, 168, 145)
    } else {
      g.stroke(new Path2D('M94 204V170Q94 148 126 143Q163 138 163 110V97'))
      g.fillStyle = ink
      g.fill(new Path2D('M129 111L163 65L197 111Z'))
    }
  } else {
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
  }
  for (const y of [43, 232]) {
    g.fillStyle = '#614733'
    g.beginPath()
    g.arc(128, y, 4, 0, pi * 2)
    g.fill()
    g.fillStyle = '#eedfb6'
    g.fillRect(126, y - 2, 4, 2)
  }
  for (let i = 0; i < 1700; i++) {
    g.fillStyle = i % 2 ? '#471a0a' : '#ffecd2'
    g.globalAlpha = 0.16
    g.fillRect((i * 937) % 256, (i * i * 373) % 271, 1 + (i % 4), 1.8)
  }
}
export function routePost(
  scene: T.Group,
  b: Batch,
  x: number,
  y: number,
  z: number,
  yaw: number,
  size = 1,
  kind: SignKind = 'route',
) {
  let highway = enamel.get(kind)
  if (!highway) {
    const map = picture(256, 272, (g) => plate(g, kind))
    highway = new T.MeshLambertMaterial({ map, alphaTest: 0.45 })
    enamel.set(kind, highway)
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
    m.receiveShadow = true
    m.name = 'Highway sign · ' + kind
    scene.add(m)
  }
}
