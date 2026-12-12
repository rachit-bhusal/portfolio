export const places = [
  { id: 'about', name: 'Nepal', x: -5.35, z: -0.3, h: 4.2, t: 4.72, icon: 'mountain' },
  { id: 'education', name: 'Campus', x: 1.45, z: -1.65, h: 3.07, t: 2.9, icon: 'graduation' },
  { id: 'awards', name: 'New York', x: 4.39, z: -5.2, h: 5.45, t: 2.4, icon: 'trophy' },
  { id: 'research', name: 'AI lab', x: 4.5, z: 1.05, h: 2.8, t: 1.2, icon: 'flask' },
  { id: 'experience', name: 'Work', x: -0.34, z: 1.1, h: 2.1, t: 0.04, icon: 'briefcase' },
  { id: 'skills', name: 'Tech hub', x: 7.9, z: -2.45, h: 1.8, t: 1.97, icon: 'code' },
  { id: 'contact', name: 'Relay', x: -6.3, z: 3.72, h: 1.95, t: 5.32, icon: 'mail' },
  { id: 'namaste', name: 'Momo shop', x: -8.1, z: -0.65, h: 1.6, t: 4.64, icon: 'coffee' },
]
export const road = (t: number) => ({
  x: 6.92 * Math.sin(t),
  z: (Math.cos(t) < 0 ? 3.84 : 4.58) * Math.cos(t),
})
export const spawn = 0.31
export const river = (z: number) => -2.78 + 0.38 * Math.cos(z * 0.94)
export type Point = { x: number; z: number }
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
export const bridgeHeight = (x: number, z: number) =>
  z > 2.9 ? Math.max(0, 0.29 * (1 - ((x + 3) / 1.7) ** 2)) : 0
