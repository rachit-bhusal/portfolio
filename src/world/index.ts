import { studies } from '../profile'
import { orchards } from './pasture'
import { resolve, settings, type Climate } from '../climate'
import { atmosphere } from './atmosphere'
import { lasso } from './lasso'
import * as T from 'three'

import { mount } from './motion'
import { tracks } from './prints'
import { vista, shade } from './prairie'
import { surface } from './trail'
import { ground } from './places'
import { clay } from './kit'
import { places, distance } from './places'

import { rig } from './camera'
import { countryside } from './sound'
import { direction, breeze } from './roadside'
import { dashboard } from '../navigation'
import { riding } from './ride'

export function createWorld(stage: HTMLElement, visit: (id: string) => void, fallback: () => void) {
  const canvas = stage.querySelector('canvas')!
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  const scene = new T.Scene()
  const sky = new T.HemisphereLight(0xfffbff, 0xffdcc3, 1.8),
    sun = new T.DirectionalLight(0xffe4ba, 2.37)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.1, far: 60 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.008
  sun.shadow.bias = -0.00013
  sun.shadow.radius = 3
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  scene.add(sky, sun, sun.target)
  const kicker = new T.DirectionalLight(0xffd4a0, 0.92)
  kicker.position.set(3, 3, -4)
  scene.add(kicker)
  const world = new T.Group(),
    soil = surface(),
    hero = vista(soil),
    orchard = orchards(hero.group, true),
    horse = mount(),
    shadow = shade()
  const haze = new T.FogExp2('#ffdba1', 0.056)
  scene.fog = haze
  // Populate depth with the rider before shading the hills and pasture.
  horse.mesh.renderOrder = -5
  const backdrop = clay.clone()
  hero.group.traverse((o) => {
    if (o instanceof T.Mesh && o.material === clay) o.material = backdrop
  })
  scene.add(world, hero.group, horse.mesh, shadow)
  const contacts = new T.InstancedMesh(shadow.geometry, shadow.material, 4)
  const patch = new T.Object3D()
  contacts.frustumCulled = false
  scene.add(contacts)
  const ride = riding([])
  const wind = breeze(world),
    effects = tracks(world),
    guide = direction(world)
  const audio = countryside(),
    updateHud = dashboard(stage)
  const strike = (x: number, z: number, a: number, v: number) => {
    effects.strike(x, z, a, v, climate.state)
    audio.sound(x, z, v)
  }
  const sample = { x: ride.pos.x, z: ride.pos.z }
  let previousAngle = ride.angle,
    previousX = ride.pos.x,
    previousZ = ride.pos.z
  // Cut away scenery in front of the mount instead of forcing a camera tilt.
  const limit = { value: 0 },
    floorDepth = { value: 0 }
  clay.onBeforeCompile = (shader) => {
    shader.uniforms.clearance = limit
    shader.uniforms.floorDepth = floorDepth
    shader.fragmentShader =
      'uniform float clearance, floorDepth;\n' +
      shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `
    #include <clipping_planes_fragment>
    if(clearance>0.0 && vViewPosition.z < clearance && dot(vViewPosition,viewMatrix[1].xyz)<floorDepth && dot(vViewPosition.xy,vViewPosition.xy)<.4624) discard;
    `,
      )
  }
  let physical: ReturnType<typeof import('./physics').physics> | undefined
  let landscape: ReturnType<typeof import('./districts').district> | undefined
  let ready: Promise<void> | undefined,
    dead = false,
    request = 0
  function load() {
    return (ready ??= Promise.all([import('./districts'), import('./physics')])
      .then(([{ district }, { physics }]) => {
        if (dead) return
        landscape = district(world, soil)
        world.traverse((o) => {
          o.castShadow =
            o.name === 'Timber' ||
            o.name === 'Canopy' ||
            o.name === 'Facade' ||
            o.name === 'Flag of Nepal' ||
            o.name === 'US flag' ||
            o.name.startsWith('Highway sign ·') ||
            o instanceof T.SkinnedMesh
        })
        physical = physics(world, ride)
        physical.visible(mode)
        renderer.shadowMap.needsUpdate = true
      })
      .catch((err) => {
        console.error(err)
        fallback()
      }))
  }
  const pins = [...stage.querySelectorAll<HTMLElement>('.pin')]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const climate = atmosphere(
    scene,
    soil,
    horse.mesh.material,
    resolve(settings()),
    audio,
    backdrop,
    () => {
      dirty = true
    },
  )
  const env = climate.state
  let rope: ReturnType<typeof lasso> | undefined = lasso(horse, audio, reduce)
  let neigh = 0
  const controls = rig(canvas, ride, reduce, () => {
      dirty = true
    }),
    camera = controls.camera
  let accumulator = 0,
    hudTime = 0
  const step = 1 / 100
  let mode = false,
    theme = env.time,
    active = true,
    last = 0,
    t = 0,
    w = 0,
    h = 0,
    scale = 1,
    frame = 0,
    quality = 'Auto',
    frames = 0,
    ms = 0,
    dirty = true,
    raf = 0,
    shadowTime = 0
  const weak = navigator.hardwareConcurrency <= 4 || matchMedia('(max-width:740px)').matches
  function configure(q: string) {
    quality = q
    const level = q === 'Auto' ? (weak ? 'Low' : 'Medium') : q
    scale = Math.min(devicePixelRatio, level === 'Low' ? 0.85 : level === 'High' ? 1.45 : 1.1)
    renderer.setPixelRatio(scale)
    ms = frames = 0
    renderer.shadowMap.enabled = true
    const size = level === 'High' ? 1536 : level === 'Low' ? 512 : 1024
    sun.shadow.mapSize.set(size, size)
    sun.shadow.map?.dispose()
    sun.shadow.map = null
    renderer.shadowMap.needsUpdate = true
    dirty = true
  }
  configure('Auto')
  const observer = new ResizeObserver(() => {
    w = stage.clientWidth
    h = stage.clientHeight
    if (w && h) renderer.setSize(w, h, false)
    dirty = true
  })
  observer.observe(stage)
  const vec = new T.Vector3(),
    day = new T.Color('#fff7f0'),
    night = new T.Color('#738bb4'),
    warm = new T.Color('#ffb183')

  const mountCenter = new T.Vector3()
  const ray = new T.Raycaster(),
    pointer = new T.Vector2()
  function project() {
    const used: { x: number; y: number }[] = []
    pins.forEach((el, i) => {
      const p = places[i]
      vec.set(p.x, p.h, p.z).project(camera)
      const hidden =
        vec.z > 1 ||
        vec.z < -1 ||
        !mode ||
        (mode && distance(p, ride.pos) > 10.8) ||
        used.some((v) => Math.abs(v.x - vec.x) * w < 91 && Math.abs(v.y - vec.y) * h < 97) ||
        (mode && vec.y > 0.68) ||
        vec.x < -0.93 ||
        vec.x > 0.93 ||
        vec.y > 0.82 ||
        vec.y < -0.88
      if (el.hidden !== hidden) el.hidden = hidden
      if (!hidden) {
        used.push({ x: vec.x, y: vec.y })
        el.style.left = (vec.x * 0.5 + 0.5) * 100 + '%'
        el.style.top = (0.5 - vec.y * 0.5) * 100 + '%'
      }
    })
  }
  function render(now: number) {
    raf = requestAnimationFrame(render)
    if (!active || document.hidden || !w || !h) return
    if (reduce.matches && !dirty && !mode) return
    const dt = last ? Math.max(0.001, Math.min(0.064, (now - last) / 1000)) : 0.016
    if ((quality === 'Auto' || quality === 'High') && last && !dirty) {
      ms += Math.min(100, now - last)
      if (++frames >= 48) {
        const frameTime = ms / frames
        const next =
          frameTime > 18.15
            ? Math.max(0.77, scale - 0.07)
            : frameTime < 15.55
              ? Math.min(scale + 0.035, devicePixelRatio, quality === 'High' ? 1.45 : 1.1)
              : scale
        if (Math.abs(scale - next) > 0.02) {
          scale = next
          renderer.setPixelRatio(scale)
        }
        frames = ms = 0
      }
    }
    last = now
    frame++
    dirty = false
    if (!reduce.matches) t += dt
    const { pos } = ride
    let arrived = ''
    if (mode && physical) {
      accumulator += dt
      while (accumulator >= step) {
        previousX = pos.x
        previousZ = pos.z
        previousAngle = ride.angle
        arrived = ride.tick(step)
        physical.step(step)
        accumulator -= step
        if (arrived) {
          accumulator = 0
          break
        }
      }
      physical.sync(accumulator / step)
    }
    world.visible = mode
    hero.group.visible = !mode
    const alpha = accumulator / step
    sample.x = T.MathUtils.lerp(previousX, pos.x, alpha)
    sample.z = T.MathUtils.lerp(previousZ, pos.z, alpha)
    const heading = T.MathUtils.lerp(previousAngle, ride.angle, alpha)
    controls.frame(w, h, dt, mode, sample, heading)
    floorDepth.value = camera.position.y - ground(sample.x, sample.z) - 0.12
    limit.value =
      mode && controls.name !== 'Top down' && controls.name !== 'Isometric'
        ? camera.position.distanceTo(
            mountCenter.set(sample.x, ground(sample.x, sample.z) + 0.5, sample.z),
          ) - 0.39
        : 0
    horse.update(sample, mode ? heading : -0.916, ride, t, dt, !mode, strike)
    const low = quality === 'Low' || scale < 0.86 || (quality === 'Auto' && weak)
    const flash = climate.update(
      t,
      dt,
      !mode,
      sample,
      camera,
      horse.rig.bones[horse.rig.head],
      low,
      reduce.matches,
    )
    const { night: dark, sunset, cloud, summer, rain, winter } = env
    rope?.frame(camera, dt, summer, rain, cloud)
    sky.color
      .copy(day)
      .lerp(warm, sunset * 0.47)
      .lerp(night, dark * 0.52 + winter * 0.08)
    sky.groundColor.set('#f3c490').lerp(day, winter).lerp(night, dark)
    const celestial = climate.sky
    const direct = celestial.sun.y > 0
    const source = direct ? celestial.sun : celestial.moon
    const moonlight = env.illuminated * T.MathUtils.smoothstep(celestial.moon.y, 0, 0.23)
    const daylight = T.MathUtils.smoothstep(celestial.sun.y, 0, 0.09)
    const transmission = 1 - 0.94 * cloud * cloud
    sky.intensity = 1.94 - 0.38 * dark + 0.31 * flash - 0.24 * rain + 0.22 * cloud
    // Soft portrait fill faces the opposite side from the key light.
    kicker.position.set(-source.x, 0.6, -source.z + 0.35)
    kicker.intensity = mode ? 0 : 0.74 - 0.06 * dark
    kicker.color.copy(day).lerp(night, dark)
    sun.intensity =
      transmission *
      (direct ? (2.2 + 0.6 * summer + 0.46 * celestial.sun.y) * daylight : 0.86 * moonlight * dark)
    if (direct) sun.color.set('#fff3de').lerp(warm, sunset * 0.9)
    else sun.color.set('#accaff')
    sun.shadow.radius = (low ? 1.1 : 1.65) + 1.2 * cloud + 1.15 * sunset
    haze.color
      .set('#ffe3b9')
      .lerp(day, winter * 0.75 + rain * 0.23)
      .lerp(warm, sunset * 0.68)
      .lerp(night, dark)
    haze.density = (mode ? 0.034 : 0.038) + env.mist * 0.058
    neigh = Math.max(0, neigh - dt)
    horse.rig.bones[horse.rig.tail].rotation.y += summer * 0.23 * Math.sin(t * 4)
    horse.rig.bones[horse.rig.ears[1]].rotation.x += summer * 0.22 * Math.pow(Math.cos(t * 3), 12)
    contacts.visible = !mode
    if (!mode) {
      for (let i = 0; i < 4; i++) {
        const foot = horse.rig.bones[horse.rig.legs[i].foot]
        foot.localToWorld(patch.position.set(0, -0.156, 0.067))
        const opacity = T.MathUtils.clamp(1.08 - patch.position.y * 8, 0.15, 1)
        patch.position.y = 0.012
        patch.scale.set(0.166 * opacity, 0.152 * opacity, 1)
        patch.rotation.set(-Math.PI / 2, -0.916, 0, 'YXZ')
        patch.updateMatrix()
        contacts.setMatrixAt(i, patch.matrix)
      }
      contacts.instanceMatrix.needsUpdate = true
    }
    shadow.position.set(
      mode ? sample.x : 0,
      mode ? ground(sample.x, sample.z) + 0.011 : 0.009,
      mode ? sample.z : 0,
    )
    shadow.scale.setScalar(mode ? 0.355 : 1)
    shadow.rotation.set(-Math.PI / 2, mode ? heading : -0.916, 0, 'YXZ')
    if (mode) {
      landscape?.(t, pos, controls.name === 'Top down', env, neigh, ride.speed, low, heading)
      effects.update(dt)
      guide(ride, t)
      if (frame % 3 === 1 || reduce.matches) wind(t, env, pos)
      if (now - hudTime > 36 || arrived) {
        updateHud(ride, controls.name, theme, controls.locked)
        hudTime = now
      }
    } else {
      hero.update(t, env.wind)
      orchard(env)
      if (frame === 1) updateHud(ride, controls.name, theme, false)
    }
    audio.update(true, mode ? pos.x : 0, mode ? pos.z : 0, env)
    if (
      now - shadowTime > (low ? 88 : mode && Math.abs(ride.speed) > 0.01 ? 32 : 64) ||
      renderer.shadowMap.needsUpdate
    ) {
      // Snap the local shadow volume to the light's texel grid so moving
      // the mount doesn't make static scenery shimmer.
      const center = sun.target.position
      center.set(mode ? sample.x : 0, mode ? ground(sample.x, sample.z) + 0.65 : 1, mode ? sample.z : 0)
      const texel = 12 / sun.shadow.mapSize.x
      const across = vec.set(source.z, 0, -source.x).normalize()
      const horizontal = center.dot(across)
      center.addScaledVector(across, Math.round(horizontal / texel) * texel - horizontal)
      const vertical = across.crossVectors(source, across)
      const height = center.dot(vertical)
      center.addScaledVector(vertical, Math.round(height / texel) * texel - height)
      sun.position.copy(center).addScaledVector(source, 30)
      sun.target.updateMatrixWorld()
      renderer.shadowMap.needsUpdate = true
      shadowTime = now
    }
    if (mode || pins.some((pin) => !pin.hidden)) project()
    renderer.render(scene, camera)
    if (arrived) {
      visit(arrived)
    }
    if (!stage.classList.contains('ready')) stage.classList.add('ready')
  }
  function click(e: MouseEvent) {
    if (controls.skip) return
    const rect = canvas.getBoundingClientRect()
    pointer.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((e.clientY - rect.top) / rect.height) * 2,
    )
    ray.setFromCamera(pointer, camera)
    if (!mode) {
      if (ray.intersectObject(horse.mesh).length) explore(true)
      else if (ray.intersectObject(hero.stableView, true).length) visit('home')
      return
    }
    const hit = ray.intersectObject(world, true).find(({ object }) => {
      for (let node: T.Object3D | null = object; node; node = node.parent)
        if (!node.visible) return false
      return true
    })
    if (!hit) return
    let landmark: T.Object3D | null = hit.object
    while (landmark && landmark.parent !== world) landmark = landmark.parent
    if (
      landmark?.name === 'about' &&
      Math.hypot(hit.point.x - 1.15, hit.point.z - places[1].z - 1.85) < 0.22 &&
      Math.abs(hit.point.y - 1.76) < 0.21
    ) {
      audio.bell()
      return
    }
    if (hit.object.userData.route) {
      visit('destination/' + hit.object.userData.route)
      return
    }
    if (landmark?.name === 'research') {
      const pane = landmark.worldToLocal(hit.point.clone())
      // Glass panes follow the same left-to-right order as the library.
      if (
        pane.z > 0.84 &&
        pane.y > 0.4 &&
        pane.y < 1.28 &&
        Math.abs(pane.x) > 0.55 &&
        Math.abs(pane.x) < 2
      ) {
        const index = pane.x < -1.27 ? 0 : pane.x < 0 ? 1 : pane.x < 1.27 ? 2 : 3
        visit('research/' + studies[index].slug)
        return
      }
    }
    if (hit.object instanceof T.SkinnedMesh) {
      visit('macaques')
      return
    }
    const p =
      places.find((p) => p.id === landmark?.name) ??
      places
        .filter((p) => distance(p, hit.point) < (p.id === 'education' ? 1.8 : 1.6))
        .sort((a, b) => distance(a, hit.point) - distance(b, hit.point))[0]
    if (p) visit('destination/' + p.id)
  }
  function trip(id: string, fast = false, guided = false) {
    if (reduce.matches && !fast && !guided) {
      visit(id)
      return
    }
    explore(true)
    const ticket = ++request
    load().then(() => {
      if (ticket !== request || dead || !mode) return
      ride.go(id, fast, guided)
      if (fast) controls.reset()
      previousX = ride.pos.x
      previousZ = ride.pos.z
      previousAngle = ride.angle
      if (fast) {
        dirty = true
        requestAnimationFrame(() => {
          if (mode && request === ticket) visit(id)
        })
      }
    })
  }
  function reset() {
    request++
    ride.reset()
    previousX = ride.pos.x
    previousZ = ride.pos.z
    previousAngle = ride.angle
    controls.reset()
    effects.clear()
    accumulator = 0
    dirty = true
  }
  function explore(on: boolean) {
    if (on) void load()
    if (mode === on) return
    mode = on
    if (on) {
      rope?.dispose()
      rope = undefined
    } else rope = lasso(horse, audio, reduce)
    ms = frames = 0
    renderer.shadowMap.needsUpdate = true
    physical?.visible(on)
    dirty = true
    document.body.classList.toggle('riding', on)
    if (!on) {
      document
        .querySelectorAll<HTMLElement>('header .dock button')
        .forEach((el) => el.classList.toggle('current', el.dataset.go === 'home'))
      reset()
      physical?.reset()
      renderer.shadowMap.needsUpdate = true
      guide(ride, 0)
    }
  }
  const visibility = () => {
    last = 0
    if (document.hidden) {
      ride.pause()
      audio.update(false, 0, 0)
    }
  }
  function motionPreference() {
    rope?.release()
    dirty = true
  }
  reduce.addEventListener('change', motionPreference)
  document.addEventListener('visibilitychange', visibility)
  canvas.addEventListener('click', click)
  canvas.addEventListener('webglcontextlost', fallback, { once: true })

  raf = requestAnimationFrame(render)
  return {
    ride,
    explore,
    trip,
    configure,
    controls,
    reset,
    neigh() {
      if (audio.whinny()) {
        horse.call()
        neigh = 2
      }
    },
    audio,
    resetWorld() {
      reset()
      physical?.reset()
    },
    get mode() {
      return mode
    },
    set active(on: boolean) {
      active = on
      dirty = true
      last = 0
      if (!on) {
        rope?.release()
        request++
        ride.pause()
        audio.update(false, 0, 0)
      }
    },
    lighting(n: Climate) {
      theme = n.time
      climate.set(n)
      renderer.shadowMap.needsUpdate = true

      dirty = true
    },
    dispose() {
      cancelAnimationFrame(raf)
      observer.disconnect()
      dead = true
      controls.dispose()
      rope?.dispose()
      climate.dispose()
      audio.dispose()
      horse.dispose()
      soil.normalMap?.dispose()
      soil.roughnessMap?.dispose()
      reduce.removeEventListener('change', motionPreference)
      document.removeEventListener('visibilitychange', visibility)
      canvas.removeEventListener('click', click)
      canvas.removeEventListener('webglcontextlost', fallback)
      scene.traverse((m) => {
        if (m instanceof T.Mesh || m instanceof T.Points) {
          if (m instanceof T.SkinnedMesh && m !== horse.mesh) m.skeleton.dispose()
          m.customDepthMaterial?.dispose()
          m.geometry.dispose()
          if (m.material.map) m.material.map.dispose()
          m.material.dispose()
        }
      })
      sun.shadow.dispose()
      renderer.dispose()
    },
  }
}
