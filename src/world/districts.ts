import { manhattan } from './manhattan'
import { orchards, countrysideLife } from './pasture'
import type { Climate } from '../climate'
import * as T from 'three'
import { Batch, pi, slate, white, gold, red, timber, cyan, glass } from './kit'
import { campus, house, temple, lab } from './models'
import { label, banner } from './details'
import { places, ground, distance, type Point } from './places'
import { troop } from './troop'
import { island } from './island'

export function district(group: T.Group, soil: T.Material) {
  const landscape = island(group, soil),
    foliage = orchards(group),
    wildlife = countrysideLife(group)
  let city: ReturnType<typeof manhattan>
  const regions = places.map((p) => {
    const local = new T.Group(),
      b = new Batch(),
      anim: ((t: number) => void)[] = []
    local.position.set(p.x, ground(p.x, p.z) - 0.012, p.z)
    local.rotation.y = p.rotation
    local.name = p.id
    group.add(local)
    const sign = (text: string, y: number, z: number, width: number, color = '#174e45', x = 0) =>
      label(local, text, x, y, z, width, color)
    const arch = (w: number, h: number, depth: number) => {
      b.box(0, h / 2, 0, w * 2, h, depth * 2, '#ad6247')
      b.box(0, h + 0.035, 0, w * 2 + 0.21, 0.16, depth * 2 + 0.12, slate)
      for (let i = -2; i <= 2; i++) {
        const x = i * w * 0.384
        b.box(x, 0.54, depth, 0.27, 0.79, 0.065, glass)
        b.box(x, 0.56, depth + 0.039, 0.021, 0.78, 0.02, gold)
        b.box(x, 0.91, depth + 0.038, 0.36, 0.06, 0.09, white)
        b.box(x - 0.18, 0.49, depth + 0.05, 0.055, 0.98, 0.12, white)
      }
      b.box(0, 0.06, depth + 0.04, w * 2, 0.12, 0.28, '#d3b28a')
    }
    switch (p.id) {
      case 'about': {
        temple(b, 0, 0)
        anim.push(banner(local, b, -1.08, 3.36, 1.03, true, 0.84))
        for (const x of [-0.3, 0.3]) b.box(0.7 + x, 0.58, 1.19, 0.05, 0.88, 0.05, timber)
        b.box(0.7, 1.04, 1.19, 0.71, 0.06, 0.07, timber)
        const brass = new Batch(),
          cloth = new Batch()
        brass.tube(0, -0.19, 0, 0.16, 0.25, gold, 0.061, 14)
        brass.ball(0, -0.329, 0, 0.047, 0.05, 0.047, slate)
        const bell = brass.mesh()
        bell.position.set(0.7, 1.04, 1.2)
        for (let j = -14; j < 14; j++) {
          const x = j * 0.372,
            h = 2.96 + x * x * 0.037
          cloth.beam([x, h, 0], [x + 0.372, 2.96 + (x + 0.372) ** 2 * 0.037, 0], 0.016, timber)
          cloth.quad(
            [x, h, 0],
            [x + 0.32, h + x * 0.025, 0],
            [x + 0.32, h - 0.28 + x * 0.025, 0],
            [x, h - 0.28, 0],
            ['#3d659e', white, red, '#299265', gold][(j + 15) % 5],
          )
        }
        const prayer = cloth.mesh()
        prayer.position.z = -1.15
        local.add(bell, prayer)
        anim.push((t) => {
          bell.rotation.z = 0.11 * Math.sin(t * 1.76)
          prayer.rotation.x = 0.061 * Math.cos(t * 2)
        })
        for (const x of [-3.75, 3.75]) {
          b.tube(x, 0.15, -0.11, 0.55, 0.28, '#a69278', 0.61, 16)
          b.tube(x, 0.304, -0.11, 0.511, 0.038, '#348896', 0.511, 16)
          b.tube(x, 0.56, -0.11, 0.112, 0.52, '#9e8970', 0.08, 10)
          b.ball(x, 0.9, -0.11, 0.134, 0.136, 0.134, white)
        }
        for (let j = -6; j < 7; j++)
          for (let k = 0; k < 5; k++)
            b.box(
              j * 0.4,
              0.007,
              1.37 + k * 0.25,
              0.389,
              0.021,
              0.241,
              (j + k) % 2 ? '#c39275' : '#ca997a',
            )
        break
      }
      case 'home':
        b.box(0, 0.76, 0, 0.107, 1.57, 0.11, '#68432d')
        ;['↑  NEPAL', 'ATU  →', '←  STUDIO', '↓  AI LAB'].forEach((txt, i) => {
          const y = 1.39 - i * 0.244,
            x = (i % 2 ? 1 : -1) * 0.071
          b.box(x, y, 0.06, 1.14, 0.234, 0.073, '#603921')
          sign(txt, y, 0.099, 1, i % 2 ? '#865536' : '#784628', x)
        })
        break
      case 'tea':
      case 'namaste': {
        house(b, 0, 0, 1, '#703c2e')
        for (const side of [-1, 1]) {
          for (let j = -2; j <= 2; j++)
            b.box(side * 0.49 + 0.068 * j, 0.605, 0.69, 0.026, 0.5, 0.04, '#552e24')
          for (const h of [0.38, 0.6, 0.83]) b.box(side * 0.49, h, 0.69, 0.36, 0.034, 0.04, '#502b23')
        }
        sign(p.id === 'tea' ? 'CHIYA' : 'MOMO', 1.108, 0.819, 1.04, '#953926')
        for (let i = -5; i <= 5; i++)
          b.box(i * 0.137, 0.95, 0.71, 0.083, 0.083, 0.026, i % 2 ? white : red, 0, pi / 4)
        const steam = new T.InstancedMesh(
            new T.IcosahedronGeometry(0.111),
            new T.MeshBasicMaterial({
              color: '#fff5df',
              transparent: true,
              opacity: 0.26,
              depthWrite: false,
            }),
            6,
          ),
          d = new T.Object3D()
        steam.frustumCulled = false
        local.add(steam)
        anim.push((t) => {
          for (let i = 0; i < 6; i++) {
            const u = (i / 6 + t * 0.32) % 1
            d.position.set(0.39 + u * u * 0.41, 1.77 + u, -0.21 + 0.052 * Math.sin(t + i))
            d.scale.setScalar(0.4 + Math.sin(u * pi))
            d.updateMatrix()
            steam.setMatrixAt(i, d.matrix)
          }
          steam.instanceMatrix.needsUpdate = true
        })
        break
      }
      case 'education':
        campus(b, 0, 0)
        anim.push(campusWalk(local, b))
        anim.push(banner(local, b, -1.79, 2.95, 0.81, false, 1.04))
        sign('ARKANSAS TECH', 0.432, 1.05, 0.743)
        break
      case 'research':
        lab(b, 0, 0)
        sign('VISION LAB', 1.226, 1.48, 1.09, '#143650')
        break
      case 'new-york':
        city = manhattan(local, b)
        break
      case 'experience':
        arch(2, 1.98, 0.932)
        for (let i = 0; i < 4; i++) {
          const x = i * 0.98 - 1.47
          b.box(x, 1.424, 0.95, 0.88, 0.59, 0.1, slate)
          b.box(x, 1.424, 1.006, 0.807, 0.5, 0.04, '#275065')
          for (let j = 0; j < 4; j++)
            b.box(
              x - 0.093,
              j * 0.061 + 1.35,
              1.031,
              j % 2 ? 0.372 : 0.512,
              0.023,
              0.012,
              j % 2 ? gold : cyan,
            )
          sign(
            ['Omnicom', 'OLE Nepal', 'MeroSiksha', 'YoungInnovations'][i],
            1.11,
            1.039,
            0.946,
            '#542d22',
            x,
          )
        }
        sign('ENGINEERING', 2, 1.009, 1.65, '#1d3946')
        break
      case 'leadership':
      case 'cv':
        arch(1, 1.53, 0.716)
        b.box(0, 1.674, 0, 2.12, 0.079, 1.579, gold)
        sign(p.id === 'cv' ? 'LIBRARY · CV' : 'STUDENT COUNCIL', 1.315, 0.732, 1.7)
        break
      case 'contact':
        house(b, 0, 0, 1, '#95442c')
        sign('POST OFFICE', 1.136, 0.798, 1.2, '#702f24')
        break
      case 'outlook':
        b.tube(0, 0.45, 0, 0.068, 0.91, slate)
        b.tube(0, 0.93, 0, 0.104, 0.75, timber, 0.145, 14, 0, 0, 1.31)
        b.tube(0, 1.04, 0.382, 0.151, 0.067, gold, 0.162, 14, 0, 0, 1.31)
        anim.push(banner(local, b, -0.57, 2, 0.12, true, 0.6))
        break
      case 'gym':
        for (let i = -1; i < 2; i++) b.tube(i * 0.91, 0.684, 0, 0.044, 1.36, slate)
        b.box(0, 1.32, 0, 1.9, 0.063, 0.06, gold)
        sign('GYM', 1.34, 0.047, 0.67)
        break

      default: {
        const fish = p.id.endsWith('aquascan'),
          shrimp = p.id.endsWith('counting')
        b.box(0, 0.32, 0, 2, 0.65, 1.1, slate)
        b.box(0, 0.95, -0.14, 2, 0.86, 0.81, fish || shrimp ? '#258793' : '#253249')
        b.box(0, 1.4, 0, 2.04, 0.11, 1.18, white)
        sign(fish ? 'AquaScan' : shrimp ? 'Shrimp · YOLOv11' : p.name, 0.424, 0.56, 1.76, '#102a42')
        for (const s of [-1, 1]) b.box(0.947 * s, 0.983, 0.447, 0.059, 0.852, 0.062, slate)
        if (fish || shrimp) {
          const school = new Batch()
          for (let i = 0; i < 5; i++) {
            const x = i * 0.251 - 0.51,
              y = 0.995 + Math.sin(i * 4) * 0.187
            school.ball(x, y, 0.385, 0.124, shrimp ? 0.031 : 0.062, 0.041, i % 2 ? gold : white)
            school.tri(
              [x - 0.093, y, 0.385],
              [x - 0.179, y + 0.061, 0.385],
              [x - 0.179, y - 0.061, 0.385],
              red,
            )
            school.ball(x + 0.073, y + 0.004, 0.426, 0.014, 0.014, 0.014, slate)
            if (shrimp)
              for (let j = 0; j < 4; j++)
                school.beam(
                  [x + 0.024 * j, y, 0.39],
                  [x + 0.024 * j - 0.033, y - 0.07, 0.391],
                  0.009,
                  '#ffb794',
                )
          }
          const batch = school.mesh()
          local.add(batch)
          anim.push((t) => {
            batch.position.set(0.238 * Math.sin(t), 0.05 * Math.sin(3 * t), 0)
          })
        } else {
          for (let i = -8; i <= 8; i++)
            for (let j = -3; j < 4; j++) {
              if (p.id === 'skills' && i % 3 === 0) continue
              const active = p.id.includes('snn')
                ? j === Math.round(Math.sin(i) * 2)
                : (i - j) ** 2 + (j + 1) ** 2 < 9
              b.box(
                i * 0.097,
                0.997 + j * 0.082,
                0.293,
                0.08,
                0.068,
                0.019,
                active ? gold : (i * j) % 3 ? '#376380' : cyan,
              )
            }
        }
      }
    }
    const shell = b.mesh()
    shell.name = 'Facade'
    local.add(shell)
    return { p, local, anim }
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
  ) => {
    for (const { p, local, anim } of regions) {
      const d = distance(p, pos)
      local.visible = wide || d < 27
      if (d < 14 && t !== last) for (const run of anim) run(t)
    }
    if (t !== last || t === 0) {
      plane.position.set(34 - ((t * 2.23) % 68), 6.47, -11)
      landscape(t)
      foliage(env)
      wildlife(t, pos, env, low)
      if (Math.hypot(pos.x - 13.2, pos.z + 10.7) < 19) city(t, env, low)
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
