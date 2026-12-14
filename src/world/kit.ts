import * as T from 'three'
const cube = new T.BoxGeometry(),
  sphere = new T.DodecahedronGeometry(1, 0)
const cylinders = new Map<string, T.CylinderGeometry>()
const paint = new T.Color(),
  v = new T.Vector3(),
  rotation = new T.Quaternion(),
  matrix = new T.Matrix4()
export const pi = Math.PI
export function randomizer(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}
export const clay = new T.MeshStandardMaterial({
  vertexColors: true,
  flatShading: true,
  roughness: 0.85,
  side: T.DoubleSide,
})
// Bake primitive transforms and per-face colors into a single draw per static group.
// Bake surface identity alongside colour so weather affects roofs, leaves and paths independently.
const habitat = new Map<string, number>()
;[
  [
    '#aea44d',
    '#a8a04e',
    '#91a34c',
    '#ad9742',
    '#857847',
    '#576239',
    '#677148',
    '#9a8a52',
    '#b99a60',
    '#878445',
  ],
  ['#b5963d', '#968034', '#655828', '#dab654', '#d2a542', '#808337', '#d3b650', '#827d33', '#d9b95c'],
  ['#354a33', '#506337', '#6d7c47', '#344738', '#4b5931', '#647040'],
  ['#ffdfb6', '#ae7045', '#c48d54', '#76523f'],
  ['#479597', '#348896'],
  ['#30414a', '#f7bb69', '#f9c570'],
  ['#547639'],
  ['#9d8935'],
  ['#74924b'],
  ['#447245'],
  ['#d89531'],
  ['#fff2bf', '#f4d177'],
].forEach((group, index) => group.forEach((c) => habitat.set(c, index + 1)))
export class Batch {
  habitat: number[] = []
  pos: number[] = []
  col: number[] = []
  add(
    g: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    ry = 0,
    rz = 0,
    rx = 0,
  ) {
    rotation.setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'))
    matrix.compose(v.set(x, y, z), rotation, new T.Vector3(w, h, d))

    const p = g.attributes.position
    paint.set(c)
    for (let i = 0; i < (g.index?.count ?? p.count); i++) {
      v.fromBufferAttribute(p, g.index ? g.index.getX(i) : i).applyMatrix4(matrix)
      this.habitat.push(habitat.get(c) ?? 0)
      this.pos.push(v.x, v.y, v.z)
      this.col.push(paint.r, paint.g, paint.b)
    }
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    ry = 0,
    rz = 0,
    rx = 0,
  ) {
    this.add(cube, x, y, z, w, h, d, c, ry, rz, rx)
  }
  ball(x: number, y: number, z: number, w: number, h: number, d: number, c: string) {
    this.add(sphere, x, y, z, w, h, d, c)
  }
  tube(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    c: string,
    top = r,
    n = 12,
    ry = 0,
    rz = 0,
    rx = 0,
  ) {
    const key = [top / r, n].join('-')
    if (!cylinders.has(key)) cylinders.set(key, new T.CylinderGeometry(top / r, 1, 1, n))
    this.add(cylinders.get(key)!, x, y, z, r, h, r, c, ry, rz, rx)
  }
  beam(a: number[], b: number[], size: number, c: string) {
    const p = new T.Vector3(...a),
      q = new T.Vector3(...b),
      dir = q.clone().sub(p)
    const e = new T.Euler().setFromQuaternion(
      rotation.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize()),
      'YXZ',
    )
    const m = p.lerp(q, 0.5)
    this.box(m.x, m.y, m.z, size, dir.length(), size, c, e.y, e.z, e.x)
  }
  tri(a: number[], b: number[], d: number[], c: string) {
    const key = habitat.get(c) ?? 0
    this.habitat.push(key, key, key)
    this.pos.push(...a, ...b, ...d)
    paint.set(c)
    for (let i = 0; i < 3; i++) this.col.push(paint.r, paint.g, paint.b)
  }
  quad(a: number[], b: number[], d: number[], e: number[], c: string) {
    this.tri(a, b, d, c)
    this.tri(a, d, e, c)
  }
  mesh(mat: T.Material = clay) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3))
    g.setAttribute('habitat', new T.Uint8BufferAttribute(this.habitat, 1))
    g.computeVertexNormals()
    const m = new T.Mesh(g, mat)
    m.castShadow = m.receiveShadow = true
    return m
  }
}
export const slate = '#25364a',
  red = '#d64124',
  gold = '#ffaf27',
  white = '#fff3d9',
  timber = '#833d24',
  glass = '#29618a',
  cyan = '#62e7ed'
