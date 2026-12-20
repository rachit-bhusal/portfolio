import { cottonwood } from './timber'
import * as T from 'three'
import { Batch, pi, randomizer, white, timber, slate } from './kit'
import { ground, camp, river, nearTrail, trees, type Point } from './places'
import { house } from './models'
import type { Climate } from '../climate'

// One set of branch silhouettes stays in place as each canopy thins.
export function orchards(scene: T.Group, hero = false) {
  const wood = new Batch(),
    leaf = new Batch(),
    fallen = new Batch(),
    blossom = new Batch(),
    rand = randomizer(343)
  const points = hero
    ? [
        [-2.59, -1.8],
        [4.58, -2.4],
        [5.73, -3.14],
        [-1.76, -4.13],
        [-2.36, -5.1],
        [5.4, -4.6],
        [-5.18, -0.48],
      ]
    : trees.filter((_, i) => i % 2 === 1)
  for (let i = 0; i < points.length; i++) {
    const [x, z] = points[i],
      base = hero ? 0 : ground(x, z),
      height = hero ? 1.38 + rand() * 0.71 : 0.85 + rand() * 0.52
    const shade = ['#547639', '#9d8935', '#74924b', '#447245'][i % 4]
    cottonwood(wood, leaf, blossom, x, z, base, height, shade, rand)
  }
  for (let i = 0; i < 560; i++) {
    const x = hero ? rand() * 9 - 4 : rand() * 30 - 15,
      z = hero ? rand() * 4 - 2 : rand() * 23 - 11.5
    if (!hero && (Math.abs(x - river(z)) < 1.44 || !nearTrail(x, z, 1.18))) continue
    const h = hero ? 0.006 : ground(x, z) + 0.006
    fallen.tri(
      [x - 0.045, h, z],
      [x + 0.027, h, z - 0.024],
      [x + 0.038, h + 0.015, z + 0.032],
      '#d89531',
    )
  }
  const canopy = leaf.mesh(),
    flowers: T.Mesh = blossom.mesh(),
    litter: T.Mesh = fallen.mesh()
  scene.add(wood.mesh(), canopy, flowers, litter)
  const fading = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false })
  const petals = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false })
  flowers.material = petals
  litter.material = fading
  return (s: Climate) => {
    canopy.visible = s.bare < 0.96
    flowers.visible = s.spring > 0.04
    petals.opacity = 0.91 * s.spring
    litter.visible = s.fall > 0.05
    fading.opacity = 0.81 * s.fall
  }
}
export function countrysideLife(scene: T.Group) {
  const land = new Batch(),
    breezes = new Batch(),
    pond = new Batch()
  // An A-frame canvas shelter and a sheltered fire mark the western spur.
  const tx = camp.x + 1.3,
    tz = camp.z + 1.1
  for (const side of [-1, 1]) {
    const foot = tx + side * 0.86
    land.quad(
      [foot, 0.04, tz - 0.6],
      [foot, 0.04, tz + 0.6],
      [tx, 1.21, tz + 0.6],
      [tx, 1.21, tz - 0.6],
      '#d2ab76',
    )
    land.tri(
      [foot, 0.04, tz - 0.59],
      [tx + side * 0.32, 0.04, tz - 0.59],
      [tx, 1.21, tz - 0.59],
      '#f2c891',
    )
    land.beam([foot, 0.04, tz - 0.62], [tx - side * 0.09, 1.33, tz - 0.62], 0.048, '#633821')
  }
  land.tri([tx - 0.86, 0.04, tz + 0.6], [tx, 1.21, tz + 0.6], [tx + 0.86, 0.04, tz + 0.6], '#6c4433')
  land.box(tx, 0.061, tz, 1.52, 0.028, 1.15, '#743e2c')
  const fx = camp.x - 1,
    fz = camp.z + 1.3
  const embers = new Batch()
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6,
      dx = Math.cos(a),
      dz = Math.sin(a)
    land.ball(
      fx + 0.314 * dx,
      0.099,
      fz + 0.314 * dz,
      0.109,
      0.085,
      0.103,
      i % 2 ? '#756458' : '#917865',
    )
    if (i % 2)
      land.beam(
        [fx + 0.22 * dx, 0.094, fz + 0.22 * dz],
        [fx - 0.06 * dx, 0.345, fz - 0.06 * dz],
        0.066,
        '#50311f',
      )
    embers.tube(
      0.12 * dx,
      0.14,
      0.12 * dz,
      0.093,
      0.23 + (i % 3) * 0.09,
      i % 2 ? '#ff8316' : '#ffd658',
      0.001,
      5,
      0,
      -dx * 0.33,
      dz * 0.33,
    )
  }
  const flame = embers.mesh(new T.MeshBasicMaterial({ vertexColors: true }))
  flame.position.set(fx, 0.116, fz)
  const sparks = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.012),
    new T.MeshBasicMaterial({ color: '#ffd261' }),
    18,
  )
  sparks.frustumCulled = false
  scene.add(flame, sparks)
  // Barn, loft, silo and wind pump beyond the southern pasture.
  house(land, -9, 18, 2.46, '#6d3223')
  land.box(-9, 1.19, 19.58, 3.69, 2.35, 0.089, '#92372a')
  land.box(-9, 0.84, 19.66, 1.32, 1.73, 0.058, timber)
  land.beam([-9.61, 0, 19.7], [-8.39, 1.68, 19.7], 0.056, white)
  land.beam([-8.39, 0, 19.7], [-9.61, 1.68, 19.7], 0.056, white)
  land.tube(-11.61, 1.4, 18, 0.76, 2.85, '#879493')
  land.ball(-11.61, 2.77, 18, 0.834, 0.44, 0.834, slate)
  for (let j = 0; j < 6; j++)
    land.tube(-5 + j * 0.76, 0.368, 18, 0.36, 0.61, '#cca34a', 0.36, 12, 0, 0, pi / 2)
  for (const side of [-1, 1]) land.beam([-6.2 + side * 0.53, 0, 18], [-6.2, 3.96, 18], 0.11, timber)
  for (let j = 0; j < 12; j++) {
    const a = (j * pi) / 6
    breezes.box(
      Math.cos(a) * 0.72,
      Math.sin(a) * 0.72,
      0,
      0.89,
      0.147,
      0.034,
      j % 2 ? white : '#ccc6b0',
      0,
      a,
      0.23,
    )
  }
  const wheel = breezes.mesh()
  wheel.position.set(-6.2, 3.91, 17.87)
  const village = new Batch()
  for (let j = 0; j < 9; j++) house(village, -11 + j * 2.53, -19 - 0.53 * Math.cos(j), 0.91, '#913c2f')
  const huts = village.mesh()
  huts.position.y = 0.89
  scene.add(huts)
  // Distant homes rest on the Nepal plateau.
  const lake = new Batch()
  lake.tube(-6, 0.046, 4.93, 1.72, 0.022, '#348896', 1.72, 25)
  const oval = lake.mesh()
  oval.scale.z = 0.64
  oval.position.z = 4.93 * 0.36
  for (let i = 0; i < 6; i++) {
    pond.ball(
      i * 0.27,
      0.078,
      Math.cos(i * 4) * 0.42,
      0.105,
      0.031,
      0.044,
      i % 2 ? '#e97e33' : '#f6cca8',
    )
  }
  const fish = pond.mesh()
  const herd = Array.from({ length: 8 }, (_, j) => {
    const body = new Batch(),
      head = new Batch(),
      cow = j < 3,
      deer = j > 5
    const fur = cow ? '#ded4b9' : deer ? '#b27744' : '#713c25'
    body.ball(0, 0.447, 0, 0.411, 0.191, 0.177, fur)
    if (cow) body.ball(-0.11, 0.47, 0, 0.138, 0.193, 0.18, '#40312c')
    for (const side of [-1, 1])
      for (const end of [-1, 1])
        body.beam([side * 0.24, 0.41, end * 0.084], [side * 0.265, 0, end * 0.109], 0.063, fur)
    head.beam([0, 0, 0], [0.21, 0.22, 0], 0.17, fur)
    head.ball(0.318, 0.208, 0, 0.163, 0.105, 0.095, fur)
    head.ball(0.437, 0.182, 0, 0.065, 0.067, 0.091, slate)
    for (const s of [-1, 1]) {
      head.ball(0.233, 0.32, s * 0.054, 0.029, 0.069, 0.024, fur)
      if (deer) head.beam([0.22, 0.332, s * 0.05], [0.18, 0.52, s * 0.134], 0.031, timber)
    }
    const root = body.mesh(),
      neck = head.mesh()
    neck.position.set(0.267, 0.502, 0)
    root.add(neck)
    root.position.set(
      cow ? -8 + j * 1.18 : deer ? 1.28 + j * 0.262 : -9 + j * 0.938,
      0.049,
      cow ? 3 + j * 0.25 : deer ? 3.54 + j * 0.23 : 6.52 + 0.26 * Math.sin(j),
    )
    root.rotation.y = j * 2.11
    root.scale.setScalar(cow ? 0.89 : deer ? 0.65 : 1)
    scene.add(root)
    return { root, neck }
  })
  const rabbit = new Batch()
  rabbit.ball(0, 0.088, 0, 0.118, 0.089, 0.074, '#ab8666')
  rabbit.ball(0.115, 0.137, 0, 0.062, 0.064, 0.053, '#b59474')
  for (const v of [-0.024, 0.024]) rabbit.ball(0.11, 0.21, v, 0.021, 0.069, 0.016, '#af8762')
  const hare = rabbit.mesh()
  const birds = new Batch()
  for (let i = -4; i <= 4; i++)
    for (const d of [-1, 1])
      birds.tri(
        [i * 0.43, 0, Math.abs(i) * 0.32],
        [i * 0.43 + 0.18 * d, 0.08, Math.abs(i) * 0.32],
        [i * 0.43 + 0.06 * d, 0.032, Math.abs(i) * 0.32 + 0.061],
        slate,
      )
  const flock = birds.mesh()
  const fire = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.014),
    new T.MeshBasicMaterial({ color: '#fff597' }),
    42,
  )
  fire.frustumCulled = false
  scene.add(wheel, land.mesh(), fish, oval, hare, flock, fire)
  let sprint = 1.3,
    side = 1,
    lane = 3.22,
    pace = 1
  const dummy = new T.Object3D()
  return (t: number, p: Point, s: Climate, low: boolean) => {
    sparks.visible = flame.visible = s.storm < 0.65 && Math.hypot(p.x - fx, p.z - fz) < 13
    if (flame.visible) {
      flame.scale.y = 0.84 + 0.17 * Math.sin(12 * t) + 0.12 * Math.sin(17.48 * t)
      flame.rotation.y = t * 2
      for (let i = 0; i < 18; i++) {
        const u = (t * 0.83 + i * 0.387) % 1
        dummy.position.set(
          fx + 0.108 * Math.sin(i * 4 + t * 3) + u * u * 0.29,
          0.25 + u * 1.11,
          fz + 0.137 * Math.cos(t + i),
        )
        dummy.scale.setScalar(1 - u)
        dummy.updateMatrix()
        sparks.setMatrixAt(i, dummy.matrix)
      }
      sparks.instanceMatrix.needsUpdate = true
    }
    wheel.rotation.z = t * 0.49
    fish.visible = s.cover < 0.4
    fish.position.set(-6.71 + 0.47 * Math.sin(t), 0, 4.93 + 0.18 * Math.sin(t * 0.63))
    for (const { root, neck } of herd) {
      const d = Math.hypot(root.position.x - p.x, root.position.z - p.z)
      root.visible = d < (low ? 10 : 18)
      if (root.visible)
        neck.rotation.z =
          -T.MathUtils.smoothstep(d, 1.7, 3.4) * (1.45 + 0.086 * Math.sin(t * 2.4 + root.rotation.y))
    }
    const run = (t - sprint) * pace
    if (run > 4) {
      sprint = t + 6 + Math.random() * 13
      side = Math.random() < 0.5 ? -1 : 1
      lane = Math.random() < 0.5 ? 2.07 : 5.95
      pace = 0.83 + Math.random() * 0.49
    }
    hare.visible = run >= 0 && run < 4
    if (hare.visible) {
      const hop = Math.sin(run * 11)
      const x = side * (run * 1.91 - 3.82)
      const z = lane + 0.21 * Math.sin(3 * run)
      hare.position.set(x, ground(x, z) + 0.147 * Math.abs(hop), z)
      hare.rotation.set(0, side > 0 ? 0 : pi, 0.32 * Math.cos(run * 22), 'YXZ')
      hare.scale.setScalar(Math.min(1, run * 4, (4 - run) * 4))
    }
    flock.position.set(((t * 1.3) % 49) - 24, 4.42 + 0.23 * Math.cos(t * 0.91), -7)
    fire.visible = s.summer > 0.55 && s.night + s.sunset > 0.51
    if (fire.visible) {
      for (let j = 0; j < fire.count; j++) {
        dummy.position.set(
          4 * Math.sin(j * 8.98) + 0.16 * Math.sin(t + j),
          0.39 + 0.29 * Math.sin(t + j * 3),
          4 * Math.cos(j * 13.74) + 0.25 * Math.cos(t + j),
        )
        dummy.scale.setScalar(0.59 + 0.47 * Math.sin(t * 3 + j))
        dummy.updateMatrix()
        fire.setMatrixAt(j, dummy.matrix)
      }
      fire.instanceMatrix.needsUpdate = true
    }
  }
}
