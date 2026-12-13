import {
  ground,
  road,
  spawn,
  river,
  distance,
  places,
  stopAt,
  route,
  lane,
  type Point,
} from './places.ts'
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
export function riding(trees: number[][]) {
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
  // Sample both rails along the same irregular trail edge as the rendered fence.
  const fence: number[][] = []
  for (const zone of [-1, 1])
    for (let i = 3; i <= 30; i++) {
      const a = (i * Math.PI) / 72,
        w = 1.24 * (0.91 + 0.048 * Math.sin(14 * a) + 0.047 * Math.cos(23 * a)),
        p = road(a, zone)
      fence.push([p.x + w * Math.sin(a), p.z + w * Math.cos(a), 0.046])
    }
  addObstacles([...fixedBlocks, ...trees, ...fence])
  const pos = road(spawn),
    vel = { x: 0, z: 0 },
    pad = { x: 0, z: 0 }
  const keys = new Set<string>()
  let angle = -1.24,
    target = '',
    path: Point[] = [],
    speed = 0,
    turnRate = 0,
    jumpTime = 0,
    cooldown = 0,
    landing = 0,
    blocked = false,
    distanceRun = 0
  function clear(x: number, z: number) {
    const side = Math.sign(x),
      dx = x - 18 * side
    if (
      Math.abs(x) > 7.3 &&
      Math.abs(x) < 12.3 &&
      (Math.abs(z) < 1.02 || (Math.abs(x) > 7.89 && Math.abs(x) < 11.52))
    )
      return Math.abs(z) < 0.65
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
    pad.x = pad.z = vel.x = vel.z = speed = turnRate = jumpTime = cooldown = landing = 0
    blocked = false
    path = []
    target = ''
  }
  function reset() {
    stop()
    Object.assign(pos, road(spawn))
    angle = -1.24
    distanceRun = 0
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
    const turn = Math.max(
      -1,
      Math.min(1, pressed('a', 'arrowleft') - pressed('d', 'arrowright') - pad.x),
    )
    const throttle = Math.max(
      -1,
      Math.min(1, pressed('w', 'arrowup') - pressed('s', 'arrowdown') - pad.z),
    )
    const leap = keys.has(' ')
    if (turn || throttle || leap) {
      path.length = 0
      target = ''
    }
    cooldown = Math.max(0, cooldown - dt)
    landing = Math.max(0, landing - dt * 4.8)
    if (leap) {
      keys.delete(' ')
      if (!cooldown) {
        jumpTime = 0.74
        cooldown = 1.1
      }
    }
    if (jumpTime) {
      jumpTime = Math.max(0, jumpTime - dt)
      if (!jumpTime) landing = 1
    }
    let desired = throttle > 0 ? throttle * (keys.has('shift') ? 4.84 : 2.53) : throttle * 0.56
    let rate = turn * (2.32 - 0.21 * Math.abs(speed))
    if (path.length) {
      while (path.length && distance(pos, path[0]) < (path.length === 1 ? 0.083 : 0.24)) path.shift()
      if (!path.length) {
        const result = target
        stop()
        return result
      }
      const next = path.length > 1 && distance(pos, path[0]) < 0.35 ? path[1] : path[0]
      const yaw = angleDiff(Math.atan2(next.x - pos.x, next.z - pos.z) - angle)
      rate = Math.max(-3.3, Math.min(3.3, yaw * 14))
      desired = Math.min(3.82, 0.21 + path.length * 0.51) * Math.max(0, Math.cos(yaw))
      if (Math.abs(yaw) > 0.9) speed *= Math.exp(-17 * dt)
    }
    turnRate = ease(turnRate, rate, path.length ? 26 : 10, dt)
    const nextAngle = angle + turnRate * dt * (jumpTime ? 0.35 : 1)
    const sn = Math.sin(nextAngle),
      cs = Math.cos(nextAngle)
    const rise =
      ground(pos.x + sn * 0.32, pos.z + cs * 0.32) - ground(pos.x - sn * 0.32, pos.z - cs * 0.32)
    if (desired > 0) desired *= 1 - Math.max(0, Math.min(0.28, rise))
    const k = Math.abs(desired) < Math.abs(speed) || speed * desired < 0 ? 6 : path.length ? 5 : 2.15
    speed = ease(speed, desired, k, dt)
    if (Math.abs(speed) < 0.016 && !desired) speed = 0
    const x = pos.x + sn * speed * dt,
      z = pos.z + cs * speed * dt
    const valid = (u: number, v: number) =>
      clear(u, v) && clear(u + 0.354 * sn, v + 0.354 * cs) && clear(u - 0.253 * sn, v - 0.253 * cs)
    blocked = false
    if (valid(x, z)) {
      angle = nextAngle
      pos.x = x
      pos.z = z
    } else {
      blocked = true
      if (
        valid(pos.x, pos.z) ||
        !clear(pos.x + Math.sin(angle) * 0.354, pos.z + Math.cos(angle) * 0.354)
      )
        angle = nextAngle
      if (clear(x, z) && (!valid(pos.x, pos.z) || speed < 0)) {
        pos.x = x
        pos.z = z
      } else speed = 0
    }
    distanceRun += speed * dt
    vel.x = speed * Math.sin(angle)
    vel.z = speed * Math.cos(angle)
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
    get turnRate() {
      return turnRate
    },
    get progress() {
      return distanceRun
    },
    get landing() {
      return landing
    },
    get jump() {
      return 4 * (jumpTime / 0.74) * (1 - jumpTime / 0.74)
    },
    get blocked() {
      return blocked
    },
    get gait() {
      const v = Math.abs(speed)
      return jumpTime
        ? 'Jump'
        : v < 0.04 && Math.abs(turnRate) < 0.18
          ? 'Rest'
          : v < 1
            ? 'Walk'
            : v < 1.96
              ? 'Trot'
              : v < 3.35
                ? 'Canter'
                : 'Gallop'
    },
    get remaining() {
      return path.reduce((n, p, i) => n + distance(i ? path[i - 1] : pos, p), 0)
    },
    nudge(mass: number) {
      if (!target) speed *= 1 - Math.min(0.24, mass * 0.008)
    },
  }
}
export type Rider = ReturnType<typeof riding>
