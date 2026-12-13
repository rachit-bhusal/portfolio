import * as T from 'three'
import { ground } from './places'
import { wet, deck } from './trail'
export function tracks(group: T.Group) {
  const print = new T.InstancedMesh(
    new T.RingGeometry(0.025, 0.042, 9, 1, 0, Math.PI * 1.62),
    new T.MeshBasicMaterial({ color: '#51311c', transparent: true, opacity: 0.56, depthWrite: false }),
    48,
  )
  const dust = new T.InstancedMesh(
    new T.OctahedronGeometry(0.027),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.33, depthWrite: false }),
    32,
  )
  const timer = new Float32Array(48),
    life = new Float32Array(32),
    point = new T.Object3D(),
    color = new T.Color()
  let i = 0,
    j = 0
  group.add(print, dust)
  function clear() {
    for (const mesh of [print, dust]) {
      mesh.frustumCulled = false
      mesh.instanceMatrix.array.fill(0)
      mesh.instanceMatrix.needsUpdate = true
    }
    timer.fill(0)
    life.fill(0)
  }
  clear()
  function strike(x: number, z: number, a: number, v: number) {
    if (deck(x, z)) return
    point.position.set(x, ground(x, z) + 0.008, z)
    point.rotation.set(-Math.PI / 2, a + 0.95, 0, 'YXZ')
    point.updateMatrix()
    print.setMatrixAt(i, point.matrix)
    timer[i] = 5
    i = (i + 1) % 48
    const muddy = wet(x, z)
    if (muddy || v > 1.55)
      for (let k = 0; k < (muddy ? 5 : 2); k++) {
        point.position.x += 0.042 * (Math.random() - 0.5)
        point.updateMatrix()
        dust.setMatrixAt(j, point.matrix)
        dust.setColorAt(j, color.set(muddy ? '#80563a' : '#f0c391'))
        life[j] = muddy ? 0.34 : 0.26
        j = (j + 1) % 32
      }
  }
  function update(dt: number) {
    for (let k = 0; k < 48; k++)
      if (timer[k] > 0 && (timer[k] -= dt) <= 0) print.instanceMatrix.array.fill(0, k * 16, k * 16 + 16)
    const arr = dust.instanceMatrix.array
    for (let k = 0; k < 32; k++)
      if (life[k] > 0) {
        life[k] -= dt
        arr[k * 16 + 13] += dt * (life[k] * 3 - 0.24)
        arr[k * 16 + 12] += (k % 2 ? 0.21 : -0.21) * dt
        if (life[k] <= 0) arr.fill(0, k * 16, k * 16 + 16)
      }
    print.instanceMatrix.needsUpdate = dust.instanceMatrix.needsUpdate = true
    if (dust.instanceColor) dust.instanceColor.needsUpdate = true
  }
  return { strike, clear, update }
}
