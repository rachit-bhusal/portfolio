import { strict as assert } from 'node:assert'
import { Scene, Vector3 } from 'three'
import { riding } from '../src/world/ride.ts'
import { distance, places, stopAt, tracks, camp, route, spawn } from '../src/world/places.ts'
import { physics } from '../src/world/physics.ts'
import { rig } from '../src/world/camera.ts'
const d = riding([])
for (const path of tracks)
  for (const { x, z } of path) assert(d.clear(x, z, 0.48), 'Clear bridleway at ' + x + ', ' + z)
for (const end of [...places.map(stopAt), camp]) {
  const path = route(spawn, end)
  assert.equal(distance(path[0], spawn), 0)
  for (let j = 1; j < path.length; j++)
    assert(distance(path[j - 1], path[j]) < 0.33, 'No gaps between forks')
}
console.log('All trails and the western camp connected and clear.')
for (const to of places) {
  d.reset()
  d.go(to.id)
  let arrival = ''
  for (let step = 0; step < 2300 && !arrival; step++) arrival = d.tick(0.01)
  assert.equal(arrival, to.id, 'Spawn to ' + to.id)
}
for (const from of places)
  for (const to of places) {
    d.go(from.id, true)
    d.go(to.id)
    let arrival = ''
    for (let step = 0; step < 2300 && !arrival; step++) arrival = d.tick(0.01)
    assert.equal(arrival, to.id, from.id + ' to ' + to.id)
    assert(distance(d.pos, stopAt(to)) < 0.085)
  }
console.log(places.length ** 2, 'automatic trips reached the correct destination')
d.reset()
d.go('education')
d.keys.add('w')
for (let i = 0; i < 60; i++) d.tick(0.01)
assert.equal(d.target, '')
assert(d.speed > 1.6)
d.keys.clear()
d.keys.add('a')
d.keys.add(' ')
d.tick(0.01)
assert(d.jump > 0 && d.turnRate > 0)
for (let i = 0; i < 74; i++) d.tick(0.01)
assert(d.landing > 0 && d.jump === 0)
d.reset()
d.keys.add('shift')
d.keys.add('w')
const states = new Set()
for (let i = 0; i < 85; i++) {
  d.tick(0.01)
  states.add(d.gait)
}
for (const g of ['Walk', 'Trot', 'Canter', 'Gallop']) assert(states.has(g), g)
d.reset()
d.keys.add('s')
d.tick(0.01)
assert(d.speed < 0)
for (const p of places) assert(!d.clear(p.x, p.z), p.name)
d.reset()
const sim = physics(new Scene(), d)
const kind = (s) => sim.props.filter((p) => p.kind === s)
function advance(n) {
  let peak = 0
  for (let i = 0; i < n; i++) {
    d.tick(0.01)
    peak = Math.max(sim.step(0.01), peak)
  }
  sim.sync(0.5)
  return peak
}
advance(300)
const box = kind('box')[0]
assert.equal(box.body.sleepState, 2)
Object.assign(d.pos, { x: -3, z: 6.4 })
d.keys.add('w')
assert(advance(160) > 0)
assert(box.start.distanceTo(box.body.position) > 0.25)
d.reset()
sim.reset()
for (const p of sim.props) assert(p.start.almostEquals(p.body.position))
advance(300)
const top = kind('crate')[2]
assert(top.body.position.y > 0.64)
Object.assign(d.pos, { x: top.start.x, z: 4.6 })
d.keys.add('w')
assert(advance(176) > 0)
assert(top.start.distanceTo(top.body.position) > 0.52)
d.reset()
top.body.position.x += 10
advance(465)
assert(top.start.distanceTo(top.body.position) < 0.8)
console.log(
  'Takeover, gaits, jump, reverse, permanent obstacles, sleep, box sliding, crate impact and recovery passed.',
)

import { mount } from '../src/world/motion.ts'
const horse = mount()
for (const hz of [30, 60, 120]) {
  const bone = (name) => horse.mesh.skeleton.getBoneByName(name)
  for (let i = 0; i < hz * 10; i++) {
    horse.update(d.pos, -1, d, i / hz, 1 / hz, true, () => {})
    assert(Math.abs(bone('Poll').rotation.x) < 0.09)
    assert(Math.abs(bone('Hat').rotation.x) < 0.09)
    assert(Math.abs(bone('Barrel').position.y - 1.27) < 0.011)
  }
}
d.reset()
d.go('education')
let steps = 0
for (let i = 0; i < 360; i++) {
  d.tick(0.01)
  horse.update(d.pos, d.angle, d, i / 100, 0.01, false, () => steps++)
}
assert(steps > 10)
console.log('Skeletal pose bounded at 30, 60 and 120 Hz. Contact events', steps)
d.reset()
d.keys.add('a')
let contacts = 0
const toe = new Vector3()
for (let i = 0; i < 210; i++) {
  d.tick(0.01)
  horse.update(d.pos, d.angle, d, i * 0.01, 0.01, false, (x, z) => {
    contacts++
    assert(Math.hypot(x - d.pos.x, z - d.pos.z) < 0.36)
  })
  horse.mesh.updateMatrixWorld()
  horse.mesh.skeleton.getBoneByName('FetlockFore1').getWorldPosition(toe)
  assert(toe.y > 0.07 && toe.y < 0.23)
}
assert(contacts > 4)
horse.dispose()
for (const hz of [30, 60, 120]) {
  d.reset()
  const controls = rig(new EventTarget(), d, { matches: false })
  const frame = () => controls.frame(1440, 900, 1 / hz, true, d.pos, d.angle)
  frame()
  const start = controls.camera.quaternion.clone()
  d.keys.add('s')
  for (let i = 0; i < hz; i++) {
    d.tick(1 / hz)
    frame()
  }
  assert(start.angleTo(controls.camera.quaternion) < 0.001)
  controls.toggle()
  d.keys.clear()
  d.keys.add('d')
  for (let i = 0; i < hz; i++) {
    d.tick(1 / hz)
    frame()
  }
  assert(start.angleTo(controls.camera.quaternion) < 0.001)
  assert.equal(controls.camera.fov, 49)
  controls.toggle()
  for (let i = 0; i < hz; i++) frame()
  assert(start.angleTo(controls.camera.quaternion) > 1)
  controls.dispose()
}
console.log('Pivot contacts, reverse camera, angle lock and tracking recovery passed.')

for (let i = 1; i <= 90; i++) {
  d.go(places[i % places.length].id, true)
  d.keys.add('w')
  if (i % 2) d.keys.add('a')
  for (let k = 0; k < 60 + (i % 34); k++) d.tick(0.01)
  d.keys.delete('a')
  for (let k = 0; k < 90 + (i % 45); k++) d.tick(0.01)
  const dest = places[(i * 7) % places.length].id
  d.go(dest)
  let arrived
  for (let k = 0; k < 2500 && !arrived; k++) arrived = d.tick(0.01)
  assert.equal(arrived, dest, 'Off-road recovery ' + i)
}
console.log('90 off-road automatic recoveries passed')
function speedTrial(gallop) {
  d.reset()
  d.pos.z = 8
  d.keys.add('w')
  if (gallop) d.keys.add('shift')
  for (let i = 0; i < 200; i++) d.tick(0.01)
  return { speed: d.speed / 0.355, meters: d.progress / 0.355 }
}
const canter = speedTrial(false),
  gallop = speedTrial(true)
assert(gallop.speed > 10.8 && gallop.meters > canter.meters * 1.5)
console.log({ canter, gallop })
