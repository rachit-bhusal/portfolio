import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { defaults, resolve, seasons, weather, times } from '../src/climate.ts'
const base = process.env.BASE_URL || 'http://127.0.0.1:4173'
const key = 'rachit.environment.v1'
for (const [date, n] of [
  ['2024-03-01T05:59Z', 4],
  ['2024-03-01T06:00Z', 1],
  ['2026-06-01T05:00Z', 2],
  ['2026-09-01T04:59Z', 2],
  ['2026-09-01T05:00Z', 3],
  ['2026-12-01T06:00Z', 4],
  ['2027-01-01T06:00Z', 4],
]) {
  const state = resolve(defaults, new Date(date))
  assert.equal(state.season, n)
  assert(state.progress >= 0 && state.progress < 1)
}
for (let season = 0; season < seasons.length; season++)
  for (let sky = 0; sky < weather.length; sky++)
    for (let time = 0; time < times.length; time++) {
      const s = resolve({ season, weather: sky, time, lightning: false })
      assert(s.sky > 0 && s.season > 0 && s.time > 0 && !s.lightning)
      assert(Object.values(s).every((v) => typeof v === 'boolean' || Number.isFinite(v)))
    }
console.log('Calendar boundaries, leap day and 280 settings combinations OK')
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage({ viewport: { width: 1330, height: 810 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-230))
  })
  await p.addInitScript(() => {
    const c = CanvasRenderingContext2D.prototype
    // Record the back arc, the chain from the hand and the foreground arc separately.
    const move = c.moveTo,
      curve = c.bezierCurveTo,
      clear = c.clearRect
    c.clearRect = function (...args) {
      if (this.canvas.id === 'lasso') window.paths = []
      return clear.apply(this, args)
    }
    c.moveTo = function (...args) {
      if (this.canvas.id === 'lasso') window.paths.push([args])
      return move.apply(this, args)
    }
    c.bezierCurveTo = function (...args) {
      if (this.canvas.id === 'lasso') window.paths.at(-1).push(args.slice(4))
      return curve.apply(this, args)
    }
    const start = AudioBufferSourceNode.prototype.start
    window.swishes = 0
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (args.length === 3) window.swishes++
      return start.apply(this, args)
    }
  })
  const wait = (ms) => p.waitForTimeout(ms)
  await p.goto(base)
  await p.waitForSelector('#stage.ready')
  const save = async (name) => {
    if (!process.env.BASE_URL) await p.screenshot({ path: 'docs/' + name + '.png' })
  }
  const press = (k) => p.keyboard.press(k)
  await p.waitForSelector('#lasso[data-state=swing]:visible', { timeout: 12000 })
  await wait(860)
  await save('lasso-idle')
  const nav = p.locator('header .dock button')
  assert.equal(await nav.count(), 8)
  assert(
    await p
      .locator('.home header,.home header .brand,.home header .dock')
      .evaluateAll((nodes) => nodes.every((el) => getComputedStyle(el).borderBottomWidth === '0px')),
  )
  for (let i = 0; i < 8; i++) {
    const b = nav.nth(i)
    await b.hover()
    await p.waitForFunction(
      (i) => document.querySelectorAll('header .dock button')[i].classList.contains('caught'),
      i,
      { timeout: 4500 },
    )
    await wait(285)
    const report = await b.evaluate((el) => {
      const [back, line, front] = window.paths
      const arc = back.concat(front)
      const b = el.querySelector('span').getBoundingClientRect()
      const xs = arc.map((a) => a[0]),
        ys = arc.map((a) => a[1])
      const dx = (Math.max(...xs) + Math.min(...xs) - b.left - b.right) * 0.5
      const dy = (Math.max(...ys) + Math.min(...ys) - b.top - b.bottom) * 0.5
      const transform = new DOMMatrix(getComputedStyle(el.querySelector('span')).transform)
      return {
        dx,
        dy,
        offset: Math.hypot(transform.m41, transform.m42),
        width: Math.max(...xs) - Math.min(...xs) - b.width,
        height: Math.max(...ys) - Math.min(...ys) - b.height,
        origin: line[0],
        knot: front.some(([x, y]) => Math.hypot(x - line.at(-1)[0], y - line.at(-1)[1]) < 0.01),
      }
    })
    assert(
      Math.abs(report.dx) < 4 &&
        Math.abs(report.dy) < 4 &&
        report.width > 0 &&
        report.height > 0 &&
        report.origin[1] > 90 &&
        report.offset > 5 &&
        report.offset < 10 &&
        report.knot,
      JSON.stringify(report),
    )
    if (i === 4) await save('lasso-research')
  }
  assert.equal(await p.evaluate(() => window.swishes), 0)
  await p.click('[data-action=audio]')
  for (const i of [0, 7, 3, 1, 6, 2, 5, 4]) await nav.nth(i).hover()
  await wait(980)
  assert.equal(await p.locator('#lasso').count(), 1)
  assert.equal(await p.locator('header .caught').count(), 1)
  assert((await p.evaluate(() => window.swishes)) > 0)
  await p.click('[data-action=audio]')
  await wait(600)
  await p.waitForSelector('#lasso[hidden]', { state: 'attached' })
  assert(
    await nav.evaluateAll((buttons) => buttons.every((b) => !b.querySelector('span').style.transform)),
  )
  console.log('All 8 text centers, rapid retarget, mute, swish and release OK')
  const env = '[data-action=environment]'
  await p.click(env)
  await p.selectOption('#season', '3')
  await p.selectOption('#weather', '5')
  await p.selectOption('#time', '5')
  await p.uncheck('#flash')
  await p.reload()
  await p.waitForSelector('#stage.ready')
  await p.click(env)
  assert.equal(await p.inputValue('#season'), '3')
  assert.equal(await p.inputValue('#time'), '5')
  assert.equal(await p.inputValue('#weather'), '5')
  assert(!(await p.isChecked('#flash')))
  await p.click('#autoReset')
  assert.equal(await p.inputValue('#season'), '0')
  await press('Escape')
  await p.emulateMedia({ reducedMotion: 'reduce' })
  for (let season = 1; season <= 4; season++)
    for (let w = 1; w <= 7; w++) {
      await p.evaluate(
        ([a, b]) => {
          document.querySelector('[data-action=environment]').click()
          for (const [id, value] of [
            ['season', a],
            ['weather', b],
          ]) {
            const select = document.getElementById(id)
            select.value = value
            select.dispatchEvent(new Event('change', { bubbles: true }))
          }
          document.querySelector('[data-action=close]').click()
        },
        [season, w],
      )
      await wait(145)
      assert((await p.getAttribute(env, 'title')).startsWith(seasons[season] + ' · ' + weather[w]))
    }
  await nav.nth(3).hover()
  await wait(330)
  assert(await p.locator('#lasso').isHidden())
  console.log(
    'Preference persistence and reset, lightning switch, reduced motion and 28 season/weather pairs rendered',
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
