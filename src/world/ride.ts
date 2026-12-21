import {
  ground,
  inland,
  signposts,
  camp,
  trees as groves,
  fences,
  onBridge,
  spawn,
  river,
  distance,
  places,
  stopAt,
  route,
  type Point,
} from './places.ts'
export const angleDiff = (d: number) => Math.atan2(Math.sin(d), Math.cos(d))
const ease = (v: number, to: number, k: number, dt: number) => v + (to - v) * (1 - Math.exp(-k * dt))
// Half-extents for walls and circles for trunks. These dimensions also drive construction.
export const fixedBlocks = places.map((p) => [
  p.x,
  p.z,
  ...(p.rotation % Math.PI ? [p.d, p.w] : [p.w, p.d]),
])
const [, temple, school, city] = places
// Courtyard walls, outbuildings and freestanding flag bases.
fixedBlocks.push(
  [camp.x + 1.3, camp.z + 1.1, 0.86, 0.62],
  [camp.x - 1, camp.z + 1.3, 0.32],
  [-5.79, -1.435, 0.053],
  [-1.56, -1.61, 0.065],
  [1.15, temple.z + 1.85, 0.243, 0.059],
  [-1.75, temple.z + 1.94, 0.064],
  [school.x - 1.8, -2.24, 0.064],
  [city.x - 2.03, city.z + 1.47, 0.064],
)
for (const side of [-1, 1])
  fixedBlocks.push([side * 2.64, temple.z - 0.37, 0.8, 0.79], [side * 2.78, temple.z + 1.01, 0.94, 0.1])
