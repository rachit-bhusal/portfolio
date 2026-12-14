import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const base = process.env.BASE_URL || 'http://127.0.0.1:4173'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage({
    viewport: { width: 1100, height: 760 },
    hasTouch: true,
    isMobile: true,
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.addInitScript(() => {
    window.calls = 0
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = async function () {
      await play.call(this)
      if (this.src.includes('whinny.mp3')) window.calls++
    }
  })
  await p.goto(base)
  await p.waitForSelector('#stage.ready')
  await p.click('[data-action=audio]')
  await p.click('[data-action=explore]')
  const pace = (g) =>
    p.waitForFunction((g) => document.querySelector('#pace').textContent === g, g, { timeout: 5500 })
  const key = (k) => p.keyboard.press(k)
  const wait = (ms) => p.waitForTimeout(ms)
  const positions = () => p.locator('#map .trail-marker').getAttribute('transform')
  await wait(1300)
  await p.keyboard.down('w')
  await pace('Canter')
  await p.keyboard.down('Shift')
  await pace('Gallop')
  await p.keyboard.up('Shift')
  await pace('Canter')
  await p.keyboard.up('w')
  await pace('Rest')
  await key('h')
  await key('h')
  await p.waitForFunction(() => window.calls === 1, undefined, { timeout: 5000 })
  console.log('Shift acceleration, release and H playback passed')
  const fast = async (id) => {
    await key('m')
    await p.click('.stops [data-pin="' + id + '"]')
    await p.click('#selected [data-fast]')
    await p.waitForSelector('dialog[open]:not(.mapview)')
    await key('Escape')
    await wait(850)
  }
  for (const id of ['about', 'education', 'experience', 'research', 'new-york']) {
    await fast(id)
    await p.screenshot({ path: 'tmp/' + id + '.png' })
    await p.tap('#near')
    await p.waitForSelector('dialog[open]')
    await key('Escape')
  }
  await key('r')
  await key('m')
  await p.click('.stops [data-pin=education]')
  await p.click('#selected [data-guided]')
  const route = () => p.locator('#map polyline').getAttribute('points')
  await wait(400)
  assert((await route()).length > 10)
  await key('m')
  await key('Escape')
  await wait(320)
  assert((await route()).length > 10)
  await p.tap('#near')
  await wait(300)
  assert.equal(await route(), '')
  const cdp = await p.context().newCDPSession(p)
  const point = async (selector, id) => {
    const r = await p.locator(selector).boundingBox()
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, id }
  }
  const touch = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  for (const [width, height] of [
    [390, 844],
    [844, 390],
  ]) {
    await p.setViewportSize({ width, height })
    await key('r')
    await wait(550)
    const joy = await point('#stick', 1),
      sprint = await point('[data-key=shift]', 2),
      leap = await point('[data-key=" "]', 3)
    const origin = await positions()
    await touch('touchStart', joy)
    joy.y -= 47
    await touch('touchMove', joy)
    await touch('touchStart', joy, sprint)
    await pace('Gallop')
    await touch('touchStart', joy, sprint, leap)
    await pace('Jump')
    await touch('touchEnd')
    await pace('Rest')
    assert.notEqual(origin, await positions())
    await key('r')
    await wait(250)
    const orbit = { x: width * 0.64, y: height * 0.57, id: 5 }
    joy.y += 47
    await touch('touchStart', joy)
    await touch('touchStart', joy, orbit)
    joy.y -= 45
    orbit.x -= 99
    await touch('touchMove', joy, orbit)
    await pace('Canter')
    await p.screenshot({ path: (process.env.BASE_URL ? 'tmp/' : 'docs/') + 'touch-' + width + '.png' })
    await touch('touchCancel')
    await pace('Rest')
    assert(!(await p.evaluate(() => scrollX || scrollY)))
    await p.tap('[data-action=neigh]')
    await wait(380)
    console.log(
      width,
      height,
      'multitouch, jump, orbit, release, guide, prompt passed',
      await p.evaluate(() => window.calls),
    )
  }
  assert.equal(await p.evaluate(() => window.calls), 3)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
