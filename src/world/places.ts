export type Point = { x: number; z: number }
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
export const tau = Math.PI * 2
export const spawn = { x: 0, z: 0 }
export const riverX = 6.2
export const river = (z: number) => riverX + 0.16 * Math.sin(z * 0.66)
export const bridges = [-6.6, 0, 5.4]
export const onBridge = (x: number, z: number) =>
  Math.abs(x - riverX) < 1.87 && bridges.some((v) => Math.abs(z - v) < 1.15)
// The atlas, riding bounds and fringe trees share the same uneven ridgeline.
function radius(a: number) {
  return (
    (1 + 0.048 * Math.sin(5 * a) + 0.036 * Math.cos(7 * a) + 0.065 * Math.sin(a * 3)) /
    Math.pow(Math.pow(Math.sin(a), 4) + Math.pow(Math.cos(a), 4), 0.25)
  )
}
export function ridge(a: number) {
  const r = radius(a)
  return { x: 16.5 * r * Math.sin(a), z: 13.65 * r * Math.cos(a) }
}
export function inland(x: number, z: number) {
  return Math.hypot(x / 16.5, z / 13.65) < radius(Math.atan2(x / 16.5, z / 13.65)) - 0.027
}
export const incline = (x: number, z: number) => {
  // Reach the plateau at the southern rail of the upper bridge.
  const bank = Math.max(0, Math.min(1, (5 - Math.abs(x - riverX)) / 2))
  const t = Math.min(1, Math.max(0, (-z - 3.6) / (2.65 - 0.81 * bank)))
  return 0.86 * t * t * (3 - 2 * t)
}
export const ground = (x: number, z: number) =>
  0.064 + incline(x, z) + (onBridge(x, z) ? 0.11 * Math.max(0, 1 - ((x - riverX) / 1.87) ** 2) : 0)
function place(
  id: string,
  name: string,
  district: string,
  stop: Point,
  x: number,
  z: number,
  h: number,
  icon: string,
  w: number,
  d: number,
  rotation = 0,
) {
  return { id, name, district, stop, x, z, h: h + incline(x, z), icon, w, d, rotation }
}
const east = -Math.PI / 2,
  south = Math.PI
export const places = [
  place('home', 'Home Stable', 'Welcome', spawn, -3.8, -3.12, 2.7, 'home', 1.87, 1.22),
  place('about', 'Nepal', 'Kathmandu', { x: 0, z: -7.8 }, 0, -10.8, 4.36, 'mountain', 1.42, 1.62),
  place(
    'education',
    'Arkansas Tech University',
    'University Green',
    { x: 10.1, z: 0 },
    13.1,
    0,
    2.95,
    'graduation',
    2,
    0.86,
    east,
  ),
  place(
    'experience',
    'New York',
    'Professional Experience',
    { x: 8.5, z: bridges[0] },
    10.43,
    -9.38,
    3.3,
    'city',
    1.8,
    1.12,
  ),
  place(
    'research',
    'Research Center',
    'Research & Innovation',
    { x: 0, z: 7.3 },
    0,
    10.3,
    2.68,
    'flask',
    2.13,
    1.17,
    south,
  ),
]
export const prompts: Record<string, string> = {
  home: 'Welcome to My World',
  about: 'Discover My Story',
  education: 'Explore My Education',
  experience: 'View My Professional Journey',
  research: 'Explore My Research',
}
export type Place = (typeof places)[number]
export const stopAt = (p: Place) => p.stop
export const proximity = (p: Place, a: Point) =>
  Math.min(distance(a, stopAt(p)), Math.max(0, distance(a, p) - Math.min(p.d, p.w)))
export function closest(a: Point) {
  return places.reduce((p, q) => (proximity(p, a) < proximity(q, a) ? p : q))
}
export const groves = [
  [-6, -5],
  [-14.1, 5.9],
  [3.3, 3.5],
  [8.45, -3.2],
  [-5, 8.8],
  [3.5, -9.9],
  [12.5, 3.1],
  [-10.5, -10],
  [-13.3, -4],
  [11, 8],
  [3.9, 11],
  [-6.7, -11.2],
  [14, -6.2],
  [-8.1, 1.9],
  [-12.86, 10.94],
  [1.98, -3.87],
]
// x, z, bearing, sign and scale. Keep each post outside the horse's turning radius.
export const signposts = [
  [1.54, -1.58, -0.38, 'stop', 0.95],
  [-8.15, -1.85, 1.15, 'curve', 0.91],
  [8.72, 1.43, -2.1, 'interstate', 0.93],
  [3.62, 6.96, -1.5, 'route', 0.88],
  [-1.52, 1.59, 0.37, 'stop', 0.86],
  [1.44, -6.12, -0.34, 'junction', 0.8],
  [2.34, 1.32, -1.16, 'bridge', 0.74],
  [8.9, -1.52, -1.12, 'speed', 0.79],
  [-8.64, 3.42, -0.55, 'camp', 0.89],
  [-10.62, -5.95, 0.9, 'route', 0.92],
  [1.66, 5.86, -2.85, 'curve', 0.86],
] as const
export type SignKind = (typeof signposts)[number][3]
export const trees = groves.flatMap(([x, z], i) =>
  [
    [x, z, 0.13],
    [x + 0.71, z + 0.52, 0.117],
    [x - 0.62, z + 0.32, 0.1],
  ].slice(0, i % 3 ? 3 : 2),
)
export const fences = [
  [2.58, 1.4, 4.25, 1.43],
  [-3.72, 1.48, -5.9, 1.29],
  [1.7, -3.5, 1.53, -5.38],
  [-1.69, -4.9, -1.68, -6.45],
  [-1.55, 3.18, -1.7, 5.83],
  [1.56, 2.87, 1.47, 5.61],
  [-6.6, -8.85, -8.45, -8.25],
  [-9.87, 6.48, -8.49, 7.58],
  [11.6, -5.7, 12.42, -4.36],
]
// Each road is sampled into a connected, bidirectional network shared by navigation and the map.
const nodes: Point[] = [],
  adj: number[][] = []
