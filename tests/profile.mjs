import { chromium } from 'playwright'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-precise-memory-info'] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const m = (window.measure = { calls: 0, triangles: 0, textures: 0, buffers: 0, programs: 0 })
    for (const [name, key] of [
      ['Texture', 'textures'],
      ['Buffer', 'buffers'],
      ['Program', 'programs'],
    ])
      for (const verb of ['create', 'delete']) {
        const method = verb + name,
          old = gl[method]
        gl[method] = function (...a) {
          m[key] += verb === 'create' ? 1 : -1
          return old.apply(this, a)
        }
      }
    for (const method of [
      'drawArrays',
      'drawArraysInstanced',
      'drawElements',
      'drawElementsInstanced',
    ]) {
      const old = gl[method]
      gl[method] = function (...a) {
        m.calls++
        m.triangles +=
          (a[method.includes('Arrays') ? 2 : 1] * (method.endsWith('Instanced') ? a.at(-1) : 1)) / 3
        return old.apply(this, a)
      }
    }
  })
  page.on('pageerror', console.error)
  await page.goto('http://127.0.0.1:4173/')
  await page.waitForSelector('#stage.ready')
  await page.click('[data-action=settings]')
  await page.selectOption('#quality', 'High')
  await page.keyboard.press('Escape')
  async function sample(label) {
    const result = await page.evaluate(async () => {
      const m = window.measure,
        gl = document.querySelector('#stage canvas').getContext('webgl2')
      const debug = gl.getExtension('WEBGL_debug_renderer_info')
      let start = performance.now(),
        prev = start,
        last = m.calls,
        tri = m.triangles,
        ts = []
      while (performance.now() - start < 3200) {
        await new Promise(requestAnimationFrame)
        if (m.calls !== last) {
          const now = performance.now()
          ts.push(now - prev)
          prev = now
          last = m.calls
        }
      }
      const elapsed = prev - start
      return {
        gpu: gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
        size: [gl.drawingBufferWidth, gl.drawingBufferHeight],
        fps: (1000 * ts.length) / elapsed,
        avgMs: elapsed / ts.length,
        p95: ts.sort((a, b) => a - b)[Math.floor(ts.length * 0.95)],
        calls: (m.calls - window.startCalls) / ts.length,
        triangles: (m.triangles - tri) / ts.length,
        heapMB: performance.memory.usedJSHeapSize / 1048576,
        buffers: m.buffers,
        programs: m.programs,
        textures: m.textures,
      }
    })
    console.log(label, JSON.stringify(result))
  }
  for (const label of ['Home', 'Explore', 'Journey']) {
    if (label === 'Explore') await page.click('[data-action=explore]')
    if (label === 'Journey') await page.click('header [data-go=education]')
    await page.waitForTimeout(label === 'Journey' ? 500 : 2600)
    await page.evaluate(() => (window.startCalls = window.measure.calls))
    await sample(label)
  }
} finally {
  await browser.close()
}
