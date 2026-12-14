import * as T from 'three'
import { Batch, randomizer } from './kit'
import { onBridge } from './places'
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
export const wet = (x: number, z: number) => Math.hypot((x + 0.43) / 0.45, (z - 4.53) / 0.21) < 1
export const deck = onBridge
