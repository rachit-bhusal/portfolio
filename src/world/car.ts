import * as T from 'three'
import { Batch, pi } from './kit'
import { ground, lane } from './places'
import type { Driver } from './drive'

const red = '#f50a13',
  black = '#10121b',
  rim = '#c1cad1'
function shadeMap() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!,
    r = g.createRadialGradient(64, 64, 8, 64, 64, 64)
  r.addColorStop(0, '#100e18ed')
  r.addColorStop(0.52, '#130e18a8')
  r.addColorStop(1, '#100e1800')
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(c)
}
function skyMap() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 256
  const g = c.getContext('2d')!,
    r = g.createLinearGradient(0, 0, 0, 256)
  for (const [v, col] of [
    [0, '#75bafa'],
    [0.42, '#fff9de'],
    [0.5, '#e6faff'],
    [0.51, '#24394a'],
    [0.71, '#7a8245'],
    [1, '#93855d'],
  ] as const)
    r.addColorStop(v, col)
  g.fillStyle = r
  g.fillRect(0, 0, 512, 256)
  g.fillStyle = 'white'
  g.fillRect(45, 28, 100, 63)
  g.fillRect(300, 54, 133, 24)
  const env = new T.CanvasTexture(c)
  env.mapping = T.EquirectangularReflectionMapping
  env.colorSpace = T.SRGBColorSpace
  return env
}
export function berlinetta(scene: T.Scene) {
  const group = new T.Group(),
    body = new T.Group(),
    shell = new Batch(),
    trim = new Batch(),
    canopy = new Batch(),
    lights = new Batch(),
    rear = new Batch()
  const env = skyMap(),
    texture = shadeMap()
  const paint = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.42,
    roughness: 0.235,
    envMap: env,
    envMapIntensity: 1.22,
    side: T.DoubleSide,
  })
  const glass = new T.MeshStandardMaterial({
    color: '#091828',
    metalness: 0.46,
    roughness: 0.15,
    envMap: env,
    envMapIntensity: 0.55,
    side: T.DoubleSide,
  })
  // Cross sections run tail to nose, each with a separate shoulder, wheel arch and belt line.
  const stations = [
    [-0.705, 0.248, 0.238, 0.22],
    [-0.665, 0.306, 0.288, 0.275],
    [-0.51, 0.329, 0.312, 0.277],
    [-0.414, 0.344, 0.359, 0.279],
    [-0.256, 0.312, 0.274, 0.253],
    [-0.11, 0.299, 0.25, 0.257],
    [0.19, 0.294, 0.242, 0.246],
    [0.32, 0.327, 0.33, 0.228],
    [0.425, 0.343, 0.359, 0.215],
    [0.54, 0.328, 0.318, 0.194],
    [0.68, 0.273, 0.21, 0.173],
    [0.726, 0.18, 0.154, 0.148],
  ]
  const wheels: { pivot: T.Group; wheel: T.Mesh; z: number }[] = []
  const shadowMat = new T.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  })
  const shadows = new T.Group()
  scene.add(shadows)
  const patches: T.BufferAttribute[] = []
  function shadow(x: number, z: number, w: number, d: number) {
    const geometry = new T.PlaneGeometry(w, d, x ? 2 : 6, x ? 3 : 12)
    geometry.rotateX(-pi / 2)
    geometry.translate(x, 0, z)
    patches.push(geometry.getAttribute('position') as T.BufferAttribute)
    shadows.add(new T.Mesh(geometry, shadowMat))
  }
  shadow(0, 0, 1.14, 1.96)
  const lamps = new T.MeshBasicMaterial({ color: 0xffffff }),
    tails = new T.MeshBasicMaterial({ color: 0xdd1111 })
  for (const s of [-1, 1]) {
    const profile = ([z, w, y, h]: number[]) => {
      const a = Math.abs(Math.abs(z) - 0.42)
      const floor = a < 0.165 ? 0.145 + Math.sqrt(0.165 ** 2 - a * a) : 0.082
      return [
        [0, h, z],
        [s * w * 0.62, h + 0.006, z],
        [s * w * 0.86, y, z],
        [s * w, y - 0.047, z],
        [s * w, Math.min(floor, y - 0.05), z],
        [s * w * 0.86, 0.084, z],
      ]
    }
    for (let i = 1; i < stations.length; i++) {
      const a = profile(stations[i - 1]),
        b = profile(stations[i])
      for (let j = 0; j < 4; j++) shell.quad(a[j], a[j + 1], b[j + 1], b[j], red)
    }
    // Windshield, roof rails, side glass and rear glass
    const roof = [
      [-0.49, 0.207, 0.269],
      [-0.21, 0.215, 0.405],
      [-0.084, 0.221, 0.423],
      [0.061, 0.212, 0.411],
      [0.344, 0.231, 0.23],
    ]
    for (let i = 1; i < roof.length; i++) {
      const [z, w, h] = roof[i - 1],
        [v, u, k] = roof[i]
      const a = [s * w, h, z],
        b = [s * u, k, v]
      ;(i === 1 || i === 4 ? canopy : shell).quad([0, h, z], a, b, [0, k, v], red)
      canopy.quad(a, b, [s * 0.261, 0.243, v], [s * 0.261, 0.249, z], black)
      shell.beam(a, b, 0.016, red)
    }
    shell.beam([s * 0.219, 0.403, -0.19], [s * 0.262, 0.251, -0.285], 0.021, red)
    shell.beam([s * 0.224, 0.409, 0.064], [s * 0.27, 0.246, 0.309], 0.022, red)
    shell.beam([s * 0.283, 0.24, 0.179], [s * 0.348, 0.284, 0.173], 0.02, black)
    shell.ball(s * 0.363, 0.282, 0.17, 0.048, 0.027, 0.055, red)
    shell.box(s * 0.286, 0.127, 0, 0.034, 0.109, 0.475, red)
    trim.box(s * 0.307, 0.079, 0, 0.056, 0.039, 0.592, black)
    trim.tri([s * 0.316, 0.205, -0.249], [s * 0.31, 0.119, -0.208], [s * 0.304, 0.167, 0.066], black)
    trim.box(s * 0.241, 0.211, -0.701, 0.122, 0.098, 0.028, black)
    trim.box(s * 0.175, 0.135, -0.701, 0.19, 0.047, 0.04, black)
    rear.box(s * 0.187, 0.23, -0.718, 0.206, 0.026, 0.016, red)
    trim.box(s * 0.226, 0.128, 0.671, 0.116, 0.068, 0.042, black)
    lights.beam([s * 0.181, 0.201, 0.666], [s * 0.263, 0.269, 0.54], 0.026, '#ffffff')
    lights.beam([s * 0.18, 0.199, 0.666], [s * 0.267, 0.204, 0.659], 0.022, '#ffffff')
    for (const z of [-0.42, 0.42]) {
      const pivot = new T.Group(),
        w = new Batch()
      pivot.position.set(s * 0.272, 0.147, z)
      group.add(pivot)
      const parts: [[number, number, string], ...[number, number, string][]] = [
        [0.147, 0.104, '#12131b'],
        [0.12, 0.108, '#303039'],
        [0.107, 0.111, rim],
        [0.097, 0.114, black],
        [0.076, 0.117, '#646472'],
        [0.022, 0.137, '#ffc542'],
      ]
      for (const [r, width, c] of parts) w.tube(0, 0, 0, r, width, c, r, 24, 0, pi / 2)
      for (let j = 0; j < 10; j++) {
        const a = (j * pi) / 5
        w.beam([s * 0.068, 0, 0], [s * 0.064, 0.105 * Math.cos(a), 0.105 * Math.sin(a)], 0.012, rim)
      }
      const wheel = w.mesh()
      const caliper = new Batch()
      caliper.box(s * 0.061, 0.016, -0.064, 0.008, 0.073, 0.028, '#ff5814')
      pivot.add(wheel, caliper.mesh())
      wheels.push({ pivot, wheel, z })
      shadow(s * 0.272, z, 0.275, 0.42)
    }
    trim.tube(s * 0.18, 0.116, -0.724, 0.041, 0.055, rim, 0.041, 12, 0, 0, pi / 2)
    trim.tube(s * 0.18, 0.116, -0.728, 0.032, 0.057, black, 0.032, 12, 0, 0, pi / 2)
  }
  trim.box(0, 0.088, 0, 0.518, 0.055, 1.417, black)
  shell.box(0, 0.13, 0.687, 0.405, 0.067, 0.062, red)
  trim.box(0, 0.114, 0.72, 0.313, 0.06, 0.021, black)
  for (let i = -3; i <= 3; i++) trim.box(i * 0.036, 0.115, 0.732, 0.008, 0.054, 0.005, '#394150')
  trim.box(0, 0.078, 0.671, 0.575, 0.026, 0.092, black)
  shell.box(0, 0.207, -0.689, 0.55, 0.142, 0.05, red)
  trim.box(0, 0.214, -0.719, 0.5, 0.065, 0.018, black)
  rear.box(0, 0.234, -0.731, 0.546, 0.013, 0.008, red)
  trim.box(0, 0.091, -0.681, 0.562, 0.044, 0.114, black)
  for (let k = -3; k <= 3; k++) trim.box(k * 0.076, 0.069, -0.682, 0.014, 0.059, 0.122, black)
  shell.box(0, 0.288, -0.675, 0.59, 0.024, 0.065, red)
  for (let k = 0; k < 4; k++) trim.box(0, 0.284, -0.604 + k * 0.038, 0.324, 0.012, 0.021, black)
  trim.box(0, 0.149, -0.73, 0.129, 0.042, 0.009, '#f7dfa9')
  const beams = new T.SpotLight(0xfff3cc, 0, 5, 0.54, 0.56, 1.3),
    stopLight = new T.PointLight(0xff1914, 0, 1.42, 1.6)
  beams.position.set(0, 0.25, 0.62)
  beams.target.position.set(0, -0.12, 3.7)
  stopLight.position.set(0, 0.217, -0.82)
  body.add(
    shell.mesh(paint),
    trim.mesh(),
    canopy.mesh(glass),
    lights.mesh(lamps),
    rear.mesh(tails),
    beams,
    beams.target,
    stopLight,
  )
  group.add(body)
  scene.add(group)
  let lastV = 0
  function update(d: Driver, zoom: number, night: number, on: boolean, dt: number) {
    const { x, z } = d.pos,
      c = Math.cos(d.angle),
      s = Math.sin(d.angle)
    const front = ground(x + s * 0.42, z + c * 0.42),
      back = ground(x - s * 0.42, z - c * 0.42)
    const side = ground(x + c * 0.29, z - s * 0.29) - ground(x - c * 0.29, z + s * 0.29)
    group.scale.setScalar(1.47 - 0.47 * zoom)
    // Project the contact texture onto the deck and slopes independently of suspension pitch.
    shadows.position.set(x, 0, z)
    shadows.rotation.y = d.angle
    shadows.scale.set(group.scale.x, 1, group.scale.z)
    for (const patch of patches) {
      for (let i = 0; i < patch.count; i++) {
        const u = patch.getX(i) * group.scale.x,
          v = patch.getZ(i) * group.scale.z
        patch.setY(i, ground(x + u * c + v * s, z - u * s + v * c) + 0.014)
      }
      patch.needsUpdate = true
    }
    group.position.set(x, Math.max((front + back) / 2, ground(x, z) - 0.02) + 0.002, z)
    group.rotation.set(-Math.atan2(front - back, 0.84), d.angle, Math.atan2(side, 0.58), 'YXZ')
    body.rotation.z = T.MathUtils.damp(body.rotation.z, d.steering * d.speed * 0.019, 10, dt)
    body.rotation.x = T.MathUtils.damp(
      body.rotation.x,
      T.MathUtils.clamp(((lastV - d.speed) / dt) * 0.003, -0.052, 0.05),
      12,
      dt,
    )
    lastV = d.speed
    for (const { pivot, wheel, z } of wheels) {
      pivot.rotation.y = z > 0 ? d.steering : 0
      wheel.rotation.x = d.roll
    }
    lamps.color.set(on ? '#fffff0' : '#b8c8ce')
    tails.color.set(d.brake ? '#ff6d36' : '#930417')
    beams.intensity = on ? 3.4 + night * 5 : 0
    stopLight.intensity = d.brake ? 0.79 : night * 0.105
    paint.envMapIntensity = 1.18 - 0.8 * night
    glass.envMapIntensity = 0.46 - 0.3 * night
  }
  return {
    group,
    update,
    dispose() {
      env.dispose()
      texture.dispose()
    },
  }
}
export function trails(scene: T.Scene) {
  const marks = new T.InstancedMesh(
    new T.PlaneGeometry(0.078, 0.25),
    new T.MeshBasicMaterial({ color: 0x251b1a, transparent: true, opacity: 0.48, depthWrite: false }),
    120,
  )
  const clouds = new T.InstancedMesh(
    new T.DodecahedronGeometry(1),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.225, depthWrite: false }),
    80,
  )
  const temp = new T.Object3D(),
    col = new T.Color()
  const marksLife = new Float32Array(120),
    cloudLife = new Float32Array(80)
  let m = 0,
    n = 0,
    age = 0
  for (const mesh of [marks, clouds]) {
    mesh.frustumCulled = false
    mesh.instanceMatrix.array.fill(0)
    scene.add(mesh)
  }
  function update(d: Driver, dt: number, impact: number) {
    const { x, z } = d.pos,
      a = d.angle
    age += dt
    if (age > 0.032 || impact > 0.3) {
      const dust = lane(x, z) > 0.83 && Math.abs(d.speed) > 1
      for (const s of [-1, 1]) {
        const u = x - 0.43 * Math.sin(a) + s * 0.272 * Math.cos(a),
          v = z - 0.43 * Math.cos(a) - s * 0.272 * Math.sin(a)
        if (d.drift && !dust) {
          temp.position.set(u, ground(u, v) + 0.014, v)
          temp.rotation.set(-pi / 2, a, 0, 'YXZ')
          temp.scale.setScalar(1)
          temp.updateMatrix()
          marks.setMatrixAt(m, temp.matrix)
          marksLife[m] = 5
          m = (m + 1) % 120
        }
        if (d.drift || dust || impact > 0.3 || age > 0.29) {
          temp.position.set(
            u - 0.26 * Math.sin(a) + Math.random() * 0.06,
            ground(u, v) + 0.12,
            v - 0.26 * Math.cos(a),
          )
          temp.rotation.set(0, a, 0)
          temp.scale.setScalar(dust || d.drift || impact > 0.3 ? 0.063 : 0.037)
          temp.updateMatrix()
          clouds.setMatrixAt(n, temp.matrix)
          clouds.setColorAt(n, col.set(dust ? '#c79c62' : impact > 0.3 ? '#ffe38f' : '#eef7ff'))
          cloudLife[n] = dust || d.drift ? 0.68 : 0.31
          n = (n + 1) % 80
        }
      }
      if (dust || d.drift || age > 0.29) age = 0
    }
    for (let i = 0; i < 120; i++)
      if (marksLife[i] > 0 && (marksLife[i] -= dt) <= 0)
        marks.instanceMatrix.array.fill(0, i * 16, i * 16 + 16)
    for (let i = 0; i < 80; i++)
      if (cloudLife[i] > 0) {
        const arr = clouds.instanceMatrix.array
        cloudLife[i] -= dt
        if (cloudLife[i] <= 0) arr.fill(0, i * 16, i * 16 + 16)
        else {
          arr[i * 16 + 13] += dt * 0.52
          arr[i * 16 + 12] += dt * 0.22
          const r = Math.min(1 + dt * 2, cloudLife[i] < 0.18 ? 0.9 : 2)
          for (let k = 0; k < 11; k++) arr[i * 16 + k] *= r
        }
      }
    marks.instanceMatrix.needsUpdate = clouds.instanceMatrix.needsUpdate = true
    if (clouds.instanceColor) clouds.instanceColor.needsUpdate = true
  }
  return {
    update,
    clear() {
      for (const mesh of [marks, clouds]) mesh.instanceMatrix.array.fill(0)
      marksLife.fill(0)
      cloudLife.fill(0)
    },
  }
}
