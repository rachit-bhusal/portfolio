import assert from 'node:assert/strict'
import { Group } from 'three'
import { troop } from '../src/world/troop.ts'
for (const hz of [30, 60, 120]) {
  const scene = new Group(),
    tick = troop(scene)
  const macaques = scene.children[0].children.filter((m) => m.isSkinnedMesh)
  assert.equal(macaques.length, 6)
  const poses = macaques.map((m) => ({
    p: m.position.clone(),
    q: m.quaternion.clone(),
    joints: m.skeleton.bones.map((b) => b.quaternion.clone()),
    distance: 0,
  }))
  let stride = 0,
    yaw = 0,
    bend = 0
  for (let i = 0; i < 45 * hz; i++) {
    const t = i / hz
    tick(
      t,
      { x: 2.3 * Math.sin(t * 0.83), z: -8.3 },
      t % 11 < 1.5 ? 1.5 - (t % 11) : 0,
      Math.sin(t) * 6 + 5,
      false,
    )
    macaques.forEach((m, k) => {
      const pose = poses[k],
        delta = pose.p.distanceTo(m.position)
      if (i > hz) {
        stride = Math.max(stride, delta)
        yaw = Math.max(yaw, pose.q.angleTo(m.quaternion))
        pose.distance += delta
        assert(m.position.z < -11.75 && m.position.z > -14.5)
      }
      pose.p.copy(m.position)
      pose.q.copy(m.quaternion)
      m.skeleton.bones.forEach((b, n) => {
        if (i > hz) bend = Math.max(bend, pose.joints[n].angleTo(b.quaternion))
        pose.joints[n].copy(b.quaternion)
      })
    })
  }
  console.log({ hz, stride, yaw, bend })
  assert(stride * hz < 1.65 && yaw * hz < 5 && bend * hz < 12.5)
  assert(poses.every((v) => v.distance > 0.4))
}

// Flocks react to the rider, keep a cooldown and stay grounded in storms or at night.
import { covey } from '../src/world/encounters.ts'
const valley = new Group()
const flush = covey(valley)
const flock = valley.getObjectByName('Startled quail')
const launch = (time, night = 0, storm = 0, neigh = 0, speed = 0) =>
  flush(time, { x: 0, z: 0 }, Math.PI, { night, storm }, neigh, speed, false)
launch(2, 1)
assert(!flock.visible)
launch(3, 0, 1)
assert(!flock.visible)
launch(4, 0, 0, 0, 3)
launch(4.6)
assert(flock.visible && flock.count >= 18 && flock.count <= 48)
assert(flock.instanceMatrix.array.every(Number.isFinite))
launch(10.1)
assert(!flock.visible)
launch(10.2, 0, 0, 1)
launch(10.3, 0, 0, 1)
launch(10.9)
assert(flock.visible && flock.count >= 18)
console.log('Quail flight, cooldown and weather gating passed.')
