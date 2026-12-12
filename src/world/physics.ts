import * as C from 'cannon-es'
import * as T from 'three'
import { Batch, pi, slate, red, gold, white, timber } from './kit.ts'
import { ground, incline } from './places.ts'
import type { Driver } from './drive.ts'
type Kind =
  | 'cone'
  | 'box'
  | 'crate'
  | 'barrel'
  | 'sign'
  | 'bin'
  | 'fence'
  | 'barrier'
  | 'chair'
  | 'table'
  | 'football'
  | 'sculpture'
  | 'weight'
  | 'pot'
const vec = (x: number, y: number, z: number) => new C.Vec3(x, y, z)
const half = (w: number, h: number, d: number) => new C.Box(vec(w / 2, h / 2, d / 2))
const specs: Record<Kind, [number, number, number, number]> = {
  cone: [0.8, 0.22, 0.35, 0.22],
  box: [1.9, 0.44, 0.37, 0.4],
  crate: [5.5, 0.42, 0.42, 0.42],
  barrel: [7, 0.38, 0.55, 0.38],
  sign: [2, 0.32, 0.68, 0.22],
  bin: [4, 0.34, 0.53, 0.34],
  fence: [4, 0.97, 0.41, 0.15],
  barrier: [7, 1, 0.43, 0.22],
  chair: [2, 0.38, 0.48, 0.39],
  table: [9, 0.8, 0.51, 0.51],
  football: [0.45, 0.29, 0.29, 0.29],
  sculpture: [39, 0.58, 0.78, 0.58],
  weight: [12, 0.51, 0.24, 0.24],
  pot: [3, 0.32, 0.37, 0.32],
}
function object(k: Kind) {
  const [mass, w, h, d] = specs[k],
    b = new Batch(),
    body = new C.Body({
      mass,
      linearDamping: 0.18,
      angularDamping: 0.23,
      allowSleep: true,
      sleepSpeedLimit: 0.11,
      sleepTimeLimit: 0.72,
    })
  const cyl = (r: number, y: number, c: string) => {
    b.tube(0, 0, 0, r, y, c, r, 16)
    body.addShape(new C.Cylinder(r, r, y, 12))
  }
  const box = (x: number, y: number, z: number, u: number, v: number, l: number, c: string) => {
    b.box(x, y, z, u, v, l, c)
    body.addShape(half(u, v, l), vec(x, y, z))
  }
  switch (k) {
    case 'cone':
      box(0, -0.15, 0, 0.245, 0.04, 0.245, slate)
      b.tube(0, 0.017, 0, 0.114, 0.316, '#ff5318', 0.016)
      b.tube(0, 0.039, 0, 0.063, 0.064, white, 0.047)
      body.addShape(new C.Cylinder(0.018, 0.11, 0.31, 8), vec(0, 0.012, 0))
      break
    case 'football':
      b.ball(0, 0, 0, 0.15, 0.15, 0.15, white)
      for (let j = 0; j < 6; j++)
        b.ball(
          0.116 * Math.cos((j * pi) / 3),
          0,
          0.116 * Math.sin((j * pi) / 3),
          0.038,
          0.04,
          0.038,
          slate,
        )
      body.addShape(new C.Sphere(0.145))
      body.linearDamping = 0.12
      body.angularDamping = 0.08
      break
    case 'barrel':
    case 'bin':
    case 'pot':
      cyl(w / 2, h, k === 'barrel' ? '#1a75aa' : k === 'bin' ? '#277765' : red)
      for (const s of [-1, 1]) b.tube(0, s * h * 0.36, 0, w * 0.54, 0.04, slate)
      if (k === 'pot') b.ball(0, h * 0.62, 0, 0.21, 0.2, 0.21, '#65a041')
      if (k === 'bin') b.box(0, h / 2, 0, 0.4, 0.06, 0.4, slate)
      break
    case 'sign':
      box(0, -0.3, 0, 0.28, 0.07, 0.24, slate)
      box(0, -0.05, 0, 0.04, 0.46, 0.04, slate)
      box(0, 0.215, 0, 0.38, 0.22, 0.042, '#287962')
      b.box(0, 0.22, 0.025, 0.23, 0.035, 0.01, white)
      b.box(0.09, 0.235, 0.025, 0.072, 0.03, 0.02, white, 0, -0.6)
      break
    case 'chair':
    case 'table': {
      const y = k === 'chair' ? 0 : h / 2
      box(0, y, 0, w, 0.06, d, '#c17139')
      if (k === 'chair') box(0, 0.13, -0.16, 0.38, 0.23, 0.04, timber)
      for (const s of [-1, 1])
        for (const a of [-1, 1])
          box(s * w * 0.4, y / 2 - h / 4, a * d * 0.4, 0.05, y + h / 2, 0.05, slate)
      break
    }
    case 'fence':
    case 'barrier':
      box(0, 0.047, 0, w, 0.18, 0.065, k === 'barrier' ? red : timber)
      for (let j = -2; j < 3; j++) b.box(j * 0.19, 0.05, 0.035, 0.072, 0.182, 0.014, white, 0, 0.35)
      for (const s of [-1, 1]) {
        box(s * 0.38, -0.08, 0, 0.06, 0.24, 0.06, slate)
        box(s * 0.38, -0.19, 0, 0.094, 0.04, 0.24, slate)
      }
      break
    case 'sculpture':
      box(0, -0.29, 0, w, 0.2, d, slate)
      b.ball(0, 0.076, 0, 0.31, 0.33, 0.29, gold)
      body.addShape(new C.Sphere(0.303), vec(0, 0.08, 0))
      break
    case 'weight':
      box(0, 0, 0, w, 0.05, 0.05, '#a8b2bd')
      for (const s of [-1, 1]) {
        b.tube(s * 0.19, 0, 0, 0.116, 0.104, slate, 0.116, 12, 0, pi / 2)
        body.addShape(new C.Sphere(0.116), vec(s * 0.19, 0, 0))
      }
      break
    default:
      box(0, 0, 0, w, h, d, k === 'box' ? '#e2ae67' : '#a25a2b')
      if (k === 'box') b.box(0, 0.003, 0, 0.09, h + 0.006, d + 0.006, '#ffe2a5')
      else
        for (const s of [-1, 1]) {
          b.box(s * 0.17, 0, 0, 0.06, h + 0.018, d + 0.018, '#e8a457')
          b.box(0, 0, s * 0.215, 0.047, 0.47, 0.024, '#efb475', 0, 0.72)
        }
  }
  return { mesh: b.mesh(), body, h }
}
export function physics(scene: T.Scene, driver: Driver) {
  const world = new C.World({ gravity: vec(0, -13, 0), allowSleep: true })
  world.broadphase = new C.SAPBroadphase(world)
  const road = new C.Material('ground'),
    mat = new C.Material('ball')
  world.defaultContactMaterial.friction = 0.43
  world.defaultContactMaterial.restitution = 0.13
  world.addContactMaterial(new C.ContactMaterial(road, mat, { friction: 0.32, restitution: 0.79 }))
  const base = new C.Body({ material: road, shape: new C.Plane(), position: vec(0, 0.049, 0) })
  base.quaternion.setFromEuler(-pi / 2, 0, 0)
  world.addBody(base)
  const slope = new C.Body({ material: road, shape: half(11, 0.1, 2.7), position: vec(-18, 0.37, 2.4) })
  slope.quaternion.setFromEuler(-Math.atan(0.74 / 2.6), 0, 0)
  world.addBody(slope)
  world.addBody(
    new C.Body({ material: road, shape: half(11, 0.15, 3.5), position: vec(-18, 0.712, 5.45) }),
  )
  for (const [x, z, r] of driver.blocks)
    if (r > 0.35)
      world.addBody(new C.Body({ position: vec(x, 0.7, z), shape: new C.Cylinder(r, r, 1.4, 10) }))
  const car = new C.Body({
    type: C.Body.KINEMATIC,
    shape: half(0.636, 0.38, 1.405),
    position: vec(0, -5, 0),
  })
  world.addBody(car)
  let impact = 0
  const props: { body: C.Body; mesh: T.Mesh; start: C.Vec3; kind: Kind; lost: number }[] = []
  function add(kind: Kind, x: number, z: number, lift = 0) {
    const { mesh, body, h } = object(kind)
    if (kind === 'football') body.material = mat
    const start = vec(x, 0.054 + incline(x, z) + h / 2 + lift, z)
    body.position.copy(start)
    body.previousPosition.copy(start)
    mesh.position.set(start.x, start.y, start.z)
    mesh.name = kind
    scene.add(mesh)
    world.addBody(body)
    props.push({ mesh, body, start, kind, lost: 0 })
    body.addEventListener('collide', (e: { body: C.Body; contact: C.ContactEquation }) => {
      if (e.body !== car) return
      impact = Math.max(impact, Math.abs(e.contact.getImpactVelocityAlongNormal()))
      if (!driver.target) driver.bump(body.mass * 0.008)
    })
  }
  for (const x of [0.73, -0.87, -1.22]) add('cone', x, 4.38 + (x < 0 ? 0.73 : 0))
  add('box', -0.62, 4.44)
  add('football', 4.42, 3.79)
  for (const x of [6.03, 6.49]) add('crate', x, 2.65)
  add('crate', 6.26, 2.65, 0.435)
  add('bin', -6.75, 1.91)
  add('sign', -5.65, -2.42)
  add('barrel', -6.71, -1.13)
  add('cone', 10, 0.5)
  add('barrier', 13.13, 1.14)
  add('pot', 14.6, 2.58)
  add('sculpture', 18, -3.68)
  add('football', 21.82, 2.87)
  add('fence', 21.9, -2.8)
  for (const x of [-21.3, -20.7]) add('weight', x, 0.96)
  add('chair', -15.79, 2.9)
  add('table', -16.38, 2.97)
  add('chair', -16.99, 2.9)
  add('barrel', -18.2, 3.99)
  add('box', -14.29, -2.72)
  add('box', -14.29, -2.72, 0.39)
  function restore(o: (typeof props)[number]) {
    const b = o.body
    b.position.copy(o.start)
    b.previousPosition.copy(o.start)
    b.quaternion.set(0, 0, 0, 1)
    b.previousQuaternion.copy(b.quaternion)
    b.velocity.setZero()
    b.angularVelocity.setZero()
    b.aabbNeedsUpdate = true
    b.wakeUp()
    o.lost = 0
  }
  const q = new C.Quaternion(),
    v = new C.Vec3()
  function step(dt: number) {
    const { x, z } = driver.pos
    car.position.set(x, ground(x, z) + 0.202, z)
    car.velocity.set(driver.vel.x, 0, driver.vel.z)
    car.quaternion.setFromEuler(0, driver.angle, 0)
    // Teleports and steering change a kinematic body's bounds outside Cannon's integrator.
    car.aabbNeedsUpdate = true
    for (const { body } of props)
      if (
        body.sleepState === C.Body.SLEEPING &&
        Math.abs(body.position.x - x) < 1.28 &&
        Math.abs(body.position.z - z) < 1.28
      )
        body.wakeUp()
    impact = 0
    // Bound travel per substep to less than the radius of the narrowest rolling object.
    let relative = car.velocity.length()
    for (const { body } of props)
      if (body.sleepState !== C.Body.SLEEPING)
        relative = Math.max(relative, body.velocity.distanceTo(car.velocity))
    const subdivisions = Math.min(6, Math.max(1, Math.ceil((relative * dt) / 0.1)))
    for (let i = 0; i < subdivisions; i++) world.step(dt / subdivisions)
    for (const o of props) {
      const p = o.body.position
      if (
        Math.hypot(p.x - o.start.x, p.z - o.start.z) > 3.7 ||
        p.y < -0.3 ||
        p.y > 2.5 ||
        (!driver.clear(p.x, p.z) && Math.hypot(p.x - o.start.x, p.z - o.start.z) > 0.58)
      )
        o.lost += dt
      else o.lost = 0
      if (o.lost > 4 && Math.hypot(x - o.start.x, z - o.start.z) > 1.4) restore(o)
    }
    return impact
  }
  function sync(f: number) {
    for (const { body, mesh } of props) {
      body.previousPosition.lerp(body.position, f, v)
      body.previousQuaternion.slerp(body.quaternion, f, q)
      mesh.position.set(v.x, v.y, v.z)
      mesh.quaternion.set(q.x, q.y, q.z, q.w)
    }
  }
  return {
    step,
    sync,
    props,
    visible(on: boolean) {
      for (const p of props) p.mesh.visible = on
    },
    reset() {
      props.forEach(restore)
      sync(1)
    },
  }
}
