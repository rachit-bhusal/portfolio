import { Batch, pi, timber } from './kit'
// Elevation from the supplied ATU reference. Dimensions are relative to the 516-pixel frontage.
export function campus(b: Batch, x: number, z: number) {
  const stone = '#f6e8c5',
    recess = '#876552',
    brick = '#b76245',
    pane = '#30414a',
    roof = '#a95f43'
  const front = z + 0.766
  function box(u: number, y: number, v: number, w: number, h: number, d: number, c: string) {
    b.box(x + u, y, front + v, w, h, d, c)
  }
  box(0, 0.586, -0.764, 3.88, 1.172, 1.528, brick)
  for (const y of [0.025, 0.36, 0.447, 0.83, 1.112, 1.154]) box(0, y, -0.762, 3.953, 0.05, 1.589, stone)
  box(0, 0.401, -0.736, 3.926, 0.074, 1.56, stone)
  box(0, 0.979, -0.762, 3.898, 0.229, 1.56, stone)
  function window(u: number, y: number, w: number, h: number, depth = 0, arched = false) {
    box(u, y + 0.008, depth + 0.019, w + 0.036, h + 0.024, 0.024, recess)
    box(u, y, depth + 0.034, w + 0.014, h + 0.012, 0.016, stone)
    box(u, y, depth + 0.046, w, h, 0.012, pane)
    box(u, y, depth + 0.056, 0.009, h, 0.012, stone)
    box(u, y + h * 0.21, depth + 0.056, w, 0.012, 0.012, stone)
    box(u, y - h * 0.5, depth + 0.046, w + 0.033, 0.014, 0.05, stone)
    if (arched)
      for (let j = 0; j < 7; j++) {
        const a = (pi * j) / 6
        b.box(
          x + u + Math.cos(a) * w * 0.51,
          y + h * 0.5 + Math.sin(a) * w * 0.51,
          front + depth + 0.037,
          0.027,
          0.038,
          0.028,
          stone,
          0,
          a,
        )
      }
  }
  for (let i = -10; i <= 10; i++) window(i * 0.179, 0.965, 0.127, 0.13)
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const u = s * (0.578 + 0.381 * i)
      window(u, 0.19, 0.131, 0.179)
      window(u, 0.57, 0.107, 0.144, 0, true)
    }
  // Continue the sash rhythm on the trail-facing elevation.
  for (let j = -5; j <= 5; j++)
    for (const h of [0.19, 0.58, 0.96]) {
      box(j * 0.334, h, -1.54, 0.161, 0.179, 0.032, stone)
      box(j * 0.334, h, -1.563, 0.131, 0.151, 0.022, pane)
      box(j * 0.334, h, -1.578, 0.009, 0.151, 0.009, stone)
    }
  for (const s of [-1, 1])
    for (let j = 0; j < 4; j++)
      for (const h of [0.19, 0.58, 0.96]) {
        box(1.95 * s, h, -0.212 - j * 0.36, 0.052, 0.178, 0.165, stone)
        box(1.982 * s, h, -0.212 - j * 0.36, 0.015, 0.153, 0.134, pane)
      }
  // Recessed entry, steps, pilasters and glazed centre bay.
  box(0, 0.41, 0.066, 0.808, 0.814, 0.142, recess)
  for (let i = -2; i < 3; i++) {
    window(i * 0.137, 0.579, 0.111, 0.198, 0.122)
    window(i * 0.126, 0.177, 0.106, 0.277, 0.138)
  }
  for (const y of [0.367, 0.441, 0.767, 0.806]) box(0, y, 0.121, 0.882, 0.047, 0.252, stone)
  for (const u of [-0.374, -0.19, 0.19, 0.374]) {
    box(u, 0.18, 0.222, 0.044, 0.349, 0.078, stone)
    box(u, 0.042, 0.224, 0.063, 0.078, 0.094, stone)
    box(u, 0.328, 0.224, 0.059, 0.034, 0.088, stone)
  }
  for (let i = 0; i < 3; i++) box(0, 0.011 + i * 0.016, 0.38 - 0.056 * i, 0.96, 0.022, 0.116, stone)
  box(0, 0.402, 0.253, 0.396, 0.044, 0.018, '#15493e')
  box(0, 0.382, 0.263, 0.407, 0.006, 0.01, '#dfb852')
  // Hipped tile roof with three small green vents, clock lantern and domed cupola.
  for (const s of [-1, 1]) {
    const low = front - 0.764 + s * 0.838,
      high = front - 0.764 + s * 0.162
    b.quad(
      [x - 1.966, 1.18, low],
      [x + 1.966, 1.18, low],
      [x + 1.153, 1.62, high],
      [x - 1.153, 1.62, high],
      roof,
    )
    const edge = x + s * 1.966
    b.quad(
      [edge, 1.18, front - 0.764 - 0.838],
      [edge, 1.18, front + 0.074],
      [x + s * 1.153, 1.62, front - 0.602],
      [x + s * 1.153, 1.62, front - 0.926],
      '#8e4938',
    )
    for (let j = 1; j < 12; j++) {
      const u = j / 12
      box(
        0,
        1.18 + 0.44 * u,
        -0.764 + s * (0.838 - 0.676 * u),
        3.932 - 1.626 * u,
        0.008,
        0.014,
        '#c77e56',
      )
    }
  }
  box(0, 1.62, -0.764, 2.32, 0.027, 0.336, roof)
  for (const u of [-0.962, 0, 0.962]) {
    box(u, 1.35, -0.117, 0.055, 0.151, 0.053, '#477265')
    b.ball(x + u, 1.426, front - 0.117, 0.032, 0.04, 0.032, '#437365')
  }
  box(0, 1.774, -0.764, 0.243, 0.326, 0.243, stone)
  for (const y of [1.646, 1.69, 1.944]) box(0, y, -0.764, 0.32, 0.04, 0.318, stone)
  b.tube(x, 1.824, front - 0.634, 0.08, 0.019, timber, 0.08, 24, 0, 0, pi / 2)
  b.tube(x, 1.824, front - 0.62, 0.069, 0.014, stone, 0.069, 24, 0, 0, pi / 2)
  box(0, 1.845, -0.609, 0.008, 0.056, 0.012, timber)
  box(0.018, 1.823, -0.609, 0.044, 0.009, 0.012, timber)
  b.tube(x, 1.989, front - 0.764, 0.189, 0.07, '#45665d', 0.138, 12)
  b.ball(x, 2.014, front - 0.764, 0.134, 0.144, 0.134, '#618576')
  b.tube(x, 2.181, front - 0.764, 0.012, 0.128, timber, 0.004)
  for (const s of [-1, 1])
    for (const u of [0.89, 1.12, 1.34, 1.69])
      b.ball(x + u * s, 0.073, front + 0.164, 0.153, 0.112, 0.163, '#546436')
}