for (const [x, z] of signposts) fixedBlocks.push([x, z, 0.062])
for (const [x, z, a, b] of fences) {
  const n = Math.ceil(Math.hypot(a - x, b - z) / 0.13)
  for (let i = 0; i <= n; i++) fixedBlocks.push([x + ((a - x) * i) / n, z + ((b - z) * i) / n, 0.047])
}
export function riding(trees: number[][]) {
  const blocks: number[][] = [],
    cells = new Map<number, number[][]>()
  const key = (x: number, z: number) => Math.floor(x / 3) * 32 + Math.floor(z / 3)
  function addObstacles(list: number[][]) {
    for (const obstacle of list) {
      const [x, z, r] = obstacle
      blocks.push(obstacle)
      const radius = Math.max(r, obstacle[3] ?? 0) + 0.48
      for (let i = Math.floor((x - radius) / 3); i <= Math.floor((x + radius) / 3); i++)
        for (let j = Math.floor((z - radius) / 3); j <= Math.floor((z + radius) / 3); j++) {
          const id = i * 32 + j
          if (!cells.has(id)) cells.set(id, [])
          cells.get(id)!.push(obstacle)
        }
    }
  }
  addObstacles([...fixedBlocks, ...groves, ...trees])
  const pos = { ...spawn },
    vel = { x: 0, z: 0 },
    pad = { x: 0, z: 0, continuous: false, sprint: false }
  const keys = new Set<string>()
  let angle = Math.PI,
    target = '',
    path: Point[] = [],
    speed = 0,
    turnRate = 0,
    jumpTime = 0,
    cooldown = 0,
    landing = 0,
    blocked = false,
    distanceRun = 0
  let guided = false,
    jammed = 0
  const safe = { ...pos }
  function clear(x: number, z: number, r = 0.158) {
    if (!inland(x, z) || (Math.abs(x - river(z)) < 0.96 + r && !onBridge(x, z))) return false
    const list = cells.get(key(x, z))
    if (list)
      for (const [a, b, w, h] of list) {
        if (h) {
          if (Math.max(0, Math.abs(a - x) - w) ** 2 + Math.max(0, Math.abs(b - z) - h) ** 2 < r * r)
            return false
        } else if ((x - a) ** 2 + (z - b) ** 2 < (r + w) ** 2) return false
      }
    return true
  }
  function pause() {
    pad.sprint = false
    keys.clear()
    pad.x = pad.z = vel.x = vel.z = speed = turnRate = 0
  }
  function stop() {
    pad.sprint = false
    keys.clear()
    pad.x = pad.z = vel.x = vel.z = speed = turnRate = jumpTime = cooldown = landing = 0
    guided = false
    jammed = 0
    blocked = false
    path = []
    target = ''
  }
  function reset() {
    stop()
    Object.assign(pos, spawn)
    Object.assign(safe, pos)
    angle = Math.PI
    distanceRun = 0
  }
  function go(id: string, quick = false, guide = false) {
    const p = places.find((p) => p.id === id)
    if (!p) return
    stop()
    if (quick) {
      Object.assign(pos, stopAt(p))
      Object.assign(safe, pos)
      angle = Math.atan2(p.x - pos.x, p.z - pos.z)
      return
    }
    guided = guide
    target = id
    path = directions(stopAt(p))
  }
  function directions(end: Point) {
    const path = route(pos, end)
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
              k = Math.round(x / 0.28) * 256 + Math.round(z / 0.28)
            if (!seen.has(k) && clear(x, z, 0.475)) {
              seen.add(k)
              open.push({ x, z, parent: i })
            }
          }
      }
    }
    return path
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
    if (!guided && (turn || throttle || leap)) {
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
    let desired =
      throttle > 0
        ? throttle * (keys.has('shift') || pad.sprint || (pad.continuous && pad.z < 0) ? 3.97 : 2.49)
        : throttle * 0.55
    let rate = turn * (2.32 - 0.21 * Math.abs(speed))
    if (guided && target) {
      const end = stopAt(places.find((p) => p.id === target)!)
      if (distance(pos, end) < 0.65) {
        const result = target
        stop()
        return result
      }
      if (!path.length || distance(pos, path[0]) > 1.1) path = directions(end)
      while (path.length > 1 && distance(pos, path[0]) < 0.52) path.shift()
    }
    if (path.length && !guided) {
      while (path.length && distance(pos, path[0]) < (path.length === 1 ? 0.083 : 0.24)) path.shift()
      if (!path.length) {
        const p = places.find((p) => p.id === target)!
        const yaw = angleDiff(Math.atan2(p.x - pos.x, p.z - pos.z) - angle)
        if (Math.abs(yaw) > 0.025) {
          path.push(stopAt(p))
          speed = vel.x = vel.z = 0
          turnRate = Math.max(-3.3, Math.min(3.3, yaw * 10))
          angle += turnRate * dt
          return ''
        }
        const result = target
        stop()
        return result
      }
      const next = path[0]
      const yaw = angleDiff(Math.atan2(next.x - pos.x, next.z - pos.z) - angle)
      rate = Math.max(-3.3, Math.min(3.3, yaw * 14))
      desired = Math.min(3.82, 0.21 + path.length * 0.51) * Math.max(0, Math.cos(yaw))
      if (path.length > 1) {
        const a = path[0],
          b = path[1],
          bend = Math.abs(angleDiff(Math.atan2(b.x - a.x, b.z - a.z) - angle))
        if (bend > 1.05) desired = Math.min(desired, 1)
      }
      if (Math.abs(yaw) > 0.9) speed *= Math.exp(-17 * dt)
    }
    turnRate = ease(turnRate, rate, path.length && !guided ? 26 : 10, dt)
    const nextAngle = angle + turnRate * dt * (jumpTime ? 0.35 : 1)
    const sn = Math.sin(nextAngle),
      cs = Math.cos(nextAngle)
    const rise =
      ground(pos.x + sn * 0.32, pos.z + cs * 0.32) - ground(pos.x - sn * 0.32, pos.z - cs * 0.32)
    if (desired > 0) desired *= 1 - Math.max(0, Math.min(0.28, rise))
    const k =
      Math.abs(desired) < Math.abs(speed) || speed * desired < 0 ? 6 : path.length && !guided ? 5 : 2.5
    speed = ease(speed, desired, k, dt)
    if (Math.abs(speed) < 0.016 && !desired) speed = 0
    const ox = pos.x,
      oz = pos.z
    // Four overlapping samples form the mount capsule. Fixed 100 Hz substeps cap travel at 4 cm.
    function valid(x: number, z: number, yaw: number) {
      const u = Math.sin(yaw),
        v = Math.cos(yaw)
      return (
        clear(x, z) &&
        clear(x + 0.19 * u, z + 0.19 * v) &&
        clear(x + 0.35 * u, z + 0.35 * v, 0.115) &&
        clear(x - 0.24 * u, z - 0.24 * v)
      )
    }
    blocked = false
    if (valid(ox, oz, nextAngle)) angle = nextAngle
    else if (rate) {
      // Pivot about a planted forefoot or hindfoot when a central turn would sweep into a wall.
      for (const pivot of [0.35, -0.24, 0.19]) {
        const x = ox + pivot * (Math.sin(angle) - sn),
          z = oz + pivot * (Math.cos(angle) - cs)
        if (valid(x, z, nextAngle)) {
          pos.x = x
          pos.z = z
          angle = nextAngle
          break
        }
      }
    }
    if (speed) {
      let moved = false
      for (const slip of [0, 0.34, -0.34, 0.76, -0.76, 1.22, -1.22, 1.56, -1.56]) {
        const dist = speed * dt * (1 - Math.abs(slip) * 0.45)
        const x = pos.x + Math.sin(angle + slip) * dist,
          z = pos.z + Math.cos(angle + slip) * dist
        if (!valid(x, z, angle)) continue
        pos.x = x
        pos.z = z
        moved = true
        if (slip) {
          blocked = true
          speed *= Math.exp(-dt * 3)
        }
        break
      }
      if (!moved) {
        speed = 0
        blocked = true
      }
    }
    const traveled = Math.hypot(pos.x - ox, pos.z - oz)
    if (!blocked && distance(safe, pos) > 0.72) {
      safe.x = ox
      safe.z = oz
    }
    jammed = blocked && traveled < dt * 0.12 ? jammed + dt : 0
    if (jammed > 0.65) {
      if (valid(safe.x, safe.z, angle) && distance(pos, safe) < 1.55) Object.assign(pos, safe)
      if (target && !guided) go(target)
      jammed = 0
    }
    distanceRun += traveled * Math.sign(speed)
    vel.x = (pos.x - ox) / dt
    vel.z = (pos.z - oz) / dt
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
    pause,
    get guided() {
      return guided
    },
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
