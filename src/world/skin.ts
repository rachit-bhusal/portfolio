import * as T from 'three'
export type V = [number, number, number]
export type Ring = [number, number, number, number, number, number?, number?]
const vec = (a: V) => new T.Vector3(...a)
// All surfaces are authored in one bind space. Rings have two influence slots for soft joints.
export function skin() {
  const bones: T.Bone[] = [],
    rest: T.Vector3[] = [],
    positions: number[] = [],
    indices: number[] = [],
    colors: number[] = [],
    fabric: number[] = [],
    weights: number[] = [],
    joints: number[] = []
  // Extras follow the base index range. Switching detail needs no second mesh or skeleton.
  const fine: number[] = []
  let fabricId = -1
  function finishDetail(fn: () => void, material = -1) {
    const start = indices.length
    const old = fabricId
    fabricId = material
    fn()
    fabricId = old
    const group = indices.splice(start)
    for (const j of group) fine.push(j)
  }
  function bone(name: string, p: V, parent = -1) {
    const b = new T.Bone(),
      v = vec(p)
    b.name = name
    b.position.copy(v)
    if (parent >= 0) {
      bones[parent].add(b)
      b.position.sub(rest[parent])
    }
    bones.push(b)
    rest.push(v)
    return bones.length - 1
  }
  function vertex(p: T.Vector3, c: T.Color, id: number, secondary = id, mix = 0) {
    const kind = bones[id].name
    const sleeve = kind.startsWith('Shoulder') || kind.startsWith('Elbow')
    fabric.push(
      fabricId >= 0
        ? fabricId
        : kind.startsWith('Hair') || kind.startsWith('Mane') || kind === 'Switch' || kind === 'Dock'
          ? 7
          : c.g > 0.29 && c.r > 0.5 && c.b < 0.19
            ? 8
            : kind.startsWith('Finger')
              ? 2
              : sleeve
                ? 1
                : kind.startsWith('Wrist') && c.r > 0.3
                  ? 2
                  : kind === 'Hat' && p.y > 2.38 && c.r > 0.3
                    ? 3
                    : kind === 'Brim'
                      ? 4
                      : kind === 'Rider' && c.r < 0.16
                        ? 5
                        : kind === 'Barrel' && Math.abs(p.x) > 0.36 && p.y < 1.16
                          ? 6
                          : 0,
    )
    positions.push(p.x, p.y, p.z)
    colors.push(c.r, c.g, c.b)
    weights.push(1 - mix, mix, 0, 0)
    joints.push(id, secondary, 0, 0)
  }
  function rings(
    id: number,
    color: string,
    rows: Ring[],
    axis = 'y',
    n = 12,
    angle = 0,
    shape?: (p: T.Vector3, a: number, k: number, c: T.Color) => void,
  ) {
    const c = new T.Color(color),
      origin = positions.length / 3
    for (let k = 0; k < rows.length; k++) {
      const [x, y, z, a, b, j, w] = rows[k]
      for (let i = 0; i < n; i++) {
        const r = (i * 2 * Math.PI) / n,
          u = Math.cos(r) * a,
          v = Math.sin(r) * b
        const p = new T.Vector3(u, axis === 'z' ? v : 0, axis === 'z' ? 0 : -v)
        if (angle) p.applyAxisAngle(new T.Vector3(1, 0, 0), angle)
        p.x += x
        p.y += y
        p.z += z
        if (shape) shape(p, r, k, c.set(color))
        vertex(p, c, id, j, w)
        const h = origin + k * n + i,
          l = origin + k * n + ((i + 1) % n)
        if (k) indices.push(h - n, l - n, h, l - n, l, h)
      }
    }
  }
  function oval(id: number, color: string, p: V, size: V, rx = 0, rz = 0, n = 10) {
    const g = new T.SphereGeometry(1, n, Math.max(5, Math.floor(n * 0.65)))
    g.scale(...size)
    g.rotateX(rx)
    g.rotateZ(rz)
    g.translate(...p)
    const a = g.attributes.position,
      c = new T.Color(color),
      origin = positions.length / 3
    for (let i = 0; i < a.count; i++) vertex(new T.Vector3().fromBufferAttribute(a, i), c, id)
    for (const i of g.index!.array) indices.push(i + origin)
    g.dispose()
  }
  // Sweep a varying cross section along a curved path, keeping the transverse axis stable.
  function tube(id: number, color: string, rows: Ring[], n = 9, axial = false) {
    const origin = positions.length / 3,
      c = new T.Color(color)
    const points = rows.map(([x, y, z]) => new T.Vector3(x, y, z))
    let side = axial ? new T.Vector3(0, 0, 1) : new T.Vector3(1, 0, 0)
    for (let k = 0; k < rows.length; k++) {
      const tangent = points[Math.min(k + 1, rows.length - 1)]
        .clone()
        .sub(points[Math.max(0, k - 1)])
        .normalize()
      if (Math.abs(side.dot(tangent)) > 0.95) side.set(0, 1, 0)
      const along = new T.Vector3().crossVectors(tangent, side).normalize()
      side = new T.Vector3().crossVectors(along, tangent).normalize()
      const [, , , a, b, j, w] = rows[k]
      for (let i = 0; i < n; i++) {
        const r = (2 * Math.PI * i) / n
        vertex(
          points[k]
            .clone()
            .addScaledVector(side, a * Math.cos(r))
            .addScaledVector(along, b * Math.sin(r)),
          c,
          id,
          j,
          w,
        )
        const h = origin + k * n + i,
          l = origin + k * n + ((i + 1) % n)
        if (k) indices.push(h - n, l - n, h, l - n, l, h)
      }
    }
  }
  function cord(id: number, color: string, r: number, points: V[], end = id) {
    tube(
      id,
      color,
      points.map(([x, y, z], i) => [x, y, z, r, r, end, i / (points.length - 1)]),
      6,
    )
  }
  function finish() {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(joints, 4))
    geo.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
    geo.setAttribute('fabric', new T.Uint8BufferAttribute(fabric, 1))
    geo.userData.baseCount = indices.length
    geo.setIndex(indices.concat(fine))
    // The typed GPU attributes are now independent of the construction scratch arrays.
    for (const array of [positions, indices, colors, fabric, weights, joints, fine]) array.length = 0
    geo.computeVertexNormals()
    const mesh = new T.SkinnedMesh(
      geo,
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, side: T.DoubleSide }),
    )
    const skeleton = new T.Skeleton(bones)
    mesh.add(bones[0])
    mesh.bind(skeleton)
    mesh.frustumCulled = false
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }
  return { bones, bone, rest, rings, oval, tube, cord, finish, finishDetail }
}
export type Skin = ReturnType<typeof skin>
