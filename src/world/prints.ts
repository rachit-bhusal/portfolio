import type { Climate } from '../climate'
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
  const ripple = new T.InstancedMesh(
    new T.RingGeometry(0.94, 1, 18),
    new T.MeshBasicMaterial({ color: '#e6f2ff', transparent: true, opacity: 0.48, depthWrite: false }),
    12,
  )
  const wave = new Float32Array(12)
  let cursor = 0
  const timer = new Float32Array(48),
    life = new Float32Array(32),
    point = new T.Object3D(),
    color = new T.Color()
  let i = 0,
    j = 0
  group.add(print, dust, ripple)
  function clear() {
    for (const mesh of [print, dust, ripple]) {
      mesh.frustumCulled = false
      mesh.instanceMatrix.array.fill(0)
      mesh.instanceMatrix.needsUpdate = true
    }
    timer.fill(0)
    life.fill(0)
    wave.fill(0)
    ripple.visible = false
  }
  clear()
  function strike(x: number, z: number, a: number, v: number, s: Climate) {
    if (deck(x, z)) return
    point.position.set(x, ground(x, z) + 0.011, z)
    point.rotation.set(-Math.PI / 2, a + 0.95, 0, 'YXZ')
    point.updateMatrix()
    print.setMatrixAt(i, point.matrix)
    print.material.color.set(s.cover > 0.35 ? '#607798' : '#51311c')
    timer[i] = s.cover > 0.35 ? 11 : 5
    i = (i + 1) % 48
    const pool = wet(x, z) || Math.hypot((x + 6) / 1.72, (z - 4.93) / 1.1) < 1
    if (pool && s.cover < 0.35) {
      wave[cursor] = 0.63
      point.position.y += 0.01
      point.rotation.set(-Math.PI / 2, 0, 0)
      point.updateMatrix()
      ripple.setMatrixAt(cursor, point.matrix)
      cursor = (cursor + 1) % wave.length
    }
    const muddy = pool || s.rain > 0.3
    if (muddy || v > 1.55 || s.cover > 0.2 || s.fall > 0.2)
      for (let k = 0; k < (muddy ? 5 : 2); k++) {
        point.position.x += 0.042 * (Math.random() - 0.5)
        point.updateMatrix()
        dust.setMatrixAt(j, point.matrix)
        dust.setColorAt(
          j,
          color.set(
            s.cover > 0.3
              ? '#fafbff'
              : muddy
                ? '#80563a'
                : s.fall > 0.2
                  ? k % 2
                    ? '#c04816'
                    : '#e99c20'
                  : '#f0c391',
          ),
        )
        life[j] = muddy ? 0.34 : 0.26
        j = (j + 1) % 32
      }
  }
  function update(dt: number) {
    for (let k = 0; k < 48; k++)
      if (timer[k] > 0 && (timer[k] -= dt) <= 0) print.instanceMatrix.array.fill(0, k * 16, k * 16 + 16)
    const water = ripple.instanceMatrix.array
    ripple.visible = false
    for (let k = 0; k < wave.length; k++)
      if (wave[k] > 0) {
        wave[k] -= dt
        if (wave[k] <= 0) water.fill(0, k * 16, k * 16 + 16)
        else {
          ripple.visible = true
          const radius = 0.035 + 0.29 * (0.63 - wave[k])
          water[k * 16] = radius
          water[k * 16 + 6] = -radius
        }
      }
    if (ripple.visible) ripple.instanceMatrix.needsUpdate = true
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
