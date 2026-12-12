import { strict as assert } from 'node:assert'
import { Scene } from 'three'
import { driving } from '../src/world/drive.ts'
import { distance, places, stopAt } from '../src/world/places.ts'
import { physics } from '../src/world/physics.ts'
const d = driving([])
for (const from of places)
  for (const to of places) {
    d.go(from.id, true)
    d.go(to.id)
    let arrival = ''
    for (let step = 0; step < 1500 && !arrival; step++) arrival = d.tick(0.01)
    assert.equal(arrival, to.id, from.id + ' to ' + to.id)
    assert(distance(d.pos, stopAt(to)) < 0.06)
  }
console.log(places.length ** 2, 'automatic trips reached the correct destination')
d.reset()
d.go('leadership')
d.keys.add('w')
for (let i = 0; i < 60; i++) d.tick(0.01)
assert.equal(d.target, '')
assert(d.speed > 2)
d.keys.clear()
d.keys.add('a')
d.keys.add(' ')
d.tick(0.01)
assert(d.brake && d.drift && d.steering > 0)
d.reset()
d.keys.add('s')
d.tick(0.01)
assert(d.speed < 0)
assert(!d.clear(16.22, -1.36) && !d.clear(-16, -1.22) && !d.clear(9.71, 1.1))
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
const cone = kind('cone')[0],
  box = kind('box')[0]
assert.equal(cone.body.sleepState, 2)
Object.assign(d.pos, { x: 2.2, z: 3.91 })
d.keys.add('w')
let turn = 1,
  impact = 0
for (let i = 0; i < 160; i++) {
  impact = Math.max(advance(1), impact)
  turn = Math.min(turn, Math.abs(cone.body.quaternion.w))
}
assert(impact > 1 && turn < 0.95)
assert(box.start.distanceTo(box.body.position) > 0.4)
d.reset()
sim.reset()
for (const p of sim.props) assert(p.start.almostEquals(p.body.position))
advance(300)
const top = kind('crate')[2]
assert(top.body.position.y > 0.64)
Object.assign(d.pos, { x: 7.82, z: 1.92 })
d.keys.add('w')
assert(advance(160) > 2)
assert(top.start.distanceTo(top.body.position) > 1 && top.body.position.y < 0.6)
d.reset()
top.body.position.x += 10
advance(465)
assert(top.start.distanceTo(top.body.position) < 0.8)
console.log(
  'Takeover, brake, drift, reverse, permanent obstacles, sleep, cone rotation, box sliding, crate collapse and recovery passed.',
)
