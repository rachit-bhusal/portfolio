import * as T from 'three'
import type { Climate } from '../climate'
import { ground, type Point, river, places, distance } from './places.ts'

// One draw for a covey of quail. Each takes off a fraction later than its neighbour.
export function covey(scene: T.Group) {
  const quail = new T.InstancedMesh(
    new T.IcosahedronGeometry(1),
    new T.MeshLambertMaterial({ color: '#fff6dd' }),
    48,
  )
  quail.name = 'Startled quail'
  quail.frustumCulled = false
  scene.add(quail)
  const pose = new T.Object3D(),
    colour = new T.Color()
  const rnd = Math.random
  const birds = Array.from({ length: 8 }, () => ({
    delay: rnd() * 0.48,
    speed: 1.8 + rnd() * 0.78,
    spread: rnd() - 0.5,
  }))
  for (let i = 0; i < 48; i++)
    quail.setColorAt(
      i,
      colour.set(['#6a4a34', '#31251f', '#986b47', '#986b47', '#e1c7a3', '#e1c7a3'][i % 6]),
    )
  let x = 0,
    z = 0,
    y = 0,
    heading = 0,
    next = 0,
    start = -10,
    count = 0
  function part(dx: number, dy: number, dz: number, w: number, h: number, d: number, bank: number) {
    pose.position.set(dx, dy, dz)
    pose.rotation.set(0, heading, bank, 'YXZ')
    pose.scale.set(w, h, d)
    pose.updateMatrix()
    quail.setMatrixAt(quail.count++, pose.matrix)
  }
  return (
    t: number,
    rider: Point,
    yaw: number,
    env: Climate,
    neigh: number,
    speed: number,
    low: boolean,
  ) => {
    if (t > next && t - start > 6 && env.night < 0.7 && env.storm < 0.65) {
      // A neigh or gallop can flush the next group sooner.
      if (speed > 2.1 || neigh > 0 || t - next > 1.7) {
        next = t + 1
        const side = rnd() > 0.5 ? 1 : -1
        const a = yaw + side * 0.34
        const p = { x: rider.x + Math.sin(a) * 3.6, z: rider.z + Math.cos(a) * 3.6 }
        if (Math.abs(p.x - river(p.z)) > 1.5 && places.every((q) => distance(p, q) > 2.6)) {
          x = p.x
          z = p.z
          y = ground(x, z)
          heading = yaw - side * (0.54 + 0.47 * rnd())
          start = t
          next = t + 9 + rnd() * 13
          count = 3 + Math.floor(rnd() * (low ? 2 : 6))
        }
      }
    } else if (neigh > 0 && t - start > 6) next = t - 0.01
    const age = t - start
    quail.visible = age < 6
    if (!quail.visible) return
    quail.count = 0
    const sn = Math.sin(heading),
      cs = Math.cos(heading)
    for (let j = 0; j < count; j++) {
      const { delay, speed, spread } = birds[j]
      const u = age - delay
      if (u <= 0) continue
      const k = Math.min(1, u * 6, 6 - u)
      const along = speed * u,
        side = spread * (1.55 + u)
      const cx = x + sn * along + cs * side,
        cz = z + cs * along - sn * side
      const cy = y + 0.086 + u * (1.5 + delay) + 0.135 * Math.sin(5 * u) + 0.25 * (1 - Math.exp(-4 * u))
      const flap = 0.88 * Math.sin((19 + speed * 2) * u) * Math.max(0.14, 1 - u * 0.28) + 0.23
      part(cx, cy, cz, 0.054 * k, 0.05 * k, 0.126 * k, 0.06)
      part(cx + 0.078 * sn * k, cy + 0.036 * k, cz + 0.078 * cs * k, 0.045 * k, 0.044 * k, 0.055 * k, 0)
      for (const b of [1, 2])
        for (const f of [-1, 1]) {
          const d = (b === 1 ? 0.093 : 0.184) * k,
            v = f * d * Math.cos(flap)
          part(
            cx + cs * v,
            cy + d * Math.sin(flap),
            cz - sn * v,
            0.071 * k,
            0.013 * k,
            (b === 1 ? 0.086 : 0.05) * k,
            f * flap,
          )
        }
    }
    quail.instanceMatrix.needsUpdate = true
  }
}
