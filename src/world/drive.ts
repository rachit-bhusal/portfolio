import { road, spawn, river, distance, places, type Point } from './places'
export function driving(trees: number[][]) {
  const blocks = [
    [-5.35, -0.3, 1.19],
    [1.45, -1.65, 1.38],
    [4.5, 1.05, 1.28],
    [-0.38, 1.5, 0.84],
    [1.51, 2.21, 0.55],
    [-0.24, 5.92, 0.63],
    [-8.33, -0.66, 0.67],
    [7.97, -2.39, 0.68],
    [-6.28, 3.69, 0.5],
    [5.2, -4.1, 0.42],
    [3.42, 2.23, 0.53],
    ...trees,
  ]
  const clear = (x: number, z: number) => {
    const r = Math.hypot(x / 6.92, z / (z < 0 ? 3.84 : 4.58))
    if (Math.abs(r - 1) < 0.085) return true
    if (
      Math.hypot(x / 9.31, z / 6.76) > 1 ||
      (z < -2.6 && r > 1.05) ||
      (z > -2.53 && Math.abs(x - river(z)) < 1.37)
    )
      return false
    return blocks.every(([a, b, s]) => (x - a) ** 2 + (z - b) ** 2 > (s + 0.41) ** 2)
  }
  const pos = road(spawn),
    vel = { x: 0, z: 0 },
    pad = { x: 0, z: 0 }
  const keys = new Set<string>()
  let angle = -1.28,
    target = '',
    path: Point[] = []
  function stop() {
    keys.clear()
    pad.x = pad.z = vel.x = vel.z = 0
    path = []
    target = ''
  }
  function reset() {
    stop()
    Object.assign(pos, road(spawn))
    angle = -1.28
  }
  // Breadth-first search on a local grid avoids the river, cliffs and buildings.
  function go(id: string) {
    const goal = places.find((p) => p.id === id)
    if (!goal) return
    stop()
    target = id
    const end = road(goal.t)
    const open = [{ ...pos, parent: -1 }],
      seen = new Set<number>()
    for (let i = 0; i < open.length; i++) {
      const { x, z } = open[i]
      if (distance(open[i], end) < 0.36) {
        path.push(end)
        for (let j = i; j > 0; j = open[j].parent) path.push(open[j])
        return
      }
      for (let a = -1; a <= 1; a++)
        for (let d = -1; d <= 1; d++) {
          const u = x + a * 0.32,
            v = z + d * 0.32,
            key = Math.round(u / 0.32) * 128 + Math.round(v / 0.32)
          if (!seen.has(key) && clear(u, v)) {
            seen.add(key)
            open.push({ x: u, z: v, parent: i })
          }
        }
    }
    target = ''
  }
  const pressed = (key: string, alt: string) => Number(keys.has(key) || keys.has(alt))
  function tick(dt: number) {
    let x = pressed('d', 'arrowright') - pressed('a', 'arrowleft') + pad.x
    let z = pressed('s', 'arrowdown') - pressed('w', 'arrowup') + pad.z
    if (x || z) {
      path = []
      target = ''
    }
    const next = path.at(-1)
    if (next) {
      const dist = distance(pos, next)
      x = next.x - pos.x
      z = next.z - pos.z
      const scale = Math.min(1, (dt * 5.8) / Math.max(0.001, dist))
      pos.x += x * scale
      pos.z += z * scale
      vel.x = (x * scale) / dt
      vel.z = (z * scale) / dt
      if (scale === 1) path.pop()
      if (!path.length) {
        const id = target
        stop()
        return id
      }
    } else {
      const speed = 5.5 / Math.max(1, Math.hypot(x, z))
      const f = 1 - Math.exp(-dt * 10)
      vel.x += (x * speed - vel.x) * f
      vel.z += (z * speed - vel.z) * f
      if (clear(pos.x + vel.x * dt, pos.z)) pos.x += vel.x * dt
      else vel.x *= -0.25
      if (clear(pos.x, pos.z + vel.z * dt)) pos.z += vel.z * dt
      else vel.z *= -0.25
    }
    if (Math.hypot(vel.x, vel.z) > 0.15) {
      const da = Math.atan2(vel.x, vel.z) - angle
      angle += Math.atan2(Math.sin(da), Math.cos(da)) * (1 - Math.exp(-dt * 13))
    }
    return ''
  }
  return {
    keys,
    pad,
    pos,
    vel,
    reset,
    go,
    stop,
    tick,
    get angle() {
      return angle
    },
    get target() {
      return target
    },
  }
}
