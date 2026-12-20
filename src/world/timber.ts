import { Batch, pi } from './kit'

// Drooping, staggered skirts with individual sprays around the sunlit tips.
export function fir(b: Batch, x: number, z: number, h: number, rnd: () => number) {
  const lean = (rnd() - 0.5) * 0.095
  for (let j = 0; j < 6; j++) {
    const y = 0.22 + j * 0.124,
      radius = (0.218 - 0.024 * j) * (0.91 + 0.18 * rnd())
    const at = (angle: number, r: number, v: number) => [
      x + h * (lean * v + r * Math.cos(angle)),
      h * v,
      z + h * r * Math.sin(angle),
    ]
    const top = at(0, 0, Math.min(1.14, y + 0.4 - j * 0.022))
    const tips = Array.from({ length: 18 }, (_, i) => {
      const a = (i * pi) / 9 + j * 1.71
      return at(a, radius * (i % 2 ? 0.61 : 0.82 + rnd() * 0.35), y + (i % 2 ? 0.087 : 0.05 * rnd()))
    })
    for (let i = 0; i < 18; i++) {
      const a = tips[i],
        c = tips[(i + 1) % 18]
      const shade = ['#344738', '#354a33', '#506337', '#6d7c47'][
        Math.min(3, Math.floor(j * 0.41 + rnd() * 1.27))
      ]
      b.tri(top, c, a, shade)
      if (i % 2 === 0)
        b.tri(a, c, at((i * pi) / 9 + j * 1.71 - 0.25, radius * 0.7, y + 0.047), '#344738')
    }
  }
}

// Split open crowns, secondary forks and small clusters of leaves around each bough.
export function cottonwood(
  wood: Batch,
  leaf: Batch,
  blossom: Batch,
  x: number,
  z: number,
  base: number,
  h: number,
  shade: string,
  rnd: () => number,
) {
  const bark = '#58372a',
    twig = '#795337',
    lean = rnd() * 0.136 - 0.068
  const at = (a: number, r: number, y: number) => [
    x + h * (r * Math.cos(a) + lean * y),
    base + y * h,
    z + h * r * Math.sin(a),
  ]
  wood.tube(x, base + h * 0.23, z, h * 0.054, h * 0.48, bark, h * 0.031, 8)
  wood.beam([x, base + h * 0.43, z], at(0, 0, 0.95), 0.046 * h, bark)
  for (let j = 0; j < 8; j++) {
    const a = j * 2.4 + x,
      rad = 0.32 - j * 0.022 + rnd() * 0.082,
      y = 0.65 + 0.064 * j + rnd() * 0.075
    const fork = at(a - 0.17, rad * 0.59, y - 0.14)
    const origin = at(a, 0, 0.43 + 0.042 * j)
    origin[0] -= h * lean * 0.43 * (1 - j / 8)
    wood.beam(origin, fork, h * 0.03, bark)
    if (j % 2) wood.beam([x, base + h * 0.14, z], at(a, 0.13, -0.018), h * 0.041, bark)
    for (const side of [-1, 1]) {
      const tip = at(a + side * 0.36, rad, y + rnd() * 0.084),
        [u, v, w] = tip
      wood.beam(fork, tip, h * 0.018, twig)
      wood.beam(tip, [u + h * 0.08 * side, v + h * 0.085, w - 0.021], h * 0.009, twig)
      const size = h * (0.132 + rnd() * 0.094)
      leaf.ball(u, v, w, size, size * 0.81, size * 0.93, shade)
      for (let k = 0; k < 10; k++) {
        const angle = a + k * 2.4,
          r = size * (0.65 + 0.45 * rnd())
        const dx = u + r * Math.cos(angle),
          dy = v + size * (rnd() - 0.36),
          dz = w + r * Math.sin(angle)
        if (k % 6 === 0) leaf.ball(dx, dy, dz, size * 0.47, size * 0.45, size * 0.55, shade)
        const l = size * 0.39
        leaf.tri([dx - l, dy, dz], [dx + l, dy + l * 0.37, dz + l], [dx, dy + l, dz - l], shade)
        if (k === 2)
          blossom.ball(dx, dy, dz, l * 0.67, l * 0.59, l * 0.73, side > 0 ? '#fce2ca' : '#e89a94')
      }
    }
  }
}
