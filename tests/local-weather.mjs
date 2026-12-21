import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { defaults, resolve } from '../src/climate.ts'
import { skyCode } from '../src/weather.ts'
const base = process.env.BASE_URL || 'http://127.0.0.1:4173'
const browser = await chromium.launch({ channel: 'chrome' })
const sample = {
  timezone: 'Australia/Sydney',
  current: {
    temperature_2m: 18,
    weather_code: 61,
    wind_speed_10m: 23,
    cloud_cover: 86,
    is_day: 1,
    precipitation: 0.45,
    snow_depth: 0,
    time: 1770613200,
  },
}
for (const [code, sky] of [
  [0, 1],
  [2, 2],
  [3, 3],
  [45, 7],
  [61, 4],
  [81, 4],
  [75, 6],
  [95, 5],
  [99, 5],
  [1234, 0],
])
  assert.equal(skyCode(code), sky)
const scene = resolve(defaults, new Date('2026-12-15T00:00Z'), {
  timezone: sample.timezone,
  south: true,
  sky: 4,
  daylight: true,
  precipitation: 0.5,
  wind: 24,
  cloud: 0.81,
  depth: 0,
})
assert(scene.season === 2 && scene.rain > 0 && scene.cloud === 0.81 && !scene.cover && scene.wind > 0.55)
const errors = []
try {
  for (const phone of [false, true]) {
    const context = await browser.newContext({
      viewport: phone ? { width: 390, height: 844 } : { width: 1366, height: 850 },
      isMobile: phone,
      hasTouch: phone,
      permissions: ['geolocation'],
      geolocation: { latitude: -33.895642, longitude: 151.223894 },
    })
    const p = await context.newPage()
    p.on('pageerror', (e) => errors.push(e.message))
    const areas = []
    let fail = false
    await p.route('https://api.open-meteo.com/**', (route) => {
      const u = new URL(route.request().url())
      areas.push([u.searchParams.get('latitude'), u.searchParams.get('longitude')])
      return fail ? route.fulfill({ status: 503 }) : route.fulfill({ json: sample })
    })
    await p.goto(base)
    await p.waitForSelector('#stage.ready')
    await p.click('[data-action=environment]')
    await p.waitForSelector('[data-live=true]')
    assert.deepEqual(areas, [['35.3', '-93.1']])
    await p.click('#locate')
    await p.waitForSelector('[data-live=true]')
    assert.deepEqual(areas[1], ['-33.9', '151.2'])
    assert.match(await p.innerText('.forecastBox'), /Your area/)
    assert.match(await p.innerText('.forecast'), /Rain.*23 km/)
    assert(!(await p.evaluate(() => JSON.stringify(localStorage))).includes('151.2'))
    await p.waitForTimeout(430)
    await p.screenshot({ path: 'tmp/weather-' + phone + '.png' })
    await p.click('#locate')
    await p.waitForSelector('[data-live=true]')
    assert.deepEqual(areas.at(-1), ['35.3', '-93.1'])
    await p.evaluate(() =>
      Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: { getCurrentPosition: (ok) => (window.provideLocation = ok) },
      }),
    )
    await p.click('#locate')
    await p.getByText('Cancel', { exact: true }).waitFor()
    await p.click('#locate')
    await p.evaluate(() => window.provideLocation({ coords: { latitude: 37.45, longitude: 123.555 } }))
    await p.waitForSelector('[data-live=true]')
    assert.deepEqual(areas.at(-1), ['35.3', '-93.1'])
    assert.equal(areas.length, 4)
    await p.selectOption('#weather', '6')
    assert.match(await p.innerText('.forecast'), /Snow.*Simulated/)
    await p.click('#autoReset')
    await p.waitForSelector('[data-live=true]')
    assert.deepEqual(areas.at(-1), ['35.3', '-93.1'])
    await p.evaluate(() =>
      Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: { getCurrentPosition: (_, fail) => setTimeout(() => fail({ code: 1 }), 30) },
      }),
    )
    await p.click('#locate')
    await p.getByText(/permission declined/).waitFor()
    fail = true
    await p.click('#autoReset')
    await p.getByText(/Live weather unavailable/).waitFor()
    await p.keyboard.press('Escape')
    await p.click('header [data-action=audio]')
    await p.waitForSelector('[aria-label="Mute sound"]')
    await p.click('[data-action=settings]')
    await p.locator('#musicLevel').fill('0')
    assert.equal(await p.innerText('#musicValue'), '0%')
    await p.keyboard.press('Escape')
    await p.click('[data-action=settings]')
    assert.equal(await p.inputValue('#musicLevel'), '0')
    await p.keyboard.press('Escape')
    await p.click('header [data-action=audio]')
    await p.waitForSelector('[aria-label="Enable sound"]')
    console.log(
      phone ? 'Phone' : 'Desktop',
      'weather, privacy, fallback, overrides and audio controls passed',
    )
    await context.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
