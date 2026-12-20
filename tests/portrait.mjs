import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const base = process.env.BASE_URL || 'http://127.0.0.1:4173'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const errors = []
  async function scene(width, height, touch = false) {
    const p = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch })
    p.on('pageerror', (e) => errors.push(e.message.slice(0, 160)))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(-250))
    })
    await p.addInitScript(() => {
      localStorage.setItem('rachit.environment.v1', JSON.stringify({ time: 4, season: 3, weather: 1 }))
      const start = AudioBufferSourceNode.prototype.start
      window.ropeSamples = 0
      AudioBufferSourceNode.prototype.start = function (...args) {
        // Ambient gusts and hoof noise use the same start overload with different durations.
        if ([0.129, 0.34].includes(args[2])) window.ropeSamples++
        return start.apply(this, args)
      }
    })
    await p.goto(base)
    await p.waitForSelector('#stage.ready')
    return p
  }
  async function shot(p, name, clip) {
    const path = (process.env.BASE_URL ? 'tmp/' : 'docs/') + name + '.png'
    await p.screenshot({ path, clip })
    console.log(name)
  }
  const salute = (p) =>
    p.waitForSelector('#lasso[data-gesture=salute]', { state: 'attached', timeout: 10000 })
  const close = await scene(2880, 1800)
  await salute(close)
  await shot(close, 'hair', { x: 1660, y: 112, width: 585, height: 602 })
  await close.waitForSelector('#lasso[data-gesture=idle]', { state: 'attached' })
  await shot(close, 'face', { x: 1690, y: 293, width: 560, height: 584 })
  await shot(close, 'tack', { x: 1284, y: 511, width: 1190, height: 901 })
  await close.close()
  const p = await scene(1510, 930)
  const wait = (t) => p.waitForTimeout(t)
  await salute(p)
  await shot(p, 'greeting')
  await p.waitForSelector('#lasso[data-gesture=idle]', { state: 'attached' })
  await shot(p, 'home')
  await shot(p, 'brand', { x: 42, y: 14, width: 143, height: 84 })
  await p.hover('header .brand')
  await wait(615)
  assert.equal(await p.locator('header .brand em').evaluate((e) => getComputedStyle(e).opacity), '1')
  await shot(p, 'howdy', { x: 25, y: 5, width: 444, height: 105 })
  await p.mouse.move(2, 3)
  await p.waitForSelector('#lasso[data-state=swing]:visible')
  await wait(940)
  await shot(p, 'swing')
  await p.hover('header [data-go=research]')
  await p.waitForSelector('header .caught')
  await wait(475)
  await shot(p, 'catch')
  await p.click('[data-action=audio]')
  await p.click('[data-action=explore]')
  await p.waitForSelector('body.riding')
  await wait(2200)
  const start = await p.evaluate(() => window.ropeSamples)
  for (const name of ['education', 'contact', 'home', 'research'])
    await p.hover('header [data-go=' + name + ']')
  await wait(1000)
  assert.equal(await p.locator('#lasso,.caught').count(), 0)
  assert.equal(await p.evaluate(() => window.ropeSamples), start)
  await shot(p, 'exploring')
  await p.click('[data-action=exit]')
  await p.waitForSelector('#lasso', { state: 'attached' })
  assert.equal(await p.locator('#lasso').count(), 1)
  await p.hover('header [data-go=education]')
  await p.waitForSelector('header .caught')
  await p.mouse.move(2, 3)
  await wait(790)
  assert.equal(await p.locator('.caught').count(), 0)
  for (const width of [1920, 1451, 1340, 1280, 1181, 1180, 844, 390, 320]) {
    await p.setViewportSize({ width, height: 844 })
    await wait(230)
    const result = await p.evaluate(() => {
      const els = [...document.querySelectorAll('header .brand,header .dock button,header .tools>*')]
        .filter((e) => e.offsetWidth > 0)
        .map((e) => e.getBoundingClientRect())
      return els.every(
        (b, i) => b.left >= 0 && b.right <= innerWidth && (i === 0 || b.left >= els[i - 1].right - 1),
      )
    })
    assert(result, 'Navigation overlap ' + width)
  }
  await p.close()
  const phone = await scene(390, 844, true)
  await phone.waitForTimeout(2940)
  await shot(phone, 'phone-home')
  await phone.tap('header .brand')
  await phone.waitForTimeout(555)
  await shot(phone, 'phone-howdy')
  await phone.tap('[data-action=menu]')
  await phone.waitForSelector('.drawer .dock button')
  await phone.tap('.drawer [data-go=research]')
  await phone.waitForSelector('dialog[open]:not(.drawer)')
  await phone.close()
  assert.deepEqual(errors, [])
  console.log(
    'No browser errors. Navigation, release, logo, exploration cleanup, remount and mobile travel passed.',
  )
} finally {
  await browser.close()
}
