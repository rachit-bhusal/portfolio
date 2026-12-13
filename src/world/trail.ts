import * as T from 'three'
import { Batch, randomizer, timber } from './kit'
import { road, tau, incline, bridgeHeight, ground } from './places'
export function surface() {
  const n = 256,
    rng = randomizer(733),
    h = new Float32Array(n * n)
  for (let g = 4; g <= n; g *= 2) {
    const a = Float32Array.from({ length: g * g }, () => rng() - 0.5)
    const at = (x: number, y: number) => a[(x % g) + (y % g) * g]
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const u = (i * g) / n,
          v = (j * g) / n,
          x = Math.floor(u),
          y = Math.floor(v)
        const p = T.MathUtils.lerp(at(x, y), at(x + 1, y), u - x),
          q = T.MathUtils.lerp(at(x, y + 1), at(x + 1, y + 1), u - x)
        h[i + j * n] += (T.MathUtils.lerp(p, q, v - y) * 0.72) / Math.pow(g, 0.3)
      }
  }
  const pixels = new Uint8Array(n * n * 4),
    normals = new Uint8Array(n * n * 4)
  for (let i = 0; i < n * n; i++) {
    const a = Math.min(1, Math.max(0, 0.55 + h[i])),
      j = i * 4
    pixels[j] = 115 + 112 * a
    pixels[j + 1] = 81 + 104 * a
    pixels[j + 2] = 57 + 88 * a
    pixels[j + 3] = 255
    normals[j] = Math.max(0, Math.min(255, 128 + (h[i] - h[(i + 1) % (n * n)]) * 335))
    normals[j + 1] = Math.max(0, Math.min(255, 128 + (h[i] - h[(i + n) % (n * n)]) * 335))
    normals[j + 2] = 255
    normals[j + 3] = 255
  }
  function tex(data: Uint8Array<ArrayBuffer>) {
    const t = new T.DataTexture(data, n, n)
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.generateMipmaps = true
    t.minFilter = T.LinearMipMapLinearFilter
    t.magFilter = T.LinearFilter
    t.needsUpdate = true
    return t
  }
  const rough = pixels.slice()
  for (let i = 0; i < n * n; i++) rough[i * 4 + 1] = Math.min(255, 212 + h[i] * 62)
  const map = tex(pixels)
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshStandardMaterial({
    vertexColors: true,
    map,
    roughnessMap: tex(rough),
    roughness: 1,
    normalMap: tex(normals),
    normalScale: new T.Vector2(0.24, 0.24),
    side: T.DoubleSide,
  })
}
export function dirt(b: Batch, mat: T.Material, scale = 1) {
  const mesh = b.mesh(mat),
    a = mesh.geometry.attributes.position,
    uv = []
  for (let i = 0; i < a.count; i++)
    uv.push(a.getX(i) * scale * 0.537 + a.getZ(i) * 0.113, a.getZ(i) * scale * 0.587)
  mesh.geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  mesh.castShadow = false
  return mesh
}
export const wet = (x: number, z: number) =>
  Math.hypot((x - 1.13) / 0.41, (z - 4.53) / 0.202) < 1 ||
  Math.hypot((x + 16) / 0.41, (z + 4.16) / 0.21) < 1
export const deck = (x: number, z: number) =>
  (Math.abs(x) > 7.3 && Math.abs(x) < 12.16 && Math.abs(z) < 1) || bridgeHeight(x, z) > 0
export function trails(mat: T.Material, zone: number) {
  const group = new T.Group(),
    b = new Batch(),
    props = new Batch(),
    random = randomizer(864 + zone),
    n = 144
  const edge = (i: number, s: number) => {
    const a = (i * tau) / n,
      p = road(a, zone)
    const w = s * (0.91 + 0.048 * Math.sin(14 * a) + 0.047 * Math.cos(23 * a))
    const x = p.x + w * Math.sin(a),
      z = p.z + w * Math.cos(a)
    return [x, 0.051 + incline(x, z) + bridgeHeight(p.x, p.z) + 0.003 * Math.sin(a * 32 + s * 4), z]
  }
  const grass = '#b3aa73'
  for (let i = 0; i < n; i++) {
    const cuts = [-1, -0.79, -0.47, 0, 0.47, 0.79, 1]
    for (let j = 0; j < 6; j++) {
      const l = cuts[j],
        r = cuts[j + 1]
      b.quad(
        edge(i, l),
        edge(i + 1, l),
        edge(i + 1, r),
        edge(i, r),
        [0, 5].includes(j) ? grass : j === 2 || j === 3 ? '#f5d5ac' : '#e7c199',
      )
    }
    for (const s of [-1, 1]) {
      const [x, y, z] = edge(i, s * (0.85 + 0.32 * random()))
      if (Math.abs(z) < 1.16 || bridgeHeight(x, z) > 0.001) continue
      if (random() < 0.34) props.ball(x, y, z, 0.034, 0.018, 0.049, '#846e55')
      for (let k = 0; k < 4; k++) {
        const u = x + random() * 0.07,
          v = z + random() * 0.073
        props.tri(
          [u, y - 0.035, v],
          [u + 0.036, y - 0.035, v],
          [u + random() * 0.12, y + 0.036 + random() * 0.104, v + 0.04],
          k % 2 ? '#ccac53' : '#8b8a39',
        )
      }
    }
  }
  if (zone) {
    for (let i = 0; i < 35; i++) {
      const x = zone * (7.11 + i * 0.159)
      props.box(x, -0.012, 0, 0.1594, 0.15, 1.66, i % 3 ? '#95603e' : '#865233')
      for (const s of [-1, 1]) {
        if (i % 5 === 0) props.box(x, 0.21, s * 0.812, 0.087, 0.562, 0.088, timber)
        props.box(x, 0.318, s * 0.812, 0.16, 0.063, 0.056, '#955d39')
      }
    }
    for (let i = 0; i < 10; i++) {
      const [x, y, z] = edge(i * 3 + 3, 1.24),
        end = edge(i * 3 + 6, 1.24)
      props.box(x, y + 0.169, z, 0.056, 0.434, 0.053, timber)
      if (i < 9)
        for (const k of [0.134, 0.313])
          props.beam([x, y + k, z], [end[0], end[1] + k, end[2]], 0.047, '#996139')
    }
  }
  if (zone !== 1) {
    const x = zone ? -16 : 1.13,
      z = zone ? -4.16 : 4.53
    const pool = new T.Mesh(
      new T.CircleGeometry(1, 14),
      new T.MeshStandardMaterial({ color: '#836346', roughness: 0.13, metalness: 0.08 }),
    )
    pool.rotation.x = -Math.PI / 2
    pool.scale.set(0.41, 0.202, 1)
    pool.position.set(x, ground(x, z) + 0.004, z)
    group.add(pool)
  }
  group.add(dirt(b, mat), props.mesh())
  return group
}
