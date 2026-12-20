import { covey } from './encounters'
import { manhattan } from './manhattan'
import { orchards, countrysideLife } from './pasture'
import type { Climate } from '../climate'
import * as T from 'three'
import { Batch, pi, slate, white, red } from './kit'
import { campus } from './campus'
import { temple } from './temple'
import { stable } from './stable'
import { center } from './center'
import { label, banner } from './details'
import { places, ground, distance, type Point } from './places'
import { troop } from './troop'
import { island } from './island'

export function district(group: T.Group, soil: T.Material) {
  const landscape = island(group, soil),
    flush = covey(group),
    foliage = orchards(group),
    wildlife = countrysideLife(group)
  let city: ReturnType<typeof manhattan>
  const regions = places.map((p) => {
    const local = new T.Group(),
      b = new Batch(),
      trim = new Batch(),
      fine = new Batch(),
      near = new T.Group(),
      anim: ((t: number, wind: number) => void)[] = []
    local.position.set(p.x, ground(p.x, p.z) - 0.012, p.z)
    local.rotation.y = p.rotation
    local.name = p.id
    group.add(local)
    switch (p.id) {
      case 'home': {
        anim.push(stable(local, b, trim, near, fine))
        trim.box(2.24, 0.65, 1.51, 0.087, 1.34, 0.087, '#573321')
        ;['↑ Nepal', 'ATU →', '↗ New York', '↓ Research'].forEach((txt, i) => {
          label(
            near,
            txt,
            2.24,
            1.253 - i * 0.195,
            1.567,
            0.9,
            i % 2 ? '#74452d' : '#5e3121',
            0.16,
          ).userData.route = ['about', 'education', 'experience', 'research'][i]
        })
        break
      }
      case 'about':
        anim.push(temple(local, b, trim, near, fine))
        break
      case 'education':
        campus(trim, 0, 0)
        b.box(0, 0.735, 0, 3.71, 1.47, 1.276, '#ac643e')
        b.tube(0, 1.632, 0, 1.41, 0.38, '#ad523d', 0.68, 4, pi / 4)
        b.box(0, 1.973, 0, 0.24, 0.61, 0.24, white)
        anim.push(campusWalk(near, fine), banner(local, trim, -2.24, 2.521, 1.8, false, 0.914))
        label(near, 'ARKANSAS TECH', 0, 0.432, 1.05, 0.743, '#174e45')
        break
      case 'research':
        anim.push(center(local, b, trim, near, fine))
        break
      case 'experience':
        city = manhattan(local, b, trim, fine)
        break
    }
    near.add(fine.mesh())
    const mid = trim.mesh()
    mid.name = 'Facade'
    local.add(mid, near)
    const shell = b.mesh()
    shell.name = 'Facade'
    local.add(shell)
    return { p, local, anim, near, mid, shell }
  })
  const monkeys = troop(group)
  const flight = new Batch()
  flight.box(0, 0, 0, 0.15, 0.11, 1.92, white)
  flight.tube(0, 0, 0, 0.14, 1.55, white, 0.061, 9, 0, pi / 2)
  flight.box(0.64, 0.14, 0, 0.18, 0.24, 0.05, red, 0, 0.3)
  flight.box(0.65, 0.04, 0, 0.15, 0.05, 0.6, red)
  const plane = flight.mesh()
  group.add(plane)
  let last = -1
  return (
    t: number,
    pos: Point,
    wide: boolean,
    env: Climate,
    neigh: number,
    speed: number,
    low: boolean,
    heading: number,
  ) => {
    for (const { p, local, anim, near, mid, shell } of regions) {
      const d = distance(p, pos)
      local.visible = wide || d < 27
      if (!local.visible) continue
      const radius = low ? 5.5 : 7.3
      near.visible = d < radius + (near.visible ? 1 : 0)
      mid.visible = d < (low ? 12 : 16) + (mid.visible ? 1 : 0)
      if (p.id === 'education') shell.visible = !mid.visible
      if (d < 15 && t !== last) for (const run of anim) run(t, 0.67 + env.storm * 0.33)
    }
    if (t !== last || t === 0) {
      plane.position.set(34 - ((t * 2.23) % 68), 6.47, -11)
      flush(t, pos, heading, env, neigh, speed, low)
      landscape(t)
      foliage(env)
      wildlife(t, pos, env, low)
      if (distance(pos, places[3]) < 19) city(t, env, low)
      monkeys(t, pos, neigh, speed, low)
      plane.visible = env.storm < 0.6
    }
    last = t
  }
}

// A pair of students on the sidewalk. One instanced mesh for all moving parts.
function campusWalk(local: T.Group, b: Batch) {
  b.box(0, 0.019, 1.38, 5.36, 0.03, 0.46, '#c7b28e')
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 6; j++)
      b.ball((0.54 + j * 0.221) * sign, 0.14, 0.991, 0.169, 0.161, 0.139, '#506337')
  }
  const people = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshLambertMaterial(), 18)
  const dummy = new T.Object3D(),
    offset = new T.Object3D(),
    tint = new T.Color()
  people.frustumCulled = false
  people.visible = false
  local.add(people)
  let n = 0
  function part(x: number, y: number, z: number, w: number, h: number, d: number, c: string, tilt = 0) {
    offset.position.set(x, y, z)
    offset.scale.set(w, h, d)
    offset.rotation.z = tilt
    offset.updateMatrix()
    offset.matrix.premultiply(dummy.matrix)
    people.setMatrixAt(n, offset.matrix)
    if (!people.visible) people.setColorAt(n, tint.set(c))
    n++
  }
  return (t: number) => {
    n = 0
    for (let i = 0; i < 2; i++) {
      const u = t * 0.196 + i * 0.156,
        pace = Math.cos(u),
        step = Math.sin(t * 8 + i * 2.7) * pace,
        shirt = i ? '#205d51' : '#9d4936'
      dummy.position.set(2.41 * Math.sin(u), 0.034 + 0.011 * step * step, 1.31 + 0.146 * i)
      dummy.rotation.y = pi * (0.5 - 0.5 * Math.tanh(12 * pace))
      dummy.scale.setScalar(i ? 0.95 : 1)
      dummy.updateMatrix()
      part(0, 0.266, 0, 0.099, 0.18, 0.129, shirt)
      part(-0.068, 0.262, 0, 0.058, 0.149, 0.12, '#884d26')
      part(0.012, 0.409, 0, 0.099, 0.109, 0.098, i ? '#ac6741' : '#d99a6c')
      part(-0.003, 0.455, 0, 0.112, 0.046, 0.111, '#382619')
      part(-0.036, 0.427, 0, 0.039, 0.059, 0.109, '#382619')
      for (const side of [-1, 1]) {
        part(step * 0.036 * side, 0.093, 0.032 * side, 0.045, 0.186, 0.05, slate, 0.41 * step * side)
        part(-step * 0.024 * side, 0.263, 0.078 * side, 0.046, 0.171, 0.036, shirt, -0.296 * step * side)
      }
    }
    people.visible = true
    people.instanceMatrix.needsUpdate = true
  }
}
