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
export class Batch {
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
