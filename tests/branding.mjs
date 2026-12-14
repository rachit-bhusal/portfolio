import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })
  await p.addInitScript(() =>
    localStorage.setItem('rachit.environment.v1', JSON.stringify({ time: 4, season: 3, weather: 1 })),
  )
  await p.goto('http://127.0.0.1:4173')
  await p.waitForSelector('#stage.ready')
  await p.addStyleTag({
    content: `
    .home header, .home footer, .actions, #lasso {display:none!important}
    .home .intro h1{font-size:108px}
    .home .intro .role {font-size:26px}
    .home .tagline {font-size:21px}
    .home .intro .hat-mark{width:102px;margin-bottom:22px}
    .home .intro{margin-top:-20px}
  `,
  })
  await p.evaluate(async () => {
    document.querySelector('.intro').prepend(document.querySelector('header .hat-mark'))
    await document.fonts.ready
  })
  await p.waitForTimeout(700)
  await p.screenshot({ path: 'public/share.png' })
  // Capture unadorned WebGL fallbacks at the two hero camera aspect ratios.
  await p.addStyleTag({ content: '.home .intro,.home #stage:after{display:none!important}' })
  const cdp = await p.context().newCDPSession(p)
  for (const [width, height, name] of [
    [1600, 960, 'island'],
    [780, 1688, 'trail-mobile'],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(850)
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'webp', quality: 89 })
    writeFileSync('public/' + name + '.webp', Buffer.from(data, 'base64'))
  }
} finally {
  await browser.close()
}
