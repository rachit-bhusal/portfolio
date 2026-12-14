export type Point = { x: number; z: number }
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
export const tau = Math.PI * 2
export const spawn = { x: 0, z: 0 }
export const road = (i: number) => ({
  x: 15 * Math.sin((i * tau) / 96),
  z: -12 * Math.cos((i * tau) / 96),
})
export const river = (z: number) => 8.5 + 0.16 * Math.sin(z * 0.66)
export const crossing = (x: number) => 12 * Math.sqrt(Math.max(0, 1 - (x / 15) ** 2))
export const onBridge = (x: number, z: number) =>
  Math.abs(x - 8.5) < 1.87 && (Math.abs(z) < 1.15 || Math.abs(Math.abs(z) - crossing(x)) < 1.24)
export const incline = (_x: number, z: number) => {
  const t = Math.min(1, Math.max(0, (-z - 4) / 6))
  return 0.86 * t * t * (3 - 2 * t)
}
export const ground = (x: number, z: number) =>
  0.055 + incline(x, z) + (onBridge(x, z) ? 0.11 * Math.max(0, 1 - ((x - 8.5) / 1.87) ** 2) : 0)
function place(
  id: string,
  name: string,
  district: string,
  t: number,
  x: number,
  z: number,
  h: number,
  icon: string,
  w: number,
  d: number,
  rotation = 0,
) {
  return { id, name, district, t, x, z, h: h + incline(x, z), icon, w, d, rotation }
}
const east = -Math.PI / 2,
  west = -east,
  south = Math.PI
export const places = [
  place('about', 'Nepal', 'Kathmandu', 0, 0, -15, 4.6, 'mountain', 1.23, 1.23),
  place('education', 'Campus', 'University Green', 24, 18, 0, 2.95, 'graduation', 2, 0.86, east),
  place('new-york', 'New York', 'Conference Quay', 13, 13.2, -10.7, 4.6, 'city', 1.8, 1.12),
  place('research', 'AI lab', 'Research Park', 48, 0, 15, 3.4, 'flask', 1.43, 1.43, south),
  place(
    'experience',
    'Software district',
    'Engineering Row',
    72,
    -18,
    0,
    2.78,
    'briefcase',
    2.05,
    1,
    west,
  ),
  place('skills', 'Tech hub', 'Developer Studio', 78, -16.5, -5.6, 1.95, 'code', 1.05, 0.66, west),
  place('contact', 'Post office', 'Pine Valley', 61, -13, 10, 2.17, 'mail', 0.81, 0.68, south),
  place('namaste', 'Momo stop', 'Old Town', 5, 5, -14, 1.93, 'coffee', 0.81, 0.7),
  place('leadership', 'Student Council', 'Arkansas Tech', 30, 16.5, 5.8, 2.3, 'people', 1.05, 0.8, east),
  place('cv', 'Library', 'Campus Library', 18, 16.5, -5.6, 2.55, 'file', 1.06, 0.77, east),
  place(
    'research/aquascan',
    'Aquarium',
    'Aquaculture Center',
    43,
    5.1,
    14,
    1.82,
    'fish',
    1.15,
    0.62,
    south,
  ),
  place(
    'research/shrimp-counting',
    'Shrimp station',
    'Aquaculture Center',
    53,
    -5.2,
    14,
    1.75,
    'flask',
    1,
    0.62,
    south,
  ),
  place(
    'research/pixelforensics',
    'PixelForensics',
    'Imaging Lab',
    36,
    12.4,
    10.7,
    2,
    'code',
    1,
    0.6,
    south,
  ),
  place(
    'research/snn-compression',
    'Neural signals',
    'Signal Lab',
    57,
    -9.7,
    12.35,
    1.95,
    'code',
    1,
    0.6,
    south,
  ),
  place('outlook', 'Lookout', 'Himalayan Pass', 85, -11.4, -11.8, 2, 'mountain', 0.65, 0.46),
  place('tea', 'Tea house', 'Village Trail', 91, -5, -14, 1.93, 'coffee', 0.81, 0.7),
  place('gym', 'Gym', 'Recreation Park', 66, -16.6, 5.85, 1.75, 'gym', 1, 0.52, west),
  place('home', 'Home', 'Welcome Meadow', -1, -1.65, -2.45, 1.75, 'home', 0.071, 0.071),
]
export type Place = (typeof places)[number]
export const stopAt = (p: Place) => (p.t === -1 ? spawn : road(p.t))
export const proximity = (p: Place, a: Point) =>
  Math.min(distance(a, stopAt(p)), Math.max(0, distance(a, p) - Math.min(p.d, p.w)))
export function closest(a: Point) {
  return places.reduce((p, q) => (proximity(p, a) < proximity(q, a) ? p : q))
}
export const groves = [
  [-6, -5],
  [-10, 3.8],
  [5.4, 5.2],
  [11.6, -3.2],
  [-5, 7.35],
  [5.3, -7],
  [11.6, 3.3],
  [-13.5, -10],
  [-18, 8.3],
  [17, 8],
  [3, 16.5],
  [-8, -15.5],
  [16, -8.1],
  [-19, -4],
]
export const trees = groves.flatMap(([x, z], i) =>
  [
    [x, z, 0.13],
    [x + 0.71, z + 0.52, 0.117],
    [x - 0.62, z + 0.32, 0.1],
  ].slice(0, i % 3 ? 3 : 2),
)
export const fences: number[][] = []
for (const side of [-1, 1]) {
  for (const offset of [-1, 1]) {
    for (const a of [2.6, 10.6]) fences.push([side * a, offset * 1.56, side * (a + 2.45), offset * 1.63])
    fences.push([side * 1.68, offset * 5.1, side * 1.82, offset * 8.3])
  }
}
fences.push(
  [-6.6, -13.05, -8.45, -12.45],
  [2, -13.72, 3.6, -13.52],
  [-10, 6.5, -8.5, 7.7],
  [10.8, -6, 11.9, -4.85],
)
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
for (let j = 0; j < 192; j++) node(road(j / 2))
for (let j = 0; j < 192; j++) link(j, (j + 1) % 192)
tracks.push([...nodes, nodes[0]])
const hub = node(spawn)
for (const i of [0, 24, 48, 72]) {
  let prev = hub
  const path = [spawn],
    end = road(i)
  for (let n = 1; n <= 32; n++) {
    const k = n === 32 ? 2 * i : node({ x: (end.x * n) / 32, z: (end.z * n) / 32 })
    link(prev, k)
    path.push(nodes[k])
    prev = k
  }
  tracks.push(path)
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
