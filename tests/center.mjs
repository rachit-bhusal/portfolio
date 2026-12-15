import { chromium } from 'playwright'
import { strict as assert } from 'node:assert'
import { studies } from '../src/profile.ts'
const browser = await chromium.launch({ channel: 'chrome' })
const base = process.env.BASE_URL || 'http://127.0.0.1:4173'
try {
  const errors = []
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile ? { width: 375, height: 812 } : { width: 1440, height: 900 },
      isMobile: mobile,
      hasTouch: mobile,
    })
    p.setDefaultTimeout(10000)
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text())
    })
    await p.goto(base + '/research')
    const snap = async (n) => p.screenshot({ path: 'tmp/lab-' + (mobile ? 'mobile-' : '') + n + '.png' })
    const rows = p.locator('.library .row')
    assert.equal(await rows.count(), 4)
    await p.waitForTimeout(460)
    await snap('overview')
    const tab = (i) => p.click('[data-tab="' + i + '"]')
    const choose = (s) => p.selectOption('.library select', s)
    for (const study of studies) {
      await choose(study.slug)
      assert.equal(await rows.count(), 1)
      assert((await rows.innerText()).includes(study.name))
    }
    await choose('')
    await tab(5)
    assert.equal(await p.locator('.demo output').count(), 4)
    await p.click('button:text-is("Length")')
    assert.match(await p.locator('[data-study=shrimp-counting] output').innerText(), /pixels/)
    await snap('shrimp')
    await p.click('button:text-is("Edges")')
    await p.hover('.inspection')
    await snap('pixel')
    await p.locator('.probe').scrollIntoViewIfNeeded()
    await snap('signals')
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await tab(2)
    async function documentCheck(file, deck = false) {
      const preview = p.locator('[data-preview="' + file + '"]')
      await preview.click()
      const reader = p.locator('.reader .viewer')
      await reader.locator(deck ? '.pages img' : 'canvas').waitFor()
      await reader.locator('[data-action=next]').click()
      await reader.locator('[data-action=plus]').click()
      assert.match(await reader.locator('output').textContent(), /^2 /)
      assert.equal(await reader.locator('span').textContent(), '125%')
      if (!mobile) {
        await reader.locator('[data-action=full]').click()
        await p.waitForFunction(() => !!document.fullscreenElement)
        await reader.locator('[data-action=full]').click()
      }
      if (deck) await reader.locator('.pages img').evaluate((el) => el.decode())
      await p.waitForTimeout(400)
      await snap(file)
      await preview.click()
      assert.equal(await reader.count(), 0)
    }
    await documentCheck('aquascan-paper.pdf')
    await tab(3)
    await documentCheck('aquascan-talk.pptx', true)
    await documentCheck('shrimp-progress.pdf')
    await tab(4)
    assert.equal(await rows.count(), 2)
    console.log('Materials and demos passed', mobile ? 'phone' : 'desktop')
    await p.goto(base)
    await p.waitForSelector('#stage.ready')
    if (mobile) await p.tap('[data-action=menu]')
    await p.click((mobile ? 'dialog' : 'header') + ' [data-go=skills]')
    assert.equal(await p.locator('body.riding').count(), 0)
    await p.keyboard.press('Escape')
    await p.click('[data-action=explore]')
    await p.waitForSelector('#near')
    await p.click('#near')
    await p.waitForSelector('.inside .switches')
    await p.keyboard.press('Escape')
    await p.click('#map')
    assert.equal(await p.locator('.stops button').count(), 5)
    await p.click('.stops [data-pin=research]')
    await p.click('#selected [data-page=research]')
    await p.click('.inside [data-page="research/biosignals"]')
    await p.waitForSelector('.demo output')
    await p.click('dialog [data-action=back]')
    await p.waitForSelector('.library')
    await p.keyboard.press('Escape')
    assert.equal(await p.locator('#lasso').count(), 0)
    await p.close()
  }
  assert.deepEqual(errors, [])
  console.log('World interactions and console passed')
} finally {
  await browser.close()
}
