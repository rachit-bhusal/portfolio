import { chromium } from 'playwright'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage({ viewport: { width: 1330, height: 810 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) errors.push(m.text().slice(-400))
  })
  const base = process.env.BASE_URL || 'http://127.0.0.1:4173',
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
    await p.screenshot({ path: 'tmp/arch-' + name + '.png' })
    console.log(name)
  }
  async function go(id) {
    await p.keyboard.press('m')
    await p.click('.stops [data-pin="' + id + '"]')
    await p.click('#selected [data-fast]')
    await p.waitForSelector('dialog[open]:not(.mapview)')
    await p.keyboard.press('Escape')
    await wait(720)
  }

  await start(3, 1, 3)
  await shot('hero')
  await p.mouse.move(960, 393)
  await p.mouse.down()
  await p.mouse.move(812, 337, { steps: 10 })
  await p.mouse.up()
  await wait(370)
  await shot('orbit')
  await p.hover('header [data-go=research]')
  await wait(900)
  await shot('catch')
  await p.mouse.move(1140, 452)
  await p.mouse.dblclick(1171, 419)
  await wait(2740)
  await shot('tumbleweed')

  await p.click('[data-action=explore]')
  await wait(1200)
  for (const id of ['home', 'about', 'education', 'experience', 'research']) {
    await go(id)
    await shot(id)
    if (id === 'research') {
      for (const [x, slug] of [
        [418, 'aquascan'],
        [523, 'shrimp-counting'],
        [808, 'pixelforensics'],
        [920, 'biosignals'],
      ]) {
        await p.mouse.click(x, 426)
        await p.waitForSelector('[data-study="' + slug + '"]', { timeout: 2100 })
        await p.keyboard.press('Escape')
      }
    }

    await p.mouse.move(815, 492)
    await p.mouse.down()
    await p.mouse.move(735, 503, { steps: 9 })
    await p.mouse.up()
    await wait(607)
    await shot(id + '-side')
  }
  for (const [season, weather, time, quality] of [
    [1, 4, 3, 'Medium'],
    [4, 5, 6, 'High'],
    [4, 6, 2, 'Low'],
  ]) {
    await p.click('[data-action=settings]')
    await p.selectOption('#quality', quality)
    await p.keyboard.press('Escape')
    await p.click('[data-action=environment]')
    for (const [key, n] of Object.entries({ season, weather, time }))
      await p.selectOption('#' + key, String(n))
    await p.keyboard.press('Escape')
    for (const id of ['education', 'about']) {
      await go(id)
      await wait(730)
      await shot(id + quality)
    }
  }
  if (errors.length) throw new Error(errors.join('\n'))
} finally {
  await browser.close()
}
