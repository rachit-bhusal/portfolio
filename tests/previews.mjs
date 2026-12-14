import { chromium } from 'playwright'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage({ viewport: { width: 1330, height: 810 } })
  p.on('pageerror', (e) => console.log('error', e.message))
  p.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) console.log(m.text().slice(-700))
  })
  const base = 'http://127.0.0.1:4173',
    wait = (n) => p.waitForTimeout(n)
  async function start(season, weather, time) {
    await p.goto(base)
    await p.evaluate((v) => localStorage.setItem('rachit.environment.v1', JSON.stringify(v)), {
      season,
      weather,
      time,
    })
    await p.reload()
    await p.waitForSelector('#stage.ready')
    await wait(1110)
  }
  const shot = async (name) => {
    await p.screenshot({ path: 'docs/' + name + '.png' })
    console.log(name)
  }
  async function go(id) {
    await p.keyboard.press('m')
    await p.click('.stops [data-pin="' + id + '"]')
    await p.click('#selected [data-fast]')
    await p.waitForSelector('dialog[open]:not(.mapview)')
    await p.keyboard.press('Escape')
    await wait(1650)
  }
  for (const width of [320, 390, 844, 1180, 1181, 1280, 1450, 1451, 1536, 1920]) {
    if (width === 320) await p.goto(base)
    await p.setViewportSize({ width, height: 816 })
    await p.evaluate(() => document.fonts.ready)
    await wait(220)
    const boxes = await p.locator('header .brand,header .dock,header .tools').evaluateAll((els) =>
      els
        .filter((e) => e.offsetWidth)
        .map((e) => {
          const r = e.getBoundingClientRect()
          return [Math.round(r.x), Math.round(r.right)]
        }),
    )
    if (boxes.some(([x, y], i) => x < 0 || y > width || (i && boxes[i - 1][1] > x)))
      throw Error('header overlap ' + width + ' ' + JSON.stringify(boxes))
  }
  await p.setViewportSize({ width: 1330, height: 810 })
  await start(4, 6, 3)
  await shot('snow')
  await p.waitForSelector('#lasso[data-state=swing]:visible')
  await wait(950)
  await shot('swing')
  await p.hover('header [data-go=research]')
  await wait(1250)
  await shot('catch')
  await start(2, 1, 3)
  await shot('summer')
  await p.waitForSelector('#lasso[data-state=swing]:visible')
  await wait(650)
  await p.click('[data-action=explore]')
  await wait(2750)
  await p.waitForSelector('#lasso[hidden]', { state: 'attached', timeout: 2000 })
  await shot('meadow')
  await go('education')
  await shot('campus')
  await start(3, 1, 4)
  await shot('fall')
  await go('about')
  await shot('temple')
  await start(1, 5, 2)
  await shot('rain')
  await start(3, 1, 6)
  await go('new-york')
  await shot('city')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.click('[data-action=menu]')
  await wait(850)
  await shot('menu')
} finally {
  await browser.close()
}
