import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { skyAt, describeSky } from '../src/astronomy.ts'
import { resolve, defaults } from '../src/climate.ts'
import { town } from '../src/weather.ts'

const sky = (utc) => skyAt(town, Date.parse(utc))
const full = sky('2024-03-25T07:00Z')
const dark = sky('2024-04-08T18:21Z')
assert(full.illuminated > 0.999 && dark.illuminated < 0.001)
assert.match(describeSky(full), /Full moon/)
assert.match(describeSky(dark), /New moon/)
assert.match(describeSky(sky('2024-04-12T02:00Z')), /Waxing crescent/)
assert.match(describeSky(sky('2024-04-02T03:15Z')), /Last quarter/)
const morning = new Date('2024-07-10T13:00Z')
const sun = skyAt(town, +morning)
assert(sun.sunAlt > 20 && sun.sunAlt < 22 && sun.sunAz > 76 && sun.sunAz < 78)
assert(sky('2024-07-10T18:00Z').sunAlt > 75)
assert(sky('2024-07-10T23:00Z').sunAz > 270)
const preview = (time, area) => resolve({ ...defaults, time }, morning, undefined, area)
assert(preview(1).sunAz < 90 && preview(5).sunAz > 270)
assert(preview(6).sunAlt < 0)
assert(preview(0, { latitude: -33.9, longitude: 151.2 }).sunAlt < 0)
for (const latitude of [80, -80]) {
  for (let i = 0; i < 7; i++) {
    const { sunAlt } = preview(i, { latitude, longitude: 0 })
    assert(Number.isFinite(sunAlt) && Math.sign(sunAlt) === Math.sign(latitude))
  }
}
console.log('Lunar phases, compass, location and polar previews passed')

// Test what was actually drawn. An image-space sun would stay put when
// dragging. A broken projection would miss the predicted disk location.
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const errors = []
  const p = await browser.newPage({ viewport: { width: 1360, height: 840 }, reducedMotion: 'reduce' })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await p.clock.setFixedTime(morning)
  await p.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const lookup = gl.getUniformLocation,
      scalar = gl.uniform1f
    const drift = new WeakSet()
    window.cloudOffsets = []
    gl.getUniformLocation = function (program, name) {
      const loc = lookup.call(this, program, name)
      if (name === 'drift' && loc) drift.add(loc)
      return loc
    }
    gl.uniform1f = function (loc, value) {
      if (drift.has(loc)) window.cloudOffsets.push(value)
      return scalar.call(this, loc, value)
    }
  })
  await p.addInitScript(() =>
    localStorage.setItem('rachit.environment.v1', JSON.stringify({ weather: 1 })),
  )
  await p.goto(process.env.BASE_URL || 'http://127.0.0.1:4173')
  await p.waitForSelector('#stage.ready')
  await p.click('[data-action=explore]')
  await p.waitForSelector('#near')
  const drag = async (dx, dy) => {
    await p.mouse.move(727, 455)
    await p.mouse.down()
    await p.mouse.move(727 + dx, 455 + dy, { steps: 5 })
    await p.mouse.up()
    await p.waitForTimeout(1050)
  }
  async function disc(name) {
    const png = await p.screenshot({ path: 'tmp/sky-' + name + '.png' })
    return p.evaluate(async (data) => {
      const img = await createImageBitmap(await (await fetch('data:image/png;base64,' + data)).blob())
      const ctx = new OffscreenCanvas(img.width, img.height).getContext('2d')
      ctx.drawImage(img, 0, 0)
      const { data: pixels } = ctx.getImageData(240, 280, 780, 250)
      let n = 0,
        sumX = 0,
        sumY = 0
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i] > 248 && pixels[i + 1] > 248 && pixels[i + 2] > 241) {
          n++
          sumX += 240 + ((i / 4) % 780)
          sumY += 280 + Math.floor(i / 4 / 780)
        }
      }
      return [Math.round(sumX / n), Math.round(sumY / n), n]
    }, png.toString('base64'))
  }
  await drag(
    Math.round((sun.sunAz * Math.PI) / 180 / 0.006),
    Math.round(((-sun.sunAlt * Math.PI) / 180 - 0.205) / 0.006),
  )
  const first = await disc('east')
  await drag(50, 0)
  const second = await disc('turn')
  await drag(-50, 0)
  const last = await disc('return')
  console.log('Sun centers and pixels', first, second, last)
  assert(Math.abs(first[0] - 680) < 7 && Math.abs(first[1] - 420) < 7 && first[2] > 140)
  assert(second[0] < first[0] - 230 && second[0] > first[0] - 300 && second[2] > 140)
  assert(Math.hypot(first[0] - last[0], first[1] - last[1]) < 4)
  assert.deepEqual(await p.evaluate(() => [...new Set(window.cloudOffsets)]), [0])
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await p.waitForFunction(() => window.cloudOffsets.length > 50)
  const steps = await p.evaluate(() =>
    window.cloudOffsets.slice(1).map((d, i) => d - window.cloudOffsets[i]),
  )
  assert(steps.some((v) => v > 0) && steps.every((v) => v >= 0 && v < 0.00002))
  console.log('Cloud motion paused in reduced motion and bounded in normal mode')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
