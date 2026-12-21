import { fir } from './timber'
import { routePost } from './details'
import * as T from 'three'
import { Batch, randomizer, pi } from './kit'
import {
  river,
  ground,
  incline,
  trees,
  tau,
  tracks,
  places,
  spawn,
  fork,
  ranch,
  ford,
  bend,
  camp,
  ridge,
  nearTrail,
  bridges,
  riverX,
  signposts,
  fences,
  onBridge,
} from './places'
import { dirt } from './trail'
import { balloon } from './models'

export function island(scene: T.Group, soil: T.Material) {
  const rand = randomizer(951),
    land = new Batch(),
    mud = new Batch(),
    bank = new Batch(),
    woods = new Batch()
  const y = (x: number, z: number) => 0.042 + incline(x, z)
  // Sample two river banks from the same center line used by riding and the atlas.
  for (let i = -108; i < 108; i++) {
    const z = i * 0.25
    for (const s of [-1, 1]) {
      const at = (v: number, t: number) => {
        const x = river(v) + s * t
        return [x, y(x, v), v]
      }
      for (let j = 1; j <= 37; j += 2) {
        const a = at(z, j),
          b = at(z + 0.25, j)
        const c =
          j < 3
            ? '#b99a60'
            : s === 1 && Math.abs(z) < 7
              ? '#91a34c'
              : rand() < 0.7
                ? '#aea44d'
                : '#a8a04e'
        land.quad(a, b, at(z + 0.25, j + 2), at(z, j + 2), c)
      }
      land.quad(
        at(z, 1),
        at(z + 0.25, 1),
        [river(z + 0.25) + 0.92 * s, y(riverX, z + 0.25) - 0.35, z + 0.25],
        [river(z) + 0.92 * s, y(riverX, z) - 0.35, z],
        '#96724a',
      )
    }
    bank.quad(
      [river(z) - 1.04, y(riverX, z) - 0.119, z],
      [river(z) + 1.04, y(riverX, z) - 0.119, z],
      [river(z + 0.25) + 1.04, y(riverX, z + 0.25) - 0.119, z + 0.25],
      [river(z + 0.25) - 1.04, y(riverX, z + 0.25) - 0.119, z + 0.25],
      '#479597',
    )
  }
  const clayColour = new T.Color('#ae7045')
  for (const [k, path] of tracks.entries()) {
    const edges = path.map(({ x, z }, j) => {
      const a = path[Math.max(0, j - 1)],
        b = path[Math.min(j + 1, path.length - 1)]
      const yaw = Math.atan2(b.x - a.x, b.z - a.z)
      const rut = 0.39 + 0.027 * Math.sin(x * 2.7 - z * 1.83)
      const verge = 1.02 + 0.064 * Math.sin(3 * x + z * 4) + 0.05 * rand()
      const fade = T.MathUtils.smoothstep(
        Math.min(
          Math.hypot(x - path[0].x, z - path[0].z),
          Math.hypot(x - path.at(-1)!.x, z - path.at(-1)!.z),
        ),
        0.34,
        1.51,
      )
      const patch = 0.79 + 0.18 * Math.cos(z * 3.34 + x * 2.96) + rand() * 0.08
      return [
        -verge,
        -0.87,
        -rut - 0.117,
        -rut - 0.07,
        -rut + 0.07,
        -rut + 0.125,
        0,
        rut - 0.13,
        rut - 0.07,
        rut + 0.07,
        rut + 0.12,
        0.87,
        verge,
      ].map((width, i) => {
        const u = x + width * Math.cos(yaw),
          v = z - width * Math.sin(yaw)
        const groove = [3, 4, 8, 9].includes(i)
        const shoulder = i === 0 || i === 12 ? 1.27 : i === 1 || i === 11 ? 1.13 : 1
        const intensity = groove
          ? (0.56 + 0.24 * Math.sin(7 * u + 5 * v)) * patch
          : shoulder * (0.98 + 0.13 * patch)
        return {
          point: [u, y(u, v) + 0.024 - k * 0.00068 - (groove ? 0.008 * fade : 0), v],
          tone: 1 + fade * (intensity - 1),
        }
      })
    })
    edges.forEach((e, j) => {
      if (!j) return
      const prev = edges[j - 1]
      // Interpolate wet and dry patches through a junction instead of cutting off the tracks.
      for (let i = 0; i < e.length - 1; i++) {
        const a = prev[i],
          b = prev[i + 1],
          c = e[i + 1],
          d = e[i]
        let base = mud.col.length
        mud.quad(a.point, b.point, c.point, d.point, '#ae7045')
        for (const { tone } of [a, b, c, a, c, d]) {
          mud.col[base++] = clayColour.r * tone
          mud.col[base++] = clayColour.g * tone
          mud.col[base++] = clayColour.b * tone
        }
      }
      for (const i of [0, e.length - 1]) {
        const [x, h, z] = e[i].point
        if (Math.abs(x - river(z)) < 1.15 || Math.abs(x) < 1.1 || Math.abs(z) < 1.1) continue
        for (let l = 0; l < 6; l++) {
          const dx = x + rand() * 0.34 - 0.17,
            dz = z + rand() * 0.34 - 0.17
          land.tri(
            [dx - 0.026, h - 0.04, dz],
            [dx + 0.028, h - 0.04, dz],
            [dx + 0.04, h + 0.04 + rand() * 0.12, dz + 0.03],
            l % 2 ? '#808337' : '#d3b650',
          )
        }
        if (rand() < 0.31) land.ball(x, h, z, 0.048, 0.03, 0.061, '#94714a')
      }
    })
  }
  // Pack the dirt into irregular fans at turnarounds and where the ruts converge.
  for (const p of [spawn, fork, ranch, ford, bend, ...places.slice(1).map((p) => p.stop), camp]) {
    const { x, z } = p,
      size = p === spawn ? 1.41 : 1.18
    const edge = Array.from({ length: 36 }, (_, j) => {
      const angle = (tau * j) / 36,
        r = size * (0.91 + rand() * 0.15)
      const u = x + Math.sin(angle) * r,
        v = z + Math.cos(angle) * r
      return [u, y(u, v) + 0.014, v]
    })
    for (let j = 0; j < edge.length; j++) {
      mud.tri([x, y(x, z) + 0.027, z], edge[j], edge[(j + 1) % edge.length], '#ae7045')
    }
  }
  land.ball(-0.43, 0.069, 4.53, 0.45, 0.006, 0.21, '#76523f')
  // Slightly crowned timber decks, chamfered banks, open approaches.
  for (const z of bridges) {
    const pt = (i: number, f: number, h = 0) => {
      const x = riverX + (i / 24 - 0.5) * 3.74
      return [x, ground(x, z) + h, z + f * 1.15]
    }
    for (let j = 0; j < 24; j++) {
      land.quad(
        pt(j, -1, 0.009),
        pt(j, 1, 0.009),
        pt(j + 0.97, 1, 0.009),
        pt(j + 0.97, -1, 0.009),
        ['#845437', '#a56a43', '#95603a'][j % 3],
      )
      for (const f of [-1, 1]) {
        land.beam(pt(j, f, -0.057), pt(j + 1, f, -0.057), 0.11, '#5e3928')
        if (j % 4 === 0) {
          land.beam(pt(j, f, -0.26), pt(j, f, 0.43), 0.092, '#644027')
          land.beam(pt(j, f, 0.31), pt(j + 4, f, 0.31), 0.054, '#a16a3e')
        }
      }
    }
    for (const f of [-1, 1]) land.beam(pt(24, f, -0.26), pt(24, f, 0.43), 0.092, '#644027')
  }
  // Stone walls and split rails leave the crossroads open.
  const rails = new Batch(),
    posts = new Batch()
  for (const [n, [x, z, u, v]] of fences.entries()) {
    const point = (t: number, h: number) => {
      const a = x + t * (u - x),
        b = z + t * (v - z)
      return [a, y(a, b) + h, b]
    }
    if (n === 7 || n === 8) {
      for (let j = 0; j < 7; j++)
        for (let k = 0; k < 3; k++)
          land.beam(
            point(j / 7, k * 0.11 + 0.06),
            point((j + 1) / 7, k * 0.11 + 0.06),
            0.108,
            k === 2 ? '#dec6a6' : j % 2 ? '#a0785e' : '#996c54',
          )
      continue
    }
    for (let i = 0; i <= 4; i++) {
      const [a, h, b] = point(i / 4, 0)
      posts.box(a, h + 0.234, b, 0.078, 0.52, 0.078, i % 2 ? '#593822' : '#75492d', 0.1, rand() * 0.06)
      posts.box(a, h + 0.5, b, 0.081, 0.017, 0.082, '#c5925b')
      if (i === 4) continue
      for (const l of [0.19, 0.39]) {
        rails.beam(point(i / 4, l), point((i + 1) / 4, l), 0.053, n % 2 ? '#935d36' : '#855132')
        rails.beam(point(i / 4, l + 0.026), point((i + 1) / 4, l + 0.026), 0.012, '#c69162')
      }
      if (n % 3 === 2) rails.beam(point(i / 4, 0.14), point((i + 1) / 4, 0.41), 0.038, '#805238')
    }
  }

  for (let i = 0; i < 60; i++) {
    const a = (i * tau) / 60,
      x = 27 * Math.sin(a),
      z = 23 * Math.cos(a)
    woods.ball(x, 0.1, z, 4.1, 2 + rand() * 3, 3.5, i % 2 ? '#857847' : '#576239')
  }
  for (let j = -6; j <= 6; j++) {
    const x = j * 4,
      z = -25 - rand() * 3,
      h = 5 + rand() * 5 + (Math.abs(j) < 2 ? 3 : 0)
    const edge = (i: number, f: number) => [
      x + (Math.sin((i * pi) / 6) * 6 + 1.53) * f,
      h * (1 - f),
      z + Math.cos((i * pi) / 6) * 5 * f,
    ]
    const snow = (i: number) => edge(i, 0.23 + 0.14 * Math.sin(i * 4.71 + j))
    for (let i = 0; i < 12; i++) {
      woods.tri([x, h, z], snow(i), snow(i + 1), i % 3 ? '#fff9ee' : '#beccd4')
      woods.quad(snow(i), snow(i + 1), edge(i + 1, 1), edge(i, 1), i % 2 ? '#65758a' : '#78818b')
    }
  }
  // Vary grass density in loose patches, keeping the riding lines open.
  for (let i = 0; i < 210; i++) {
    const x = rand() * 36 - 18,
      z = rand() * 30 - 15
    if (nearTrail(x, z, 1.61) || Math.abs(x - river(z)) < 1.42) continue
    for (let j = 0; j < 15; j++) {
      const a = x + rand() * 0.57,
        b = z + rand() * 0.31,
        h = y(a, b),
        l = 0.056 + rand() * 0.111
      land.tri(
        [a - 0.018, h - 0.027, b],
        [a + 0.018, h - 0.021, b],
        [a + 0.044, h + l, b + 0.027],
        j % 2 ? '#827d33' : '#d9b95c',
      )
      if (j % 6 === 0)
        land.tri(
          [a + 0.012, h + l - 0.021, b],
          [a + 0.075, h + l, b],
          [a + 0.033, h + l + 0.033, b + 0.017],
          i % 2 ? '#f4d177' : '#fff2bf',
        )
    }
  }
  const pine = new Batch()
  fir(pine, 0, 0, 1, rand)
  for (const [x, z, angle, kind, size] of signposts)
    routePost(scene, posts, x, y(x, z), z, angle, size, kind)
  const prototype = pine.mesh(),
    forest = new T.InstancedMesh(prototype.geometry, prototype.material, trees.length + 112),
    dummy = new T.Object3D()
  forest.name = 'Canopy'
  forest.receiveShadow = true
  for (let i = 0; i < forest.count; i++) {
    const a = ((i - trees.length) * tau) / 112
    const [x, z, r] = trees[i] ?? [ridge(a).x, ridge(a).z, 0.082]
    const h = rand() * 1.47 + 1.08,
      base = y(x, z)
    if (
      (i < trees.length && i % 2 === 1) ||
      (i >= trees.length && (Math.abs(x - river(z)) < 1.1 || (x > 10 && z < -8)))
    ) {
      dummy.scale.setScalar(0)
    } else {
      if (i >= trees.length) woods.ball(x, base, z, 0.57, 0.28 + rand() * 0.3, 0.52, '#938558')
      woods.tube(x, base + h * 0.23, z, r, h * 0.48, '#67432b', r * 0.62, 7)
      woods.tube(x, base + 0.008, z, r * 3.6, 0.012, '#878445', r * 3.6, 9)
      dummy.position.set(x, base, z)
      dummy.scale.setScalar(h)
      dummy.rotation.y = i
    }
    dummy.updateMatrix()
    forest.setMatrixAt(i, dummy.matrix)
  }
  const waves = new T.InstancedMesh(
    new T.BoxGeometry(0.16, 0.005, 0.019),
    new T.MeshBasicMaterial({ color: '#a5d5c8' }),
    80,
  )
  waves.frustumCulled = false
  const air = balloon()
  const woodwork = rails.mesh(),
    uprights = posts.mesh()
  woodwork.name = uprights.name = 'Timber'
  scene.add(
    forest,
    woods.mesh(),
    land.mesh(),
    bank.mesh(),
    uprights,
    woodwork,
    dirt(mud, soil),
    air,
    waves,
  )
  return (t: number) => {
    air.position.set(-9 + 4 * Math.sin(t * 0.09), 5 + 0.28 * Math.sin(t * 0.5), -9)
    for (let i = 0; i < waves.count; i++) {
      const z = ((i * 0.437 + t * 0.47) % 35) - 17.5,
        x = river(z) + 0.78 * Math.sin(i * 9)
      dummy.scale.set(onBridge(x, z) ? 0 : 0.9 + 0.49 * Math.sin(t * 2 + i), 1, 1)
      dummy.rotation.y = 0.1
      dummy.position.set(x, y(x, z) - 0.11, z)
      dummy.updateMatrix()
      waves.setMatrixAt(i, dummy.matrix)
    }
    waves.instanceMatrix.needsUpdate = true
  }
}
