import * as T from 'three'
import { Batch, pi, white, slate, timber } from './kit'
import { banner, label } from './details'

export function vapor(group: T.Group, x: number, y: number, z: number, scale: number) {
  const wisps = new T.InstancedMesh(
      new T.IcosahedronGeometry(0.06),
      new T.MeshBasicMaterial({ color: '#fff6e3', depthWrite: false, transparent: true, opacity: 0.19 }),
      8,
    ),
    pose = new T.Object3D()
  group.add(wisps)
  wisps.frustumCulled = false
  return (t: number) => {
    for (let i = 0; i < 8; i++) {
      const f = (i / 8 + t * 0.54) % 1
      pose.position.set(
        x + scale * f * (0.052 * Math.sin(4 * t - 5 * f) + 0.15 * f),
        y + scale * f * 0.69,
        z,
      )
      pose.scale.setScalar(scale * Math.sin(pi * f) * (0.37 + f))
      pose.updateMatrix()
      wisps.setMatrixAt(i, pose.matrix)
    }
    wisps.instanceMatrix.needsUpdate = true
  }
}

const oak = '#59321f',
  plank = '#995531',
  straw = '#e8b657'
export function stable(local: T.Group, b: Batch, trim: Batch, near: T.Group, fine: Batch) {
  b.box(0, 0.035, 0, 3.74, 0.09, 2.21, oak)
  b.box(0, 0.77, -1, 3.64, 1.5, 0.11, '#492719')
  b.box(0, 1.47, 0, 3.74, 0.12, 2.3, oak)
  b.tri([-1.84, 1.52, 1.1], [1.84, 1.52, 1.1], [0, 2.35, 1.1], timber)
  for (let j = -11; j <= 11; j++)
    trim.box(j * 0.157, 0.78, -0.93, 0.148, 1.37, 0.05, j % 2 ? oak : '#683924')
  for (const s of [-1, 1]) {
    b.box(0.99 * s, 1.95, 0, 2.25, 0.11, 2.72, '#753224', 0, -0.42 * s)
    for (let i = 0; i < 12; i++)
      trim.box(0.99 * s, 2.012, i * 0.239 - 1.31, 2.25, 0.018, 0.03, '#a74c30', 0, -0.42 * s)
    trim.beam([0, 2.412, 1.375], [2.05 * s, 1.5, 1.375], 0.105, '#f2cea0')
    b.box(s * 1.8, 0.765, 0, 0.11, 1.52, 2, plank)
    for (let j = -6; j <= 6; j++)
      trim.box(s * 1.862, 0.76, j * 0.151, 0.021, 1.36, 0.14, j % 2 ? '#874529' : '#955030')
    for (const x of [0.73, 1.76]) {
      b.box(x * s, 0.78, 1.04, 0.127, 1.55, 0.13, oak)
      trim.beam([x * s, 1, 1.04], [s * (x - 0.45), 1.48, 1.04], 0.081, plank)
    }
    trim.beam([s * 0.81, 0.16, 1.12], [1.69 * s, 0.87, 1.12], 0.05, '#d8a36f')
    b.box(1.25 * s, 0.51, 1.025, 0.92, 0.8, 0.09, plank)
    trim.beam([1.69 * s, 0.16, 1.13], [s * 0.81, 0.87, 1.13], 0.054, '#d8a36f')
    trim.box(1.25 * s, 0.91, 1.064, 0.99, 0.075, 0.195, oak)
    for (const h of [0.13, 0.93, 1.385]) trim.box(s * 1.8, h, 0, 0.16, 0.08, 2.15, oak)
    const lantern = new Batch()
    lantern.box(0, -0.11, 0, 0.019, 0.22, 0.019, oak)
    lantern.tube(0, -0.31, 0, 0.09, 0.183, '#f7bb69', 0.079, 6)
    for (const y of [-0.42, -0.2]) lantern.tube(0, y, 0, 0.11, 0.049, slate, 0.068, 6)
    const m = lantern.mesh()
    m.position.set(0.69 * s, 1.56, 1.32)
    local.add(m)
    m.name = 'Lantern'
    for (let i = 0; i < 2; i++) trim.box(0.49 * s, 1.785, 1.19 + i * 0.025, 0.02, 0.32, 0.02, oak)
  }
  const sign = label(local, 'WELCOME  •  नमस्ते', 0, 1.64, 1.28, 1.18, '#693524')
  const lights = local.children.filter((m) => m.name === 'Lantern')
  // Tack rack, leather saddle skirts and hanging coils.
  trim.box(-1.17, 0.63, 0.17, 0.093, 1.13, 0.12, oak)
  trim.box(-1.17, 1.12, 0.17, 0.61, 0.1, 0.21, plank)
  trim.ball(-1.17, 1.2, 0.17, 0.32, 0.118, 0.205, '#381e19')
  for (const s of [-1, 1]) trim.box(-1.17, 0.99, 0.17 + s * 0.154, 0.4, 0.38, 0.1, timber)
  const rope = new Batch()
  for (let j = 0; j < 4; j++)
    rope.add(new T.TorusGeometry(0.139 + j * 0.008, 0.011, 4, 20), 0, -0.16, 0.012 * j, 1, 1, 1.4, straw)
  const coil = rope.mesh()
  coil.position.set(-1.38, 1.38, 1.13)
  near.add(coil)
  for (let j = 0; j < 3; j++) {
    const x = 1.25 + (j === 2 ? 0 : j * 0.49 - 0.245),
      y = j === 2 ? 0.545 : 0.23
    trim.box(x, y, 0.38, 0.46, 0.303, 0.56, straw)
    for (const dx of [-0.14, 0.14]) fine.box(x + dx, y, 0.38, 0.015, 0.317, 0.57, oak)
  }
  for (const x of [-1.54, -1.16]) {
    trim.tube(x, 0.25, 1.33, 0.179, 0.496, plank)
    for (const y of [0.09, 0.412]) trim.tube(x, y, 1.33, 0.187, 0.041, slate)
  }
  trim.box(1.17, 0.161, 1.336, 0.99, 0.302, 0.35, oak)
  trim.box(1.17, 0.315, 1.336, 0.91, 0.014, 0.285, '#479597')
  // Chiya and momos on a hand-patterned runner.
  trim.box(0.018, 0.491, 0.67, 1.14, 0.057, 0.53, plank)
  for (const x of [-0.45, 0.45])
    for (const z of [0.49, 0.83]) trim.box(x, 0.28, z, 0.066, 0.44, 0.066, oak)
  fine.box(0, 0.53, 0.67, 0.72, 0.016, 0.55, '#a72321')
  fine.box(0, 0.456, 0.94, 0.72, 0.169, 0.014, '#a72321')
  for (let i = -4; i <= 4; i++) {
    fine.box(0.078 * i, 0.458, 0.95, 0.055, 0.055, 0.01, i % 2 ? white : straw, 0, pi / 4)
    fine.box(0.078 * i, 0.458, 0.957, 0.029, 0.029, 0.01, slate, 0, pi / 4)
  }
  fine.tube(0.04, 0.55, 0.682, 0.142, 0.028, white, 0.156, 20)
  for (let i = 0; i < 6; i++) {
    const x = 0.04 + Math.sin((i * pi) / 3) * 0.089,
      z = 0.682 + 0.083 * Math.cos((i * pi) / 3)
    fine.ball(x, 0.596, z, 0.043, 0.035, 0.04, '#edcea5')
    fine.tube(x, 0.628, z, 0.029, 0.022, white, 0.009, 7)
  }
  for (const x of [-0.39, -0.251, 0.396]) {
    fine.tube(x, 0.61, 0.68, 0.049, 0.137, x > 0 ? white : '#cb9970', 0.061)
    fine.tube(x, 0.68, 0.68, 0.053, 0.004, '#8b4120')
  }
  const flag = banner(local, b, -1.99, 1.39, 1.685, true, 0.369)
  const tea = vapor(near, 0.396, 0.69, 0.68, 0.49)
  // The detail group only exists in the rideable scene.
  label(near, 'Chiya & momos', 0, 0.344, 0.952, 0.359, '#683628')
  return (t: number, wind = 1) => {
    flag(t, wind)
    if (near.visible) tea(t)
    sign.rotation.x = 0.073 * Math.sin(t * 1.72)
    coil.rotation.z = 0.064 * Math.sin(t * 1.45)
    lights.forEach((m, i) => (m.rotation.z = 0.096 * Math.sin(t * 2.18 + i)))
  }
}
