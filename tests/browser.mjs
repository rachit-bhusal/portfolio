import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { strict as assert } from 'node:assert'
import { mkdirSync } from 'node:fs'
import { studies } from '../src/profile.ts'
import { places } from '../src/world/places.ts'
const base = process.env.BASE_URL || 'http://127.0.0.1:4173'
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
mkdirSync('docs', { recursive: true })
function observe(page) {
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  page.setDefaultTimeout(14000)
}
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const p = await ctx.newPage()
observe(p)
const shot = async (s, page = p) => {
  await page.waitForTimeout(600)
  await page.screenshot({ path: 'docs/' + s + '.png' })
}
const click = (s) => p.locator(s).first().click()
const a = (id) => '[data-action="' + id + '"]'
async function axe(page) {
  const v = (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze())
    .violations
  console.log(
    'WCAG checks',
    page.url(),
    JSON.stringify(v.map((x) => [x.id, x.nodes.map((n) => n.target).slice(0, 5)])),
  )
}
try {
  await p.goto(base)
  await p.waitForSelector('#stage.ready')
  await p.waitForTimeout(2200)
  await shot('desktop')
  await axe(p)
  async function sample(page) {
    return page.evaluate(async () => {
      const proto = WebGL2RenderingContext.prototype,
        original = proto.clear
      let ticks = 0,
        drew = false
      proto.clear = function (...args) {
        drew = true
        return original.apply(this, args)
      }
      const start = performance.now()
      while (performance.now() - start < 3000) {
        await new Promise(requestAnimationFrame)
        if (drew) ticks++
        drew = false
      }
      proto.clear = original
      const gl = document.querySelector('#stage canvas').getContext('webgl2')
      const debug = gl.getExtension('WEBGL_debug_renderer_info')
      return [
        (ticks * 1000) / (performance.now() - start),
        debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : 'unknown',
      ]
    })
  }
  console.log('Rendered frames per second', await sample(p))
  await click(a('explore'))
  await p.waitForTimeout(1300)
  const pos = () => p.locator('#dot').getAttribute('style')
  const old = await pos()
  await p.keyboard.down('ArrowLeft')
  await p.waitForTimeout(450)
  await p.keyboard.up('ArrowLeft')
  assert.notEqual(await pos(), old)
  await p.keyboard.press('r')
  await p.waitForTimeout(350)
  assert.equal(await pos(), old)
  await p.keyboard.down('d')
  await p.waitForTimeout(350)
  await p.keyboard.up('d')
  assert.notEqual(await pos(), old)
  await click(a('reset'))
  await p.waitForTimeout(300)
  await shot('driving')
  for (const place of process.env.QUICK ? [] : places) {
    await click('#map')
    await click('dialog [data-go="' + place.id + '"]')
    await p.waitForFunction(
      (id) => document.querySelector('dialog[open] #panelTitle')?.textContent.toLowerCase() === id,
      place.id,
    )
    await p.keyboard.press('Escape')
    console.log('Visited', place.id)
  }
  await click(a('exit'))
  await click(a('sun'))
  await click(a('sun'))
  await p.waitForTimeout(1500)
  await shot('night')
  await click(a('sun'))
  await click(a('audio'))
  await click(a('audio'))
  await click(a('settings'))
  await p.selectOption('#quality', 'Low')
  await p.keyboard.press('Escape')
  await click('[data-page=research]')
  await click('[data-page="research/aquascan"]')
  await click('[aria-label="Fish 2"]')
  assert.match(await p.locator('.demo output').innerText(), /Partial/)
  await p.keyboard.press('Escape')
  await click('[data-page=cv]')
  await p.waitForSelector('#pdf canvas:nth-child(2)')
  await click(a('plus'))
  assert.equal(await p.locator('#scale').innerText(), '125%')
  await p.selectOption('.viewer select', '0')
  await p.waitForFunction(() => document.querySelectorAll('#pdf canvas').length === 1)
  await p.keyboard.press('Escape')
  await p.goto(base + '/recruiter')
  assert.equal(
    await p.evaluate(() =>
      performance.getEntriesByType('resource').some((e) => e.name.includes('/world-')),
    ),
    false,
  )
  await shot('recruiter')
  await axe(p)
  const form = p.locator('form#contact')
  await form.locator('button').click()
  assert.equal(await form.evaluate((f) => f.checkValidity()), false)
  await form.locator('[name=name]').fill('QA Test')
  await form.locator('[name=email]').fill('test@example.com')
  await form.locator('textarea').fill('Testing an example message.')
  await form.locator('button').click()
  assert.match(await form.locator('output a').getAttribute('href'), /^mailto:rbhusal@atu.edu/)
  for (const s of studies) {
    const r = await p.goto(base + '/research/' + s.slug)
    assert.equal(r.status(), 200)
    assert.equal(await p.locator('.paper h2').innerText(), s.title)
    await p.waitForSelector('.demo output,.demo .pause')
    const control = p.locator('.demo input')
    if (await control.count()) {
      await control.press('End')
      assert.equal(await control.inputValue(), await control.getAttribute('max'))
    }
    if (s.slug === 'snn-compression') {
      await click('.pause')
      assert.equal(await p.locator('.pause').textContent(), 'Play')
    }
    if (s.doi)
      assert.equal(
        await p.locator('a[href^="https://doi.org"]').getAttribute('href'),
        'https://doi.org/' + s.doi,
      )
    if (s.slug === 'aquascan') {
      await shot('research')
      await axe(p)
    }
  }
  await p.goto(base + '/cv')
  await p.waitForSelector('#pdf canvas:nth-child(2)')
  await click(a('full'))
  await p.waitForFunction(() => !!document.fullscreenElement)
  await click(a('full'))
  await p.waitForFunction(() => !document.fullscreenElement)

  await p.evaluate(() => {
    const orig = document.createElement.bind(document)
    document.createElement = function (tag, ...args) {
      const el = orig(tag, ...args)
      if (tag === 'iframe') {
        const current = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, 'contentWindow').get
        Object.defineProperty(el, 'contentWindow', {
          get() {
            const win = current.call(el)
            win.print = () => {
              window.printPages = win.document.querySelectorAll('canvas').length
            }
            return win
          },
        })
      }
      return el
    }
  })
  await click(a('print'))
  assert.equal(await p.evaluate(() => window.printPages), 2)
  for (const el of await p.locator('.cvlinks a').all()) {
    const pending = p.waitForEvent('download')
    await el.click()
    const d = await pending
    assert.equal(await d.failure(), null)
    console.log(d.suggestedFilename())
  }
  const phone = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  const m = await phone.newPage()
  observe(m)
  await m.goto(base)
  await m.waitForSelector('#stage.ready')
  await m.waitForTimeout(2000)
  await shot('mobile', m)
  console.log('Phone viewport render', await sample(m))
  await m.tap(a('explore'))
  await m.waitForTimeout(1400)
  const stick = await m.locator('#stick').boundingBox(),
    cdp = await phone.newCDPSession(m)
  const touch = async (type, x) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y: stick.y + 57 }] : [] })
  const start = await m.locator('#dot').getAttribute('style')
  await touch('touchStart', stick.x + 55)
  await touch('touchMove', stick.x + 100)
  await m.waitForTimeout(580)
  await touch('touchEnd')
  assert.notEqual(await m.locator('#dot').getAttribute('style'), start)
  await m.tap(a('exit'))
  await m.tap('[data-page=cv]')
  await m.waitForSelector('#pdf canvas')
  await shot('mobile-cv', m)
  await m.goto(base + '/recruiter')
  await shot('mobile-recruiter', m)
  for (const url of [
    '/recruiter',
    '/research/shrimp-counting',
    '/cv',
    '/experience',
    '/contact',
    '/research/pixelforensics',
  ]) {
    await m.goto(base + url)
    assert(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth), url)
  }
  await m.emulateMedia({ reducedMotion: 'reduce' })
  await m.goto(base)
  await m.waitForSelector('#stage.ready')
  await m.tap('[data-go=about]')
  await m.waitForSelector('dialog[open]')
  assert(!(await m.locator('body.driving').count()))
  const noGL = await browser.newPage()
  await noGL.addInitScript(() => {
    const fn = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (k, ...a) {
      return k.startsWith('webgl') ? null : fn.call(this, k, ...a)
    }
  })
  await noGL.goto(base)
  await noGL.waitForSelector('.still')
  assert(await noGL.locator('.still').evaluate((i) => i.naturalWidth > 0))
  await noGL.click(a('explore'))
  await noGL.waitForSelector('.flat')
  console.log('Touch, reduced motion, fallback, study routes and downloads OK')
  assert.deepEqual(errors, [])
} finally {
  console.log(errors)
  await browser.close()
}
