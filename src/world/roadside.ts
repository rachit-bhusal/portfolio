import type { Climate } from '../climate'
import { type Point } from './places'
import * as T from 'three'
import type { Rider } from './ride'
import { ground, tracks, river } from './places'
import { randomizer } from './kit'
export function direction(scene: T.Object3D) {
  const arrows = new T.InstancedMesh(
    new T.ConeGeometry(0.073, 0.153, 3),
    new T.MeshBasicMaterial({ color: '#ffcd6a', side: T.DoubleSide }),
    160,
  )
  arrows.frustumCulled = false
  scene.add(arrows)
  const d = new T.Object3D()
  return (ride: Rider, t: number) => {
    arrows.count = 0
    for (let i = 1; i < ride.path.length && arrows.count < 160; i++) {
      const a = ride.path[i - 1],
        b = ride.path[i]
      const f = (t * 2.36) % 1,
        x = a.x + (b.x - a.x) * f,
        z = a.z + (b.z - a.z) * f
      d.position.set(x, ground(x, z) + 0.048, z)
      d.rotation.set(Math.PI / 2, Math.atan2(b.x - a.x, b.z - a.z), 0, 'YXZ')
      d.updateMatrix()
      arrows.setMatrixAt(arrows.count++, d.matrix)
    }
    arrows.instanceMatrix.needsUpdate = true
  }
}
// Small instanced details share their materials and motion clocks.
export function breeze(scene: T.Object3D) {
  const rand = randomizer(1234),
    pivot = new T.Object3D()
  const grass = new T.InstancedMesh(
    new T.ConeGeometry(0.043, 0.21, 4),
    new T.MeshLambertMaterial({ color: '#929340' }),
    176,
  )
  const leaves = new T.InstancedMesh(
    new T.OctahedronGeometry(0.048),
    new T.MeshBasicMaterial({ color: '#f4bd58' }),
    34,
  )
  const wings = new T.InstancedMesh(
    new T.OctahedronGeometry(0.055),
    new T.MeshBasicMaterial({ color: '#ff9a28' }),
    16,
  )
  scene.add(grass, leaves, wings)
  const points = Array.from({ length: 176 }, () => {
    const path = tracks[Math.floor(rand() * tracks.length)],
      j = Math.floor(rand() * (path.length - 1))
    const a = path[j],
      b = path[j + 1],
      yaw = Math.atan2(b.x - a.x, b.z - a.z),
      r = (rand() < 0.5 ? -1 : 1) * (1.09 + rand() * 0.33)
    return [a.x + Math.cos(yaw) * r, a.z - Math.sin(yaw) * r]
  })
  return (t: number, s: Climate, r: Point) => {
    leaves.visible = s.fall + s.spring > 0.3
    grass.visible = s.cover < 0.4
    wings.visible = s.summer + s.spring > 0.28
    if (!grass.visible && !leaves.visible && !wings.visible) return
    leaves.material.color.set(s.spring > 0.3 ? '#fff3e7' : '#dd702e')
    for (let i = 0; i < 176; i++) {
      const [x, z] = points[i]
      pivot.position.set(x, ground(x, z) + 0.061, z)
      pivot.rotation.set(
        0.13,
        0,
        (0.24 + s.storm * 0.46) * Math.sin(t * 3 + x * 4 + z) +
          0.72 * Math.max(0, 1 - Math.hypot(x - r.x, z - r.z) * 2),
      )
      pivot.scale.setScalar(Math.abs(z) < 1.04 || Math.abs(x - river(z)) < 1.33 ? 0 : 1)
      pivot.updateMatrix()
      grass.setMatrixAt(i, pivot.matrix)
      if (i < 34) {
        pivot.position.set(
          x + 0.4 * Math.cos(t + i),
          1.8 - ((t * 0.4 + i * 0.45) % 1.8),
          z + 0.19 * Math.sin(t + i),
        )
        pivot.scale.set(0.94, 0.44, 0.54)
        pivot.rotation.x = i + t * 3
        pivot.updateMatrix()
        leaves.setMatrixAt(i, pivot.matrix)
      }
      if (i < 16) {
        const j = Math.floor(i / 2),
          s = i % 2 ? 1 : -1
        pivot.position.set(
          1.8 * Math.sin(j + t) + 0.038 * s,
          0.63 + 0.26 * Math.cos(j * 4 + t),
          3.36 + 0.46 * Math.cos(t * 0.74 + j),
        )
        pivot.rotation.set(0.31, 0, s * Math.sin(14 * t))
        pivot.scale.set(1, 0.41, 0.82)
        pivot.updateMatrix()
        wings.setMatrixAt(i, pivot.matrix)
      }
    }
    for (const m of [grass, leaves, wings]) {
      m.frustumCulled = false
      m.instanceMatrix.needsUpdate = true
    }
  }
}
