export type Point = { x: number; z: number }
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
export const tau = Math.PI * 2
export const spawn = 0.31
export const river = (z: number) => -2.78 + 0.38 * Math.cos(z * 0.94)
export const road = (t: number, zone = 0) => ({
  x: 18 * zone + (zone ? 5.36 : 6.92) * Math.sin(t),
  z: (zone ? 4.5 : Math.cos(t) < 0 ? 3.84 : 4.58) * Math.cos(t),
})
export const bridgeHeight = (x: number, z: number) =>
  z > 2.9 ? Math.max(0, 0.29 * (1 - ((x + 3) / 1.7) ** 2)) : 0
export const incline = (x: number, z: number) =>
  x <= -11.1 ? Math.max(0, Math.min(1, (z - 1.1) / 2.6)) * 0.74 : 0
export function lane(x: number, z: number) {
  const zone = Math.abs(x) > 11 ? Math.sign(x) : 0
  const ring =
    Math.abs(
      Math.hypot((x - 18 * zone) / (zone ? 5.36 : 6.92), z / (zone ? 4.5 : z < 0 ? 3.84 : 4.58)) - 1,
    ) * (zone ? 4.9 : 5.1)
  return Math.min(ring, Math.hypot(Math.max(0, 6.92 - Math.abs(x), Math.abs(x) - 12.64), z))
}
export const ground = (x: number, z: number) => {
  if (Math.abs(x) > 7.03 && Math.abs(x) < 12.6 && Math.abs(z) < 0.83) return 0.063
  const deck = bridgeHeight(x, z)
  if (x >= -4.73 && x <= -1.28 && Math.abs(z - 4.58 * Math.sqrt(1 - (x / 6.92) ** 2)) < 1.02)
    return 0.134 + deck
  return incline(x, z) + (lane(x, z) < 0.92 ? 0.055 : 0.014)
}
export const places = [
  {
    id: 'about',
    name: 'Nepal',
    district: 'Kathmandu',
    x: -5.35,
    z: -0.3,
    h: 4.2,
    t: 4.5,
    zone: 0,
    icon: 'mountain',
  },
  {
    id: 'education',
    name: 'Campus',
    district: 'University Green',
    x: 1.45,
    z: -1.65,
    h: 3.07,
    t: 2.98,
    zone: 0,
    icon: 'graduation',
  },
  {
    id: 'new-york',
    name: 'New York',
    district: 'Manhattan',
    x: 4.39,
    z: -5.2,
    h: 5.45,
    t: 2.4,
    zone: 0,
    icon: 'city',
  },
  {
    id: 'research',
    name: 'AI lab',
    district: 'Research Park',
    x: 4.5,
    z: 1.05,
    h: 2.92,
    t: 1.25,
    zone: 0,
    icon: 'flask',
  },
  {
    id: 'experience',
    name: 'Software district',
    district: 'Tech Square',
    x: -16,
    z: -1.22,
    h: 2.7,
    t: 2.44,
    zone: -1,
    icon: 'briefcase',
  },
  {
    id: 'skills',
    name: 'Tech hub',
    district: 'Innovation Trail',
    x: 7.97,
    z: -2.39,
    h: 1.8,
    t: 1.96,
    zone: 0,
    icon: 'code',
  },
  {
    id: 'contact',
    name: 'Relay',
    district: 'Riverbank',
    x: -6.3,
    z: 3.72,
    h: 2.15,
    t: 5.32,
    zone: 0,
    icon: 'mail',
  },
  {
    id: 'namaste',
    name: 'Momo stop',
    district: 'Old Town',
    x: -20,
    z: -1.32,
    h: 1.86,
    t: 4.09,
    zone: -1,
    icon: 'coffee',
  },
  {
    id: 'leadership',
    name: 'Student Council',
    district: 'Arkansas Tech',
    x: 16.22,
    z: -1.36,
    h: 2.45,
    t: 3.68,
    zone: 1,
    icon: 'people',
  },
  {
    id: 'cv',
    name: 'Library',
    district: 'Campus Library',
    x: 19.66,
    z: -1.48,
    h: 2.64,
    t: 2.56,
    zone: 1,
    icon: 'file',
  },
  {
    id: 'research/aquascan',
    name: 'Aquarium',
    district: 'Lakeside',
    x: 19.9,
    z: 1.7,
    h: 1.75,
    t: 0.79,
    zone: 1,
    icon: 'fish',
  },
  {
    id: 'research/shrimp-counting',
    name: 'Shrimp station',
    district: 'Aquaculture Center',
    x: 15.86,
    z: 1.65,
    h: 1.4,
    t: 5.68,
    zone: 1,
    icon: 'flask',
  },
  {
    id: 'outlook',
    name: 'Lookout',
    district: 'Himalayan Pass',
    x: -19.9,
    z: 5.82,
    h: 1.82,
    t: 5.91,
    zone: -1,
    icon: 'mountain',
  },
  {
    id: 'tea',
    name: 'Tea house',
    district: 'Village Trail',
    x: -16.3,
    z: 2,
    h: 2.02,
    t: 0.55,
    zone: -1,
    icon: 'coffee',
  },
  {
    id: 'gym',
    name: 'Gym',
    district: 'Recreation Park',
    x: -20.7,
    z: 1.54,
    h: 1.6,
    t: 5.24,
    zone: -1,
    icon: 'gym',
  },
  {
    id: 'home',
    name: 'Home',
    district: 'Riverside',
    x: 1.51,
    z: 2.21,
    h: 1.86,
    t: spawn,
    zone: 0,
    icon: 'home',
  },
]
export type Place = (typeof places)[number]
export const stopAt = (p: Place) => road(p.t, p.zone)
export function closest(p: Point) {
  return places.reduce((a, b) => (distance(p, stopAt(a)) < distance(p, stopAt(b)) ? a : b))
}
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
for (const s of [0, -1, 1]) {
  const start = nodes.length
  for (let j = 0; j < 96; j++) node(road((j * tau) / 96, s))
  for (let j = 0; j < 96; j++) link(start + j, start + ((j + 1) % 96))
  if (s) {
    let prev = s > 0 ? 24 : 72
    for (let j = 1; j <= 16; j++) {
      const next = j === 16 ? start + (s > 0 ? 72 : 24) : node({ x: s * (6.92 + (5.72 * j) / 16), z: 0 })
      link(prev, next)
      prev = next
    }
  }
}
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
