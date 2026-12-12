import { road, spawn, river, distance, places, stopAt, route, lane, type Point } from './places.ts'
export const angleDiff = (d: number) => Math.atan2(Math.sin(d), Math.cos(d))
const ease = (v: number, to: number, k: number, dt: number) => v + (to - v) * (1 - Math.exp(-k * dt))
export const fixedBlocks = [
  [-5.35, -0.3, 1.17],
  [1.45, -1.65, 1.46],
  [4.5, 1.05, 1.31],
  [-0.38, 1.5, 0.82],
  [1.51, 2.21, 0.59],
  [-0.24, 5.92, 0.65],
  [-8.33, -1.85, 0.69],
  [7.97, -2.39, 0.69],
  [-6.28, 3.69, 0.43],
  [3.42, 2.23, 0.54],
  [-16, -1.22, 1.12],
  [-20, -1.32, 0.97],
  [-16.3, 2, 0.75],
  [-18, 0, 0.75],
  [16.22, -1.36, 1.25],
  [19.66, -1.48, 1.32],
  [18, 1.7, 1.62],
  [15.86, 1.65, 0.69],
  [19.9, 1.7, 0.86],
  [-0.01, -1.6, 0.77],
  [2.91, -1.63, 0.77],
  [14.78, -1.36, 0.79],
  [17.6, -1.36, 0.8],
  [20.5, -1.45, 0.73],
  [16, 5.59, 0.18],
  [19.2, 5.59, 0.18],
  [-18, -2.2, 0.6],
  [-21.21, -0.12, 0.65],
  [18.1, -2.36, 0.49],
  [-19.9, 5.86, 0.42],
]
export function driving(trees: number[][]) {
  const blocks: number[][] = [],
    cells = new Map<number, number[][]>()
  const key = (x: number, z: number) => Math.floor(x / 3) * 32 + Math.floor(z / 3)
  function addObstacles(list: number[][]) {
    for (const obstacle of list) {
      const [x, z, r] = obstacle
      blocks.push(obstacle)
      const radius = r + 0.32
      for (let i = Math.floor((x - radius) / 3); i <= Math.floor((x + radius) / 3); i++)
        for (let j = Math.floor((z - radius) / 3); j <= Math.floor((z + radius) / 3); j++) {
          const id = i * 32 + j
          if (!cells.has(id)) cells.set(id, [])
          cells.get(id)!.push(obstacle)
        }
    }
  }
  addObstacles([...fixedBlocks, ...trees])
  const pos = road(spawn),
    vel = { x: 0, z: 0 },
    pad = { x: 0, z: 0 }
  const keys = new Set<string>()
  let angle = -1.24,
    target = '',
    path: Point[] = [],
    speed = 0,
    slip = 0,
    steering = 0,
    brake = false,
    impact = 0,
    drift = false,
    roll = 0
  function clear(x: number, z: number) {
    const side = Math.sign(x),
      dx = x - 18 * side
    if (Math.abs(x) > 7.89 && Math.abs(x) < 11.52) return Math.abs(z) < 0.65
    if (Math.abs(z) < 0.67 && Math.abs(x) > 6.65 && Math.abs(x) < 12.9) return true
    if (x < -1.31 && x > -4.7 && z > 2.99 && z < 5.5)
      return Math.abs(z - 4.58 * Math.sqrt(1 - (x / 6.92) ** 2)) < 0.71
    if (lane(x, z) < 0.45) return true
    if (Math.abs(x) > 10.6) {
      if (Math.hypot(dx / 7.04, z / 6.23) > 1) return false
      if (x < 0 && z < -3.2 && Math.abs(dx) < 2.12) return false
      if (x > 0 && z < -4.61) return false
    } else {
      if (
        Math.hypot(x / 9.51, z / 6.81) > 1 ||
        (z < -2.71 && Math.hypot(x / 6.92, z / 3.84) > 1.11) ||
        (z > -2.59 && Math.abs(x - river(z)) < 1.31)
      )
        return false
    }
    return (
      cells.get(key(x, z))?.every(([a, b, s]) => (x - a) ** 2 + (z - b) ** 2 > (s + 0.32) ** 2) ?? true
    )
  }
  function stop() {
    keys.clear()
    pad.x = pad.z = vel.x = vel.z = speed = steering = slip = impact = 0
    path = []
    target = ''
    brake = drift = false
  }
  function reset() {
    stop()
    Object.assign(pos, road(spawn))
    angle = -1.24
    roll = 0
  }
  function go(id: string, quick = false) {
    const p = places.find((p) => p.id === id)
    if (!p) return
    stop()
    if (quick) {
      Object.assign(pos, stopAt(p))
      angle = p.t - Math.PI / 2
      return
    }
    target = id
    path = route(pos, stopAt(p))
    // Off-road starts use a short collision-checked grid search to rejoin the road.
    if (distance(pos, path[0]) > 0.52) {
      const open = [{ ...pos, parent: -1 }],
        seen = new Set<number>()
      for (let i = 0; i < open.length; i++) {
        const current = open[i]
        if (distance(current, path[0]) < 0.36) {
          for (let j = i; j > 0; j = open[j].parent) path.unshift(open[j])
          break
        }
        for (let a = -1; a <= 1; a++)
          for (let d = -1; d <= 1; d++) {
            const x = current.x + a * 0.28,
              z = current.z + d * 0.28,
              k = Math.round(x / 0.28) * 128 + Math.round(z / 0.28)
            if (!seen.has(k) && clear(x, z)) {
              seen.add(k)
              open.push({ x, z, parent: i })
            }
          }
      }
    }
  }
  const pressed = (key: string, alt: string) => Number(keys.has(key) || keys.has(alt))
  function tick(dt: number) {
    impact = 0
    const turn = pressed('a', 'arrowleft') - pressed('d', 'arrowright') - pad.x
    const hand = keys.has(' ')
    const throttle = hand
      ? 0
      : Math.max(-1, Math.min(1, pressed('w', 'arrowup') - pressed('s', 'arrowdown') - pad.z))
    if (turn || throttle || hand) {
      path = []
      target = ''
    }
    if (path.length) {
      while (path.length && distance(pos, path[0]) < 0.054) path.shift()
      if (!path.length) {
        const result = target
        stop()
        return result
      }
      const next = path[0],
        ahead = path[Math.min(1, path.length - 1)]
      const yaw = angleDiff(Math.atan2(ahead.x - pos.x, ahead.z - pos.z) - angle)
      angle += Math.max(-4.2 * dt, Math.min(4.2 * dt, yaw * dt * 13))
      steering = ease(steering, Math.max(-0.45, Math.min(0.45, yaw)), 11, dt)
      const desired = Math.min(5.2, 0.65 + path.length * 0.56) * Math.max(0.025, Math.cos(yaw))
      brake = desired < speed - 0.25
      speed = ease(speed, desired, brake ? 9 : 4, dt)
      const f = Math.min(speed / distance(pos, next), 1 / dt)
      vel.x = (next.x - pos.x) * f
      vel.z = (next.z - pos.z) * f
      pos.x += vel.x * dt
      pos.z += vel.z * dt
    } else {
      const v = Math.abs(speed)
      brake = hand || speed * throttle < -0.08
      steering = ease(steering, turn * (0.63 - 0.31 * Math.min(v / 7, 1)), 12, dt)
      if (throttle) speed += dt * throttle * (brake ? 11 : throttle > 0 ? 5.9 : 3.7)
      speed *= Math.exp(-dt * (hand ? 2.55 : throttle ? 0.32 + 0.05 * v : 1.56))
      speed = Math.max(-3.45, Math.min(8.3, speed))
      if (!throttle && Math.abs(speed) < 0.035) speed = 0
      const yaw = ((speed * Math.tan(steering)) / 0.84) * (hand ? 1.68 : 1)
      angle += yaw * dt
      slip = ease(slip, -yaw * v * (hand ? 0.42 : 0.063), hand ? 3 : 8, dt)
      drift = v > 1.75 && (hand || Math.abs(slip) > 0.81)
      const s = Math.sin(angle),
        c = Math.cos(angle)
      vel.x = s * speed + c * slip
      vel.z = c * speed - s * slip
      const x = pos.x + vel.x * dt,
        z = pos.z + vel.z * dt
      const valid = (u: number, w: number) => [-0.32, 0, 0.32].every((k) => clear(u + k * s, w + k * c))
      if (valid(x, z)) {
        pos.x = x
        pos.z = z
      } else {
        impact = v
        slip = 0
        if (valid(x, pos.z)) {
          pos.x = x
          speed *= 0.85
        } else if (valid(pos.x, z)) {
          pos.z = z
          speed *= 0.85
        } else if (!valid(pos.x, pos.z) && clear(x, z)) {
          pos.x = x
          pos.z = z
        } else speed *= -0.2
      }
    }
    roll += (speed * dt) / 0.147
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
    clear,
    blocks,
    addObstacles,
    get angle() {
      return angle
    },
    get target() {
      return target
    },
    get path() {
      return path
    },
    get speed() {
      return speed
    },
    get steering() {
      return steering
    },
    get brake() {
      return brake
    },
    get drift() {
      return drift
    },
    get roll() {
      return roll
    },
    get impact() {
      return impact
    },
    get remaining() {
      return path.reduce((n, p, i) => n + distance(i ? path[i - 1] : pos, p), 0)
    },
    bump(amount: number) {
      speed *= Math.max(0.38, 1 - amount)
    },
  }
}
export type Driver = ReturnType<typeof driving>