function node(p: Point) {
  adj.push([])
  return nodes.push(p) - 1
}
function link(a: number, b: number) {
  adj[a].push(b)
  adj[b].push(a)
}
export const tracks: Point[][] = []
// Round the bends without moving shared intersections or the ends of a bridge.
function trail(start: Point, end: Point, ...via: number[][]) {
  let line = [start, ...via.map(([x, z]) => ({ x, z })), end]
  const blend = (a: Point, b: Point, t: number) => ({
    x: a.x + (b.x - a.x) * t,
    z: a.z + (b.z - a.z) * t,
  })
  for (let pass = 0; pass < 3; pass++) {
    const curve = [start]
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1],
        b = line[i]
      curve.push(blend(a, b, 0.25), blend(a, b, 0.75))
    }
    curve.push(end)
    line = curve
  }
  const path = [start]
  const junction = (p: Point) => (nodes.includes(p) ? nodes.indexOf(p) : node(p))
  let prev = junction(start)
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i],
      count = Math.ceil(distance(a, b) / 0.32)
    for (let j = 1; j <= count; j++) {
      const p = j === count ? b : blend(a, b, j / count)
      const next = p === end ? junction(end) : node(p)
      link(prev, next)
      path.push(p)
      prev = next
    }
  }
  tracks.push(path)
}
const [, nepal, atu, ny, lab] = places.map((p) => p.stop)
export const fork = { x: 3.37, z: 0 },
  ranch = { x: -9.65, z: 0.16 },
  ford = { x: 8.65, z: bridges[2] }
trail(spawn, nepal, [-0.16, -3], [0.19, -5.43])
trail(spawn, lab, [0.23, 2.53], [-0.26, 5.63])
trail(spawn, fork)
trail(fork, atu)
export const bend = { x: 4.14, z: bridges[0] }
trail(nepal, bend, [2.1, -7.95], [3.48, bridges[0]])
trail(bend, ny)
trail(ny, atu, [10.14, -5.3], [10.78, -3], [9.94, -1.6])
trail(lab, ford, [2.23, 7.41], [3.84, bridges[2]], [5.22, bridges[2]])
trail(ford, atu, [10.42, 5.22], [10.84, 3.91])
trail(spawn, ranch, [-3.82, -0.08], [-6.7, 0.13])
trail(ranch, nepal, [-10.6, -2.86], [-9, -6.91], [-4, -7.23])
export const camp = { x: -10.3, z: 9.2 }
trail(ranch, camp, [-10, 2.8], [-11.93, 4.84], [-11.2, 7.44])
trail(fork, bend, [3.95, -1.61], [4.07, -4.9])
export const nearTrail = (x: number, z: number, r: number) =>
  tracks.some((path) => path.some((p) => (x - p.x) ** 2 + (z - p.z) ** 2 < r * r))
const nearest = (p: Point) =>
  nodes.reduce((a, b, i) => (distance(p, nodes[a]) <= distance(p, b) ? a : i), 0)
export function route(pos: Point, end: Point) {
  const a = nearest(pos),
    b = nearest(end)
  const costs = nodes.map(() => Infinity),
    parents = nodes.map(() => -1),
    open = new Set([a])
  costs[a] = 0
  while (open.size) {
    let k = -1
    for (const v of open) if (k === -1 || costs[v] < costs[k]) k = v
    if (k === b) break
    open.delete(k)
    for (const j of adj[k]) {
      const cost = costs[k] + distance(nodes[k], nodes[j])
      if (cost < costs[j]) {
        costs[j] = cost
        parents[j] = k
        open.add(j)
      }
    }
  }
  const points = [end]
  for (let j = b; j !== -1; j = parents[j]) points.unshift(nodes[j])
  return points
}
