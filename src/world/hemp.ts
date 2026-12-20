const count = 18
type Point = { x: number; y: number }
const point = () => ({ x: 0, y: 0 })
const tau = 2 * Math.PI
// Screen-space Verlet chain between the projected knuckles and the sliding honda.
// The rider pays out line during the cast, then draws the slack out of it.
export function hemp(canvas: HTMLCanvasElement) {
  const g = canvas.getContext('2d')!
  const links = Array.from({ length: count + 1 }, point),
    prev = links.map(point)
  const loop = Array.from({ length: 56 }, point)
  let impact = 1,
    latched = false,
    dustX = 0,
    dustY = 0,
    live = false,
    w = 0,
    h = 0,
    last = 0
  const width = () => Math.min(5.6, Math.max(3.85, innerWidth * 0.00332))
  function reset() {
    live = latched = false
    impact = 1
    canvas.hidden = true
    canvas.dataset.state = 'rest'
  }
  function simulate(
    ax: number,
    ay: number,
    bx: number,
    by: number,
    tight: number,
    dt: number,
    wind: number,
  ) {
    const length = Math.hypot(ax - bx, ay - by)
    const slack = (1 - 0.87 * tight) * Math.min(82, length * 0.242)
    const rest = Math.hypot(length, slack * 2.16) / count
    const steps = Math.max(1, Math.ceil(dt * 100))
    const delta = dt / steps
    const start = links[0],
      end = links[count]
    const reset = !live || Math.hypot(bx - end.x, by - end.y) > 280
    const x0 = end.x,
      y0 = end.y
    for (let step = 1; step <= steps; step++) {
      start.x = ax
      start.y = ay
      end.x = reset ? bx : x0 + ((bx - x0) * step) / steps
      end.y = reset ? by : y0 + ((by - y0) * step) / steps
      for (let i = 1; i < count; i++) {
        const p = links[i],
          q = prev[i],
          u = i / count
        if (reset) {
          q.x = p.x = ax + (bx - ax) * u
          q.y = p.y = ay + (by - ay) * u + slack * Math.sin(u * Math.PI)
        } else {
          const drag = Math.exp(-(5 + 14 * tight) * delta)
          const dx = ((p.x - q.x) * drag * delta) / last,
            dy = ((p.y - q.y) * drag * delta) / last
          q.x = p.x
          q.y = p.y
          p.x += dx + wind * 180 * delta * delta
          p.y += dy + 2110 * delta * delta
        }
      }
      last = delta
      for (let pass = 0; pass < 9; pass++) {
        for (let j = 0; j < count; j++) {
          const i = pass % 2 ? count - 1 - j : j
          const a = links[i],
            b = links[i + 1],
            x = b.x - a.x,
            y = b.y - a.y
          const scale =
            (1 - rest / Math.max(0.001, Math.sqrt(x * x + y * y))) *
            (i === 0 || i === count - 1 ? 1 : 0.5)
          if (i) {
            a.x += x * scale
            a.y += y * scale
          }
          if (i + 1 < count) {
            b.x -= x * scale
            b.y -= y * scale
          }
        }
      }
      for (let i = 1; i < count; i++) {
        const p = links[i],
          u = i / count
        // Bending resistance keeps slack segments from folding into sharp kinks.
        p.x += 0.32 * (links[i - 1].x + links[i + 1].x - 2 * p.x)
        p.y += 0.32 * (links[i - 1].y + links[i + 1].y - 2 * p.y)
        const k = 0.078 + 0.31 * tight
        p.x += (ax + (end.x - ax) * u + Math.sin(Math.PI * u) * wind * (1 - tight) * 6 - p.x) * k
        p.y += (ay + (end.y - ay) * u + slack * 4 * u * (1 - u) - p.y) * k
      }
    }
    live = true
  }
  function strand(nodes: Point[], from: number, to: number, thickness: number, closed = false) {
    const n = nodes.length
    const at = (i: number) => nodes[closed ? (n + i) % n : Math.max(0, Math.min(n - 1, i))]
    g.beginPath()
    const first = at(from)
    g.moveTo(first.x, first.y)
    for (let i = from; i < to; i++) {
      const a = at(i - 1),
        b = at(i),
        c = at(i + 1),
        d = at(i + 2)
      g.bezierCurveTo(
        b.x + (c.x - a.x) / 6,
        b.y + (c.y - a.y) / 6,
        c.x - (d.x - b.x) / 6,
        c.y - (d.y - b.y) / 6,
        c.x,
        c.y,
      )
    }
    g.lineJoin = g.lineCap = 'round'
    g.save()
    g.translate(1.7, 2.8)
    g.lineWidth = thickness + 2
    g.strokeStyle = 'rgba(37,13,3,.33)'
    g.stroke()
    g.restore()
    g.lineWidth = thickness + 1.3
    g.strokeStyle = 'rgba(49,26,10,.8)'
    g.stroke()
    g.lineWidth = thickness
    g.strokeStyle = '#a66935'
    g.stroke()
    g.lineWidth = thickness * 0.7
    g.strokeStyle = '#e1b16d'
    g.stroke()
    // Space the turns by arc length. Each ridge curves across the cord
    // from the shaded edge to the sunlit edge, following its local tangent.
    const twists = new Path2D()
    let step = thickness * 0.37
    for (let i = from; i < to; i++) {
      const a = at(i),
        b = at(i + 1),
        len = Math.hypot(b.x - a.x, b.y - a.y)
      if (len < 0.001) continue
      const tx = (b.x - a.x) / len,
        ty = (b.y - a.y) / len
      const dx = (tx * 0.29 - ty * 0.38) * thickness,
        dy = (ty * 0.29 + tx * 0.38) * thickness
      for (; step < len; step += thickness * 0.94) {
        const x = a.x + step * tx,
          y = a.y + step * ty
        twists.moveTo(x - dx, y - dy)
        twists.quadraticCurveTo(x + tx * 0.85, y + ty * 0.85, x + dx, y + dy)
      }
      step -= len
    }
    g.lineWidth = thickness * 0.31
    g.strokeStyle = '#885026'
    g.stroke(twists)
    g.save()
    g.translate(-0.64, -0.73)
    g.lineWidth = thickness * 0.28
    g.strokeStyle = '#ffe4a6'
    g.stroke(twists)
    g.restore()
  }
  function draw(
    dt: number,
    ax: number,
    ay: number,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    tilt: number,
    phase: number,
    tension: number,
    wind: number,
    power: number,
    label: HTMLElement | null,
  ) {
    const high = Math.min(innerHeight, Math.max(Math.ceil(innerHeight * 0.57), Math.ceil(ay + 96)))
    if (w !== innerWidth || high > h || h > innerHeight) {
      w = innerWidth
      h = Math.min(innerHeight, high + 50)
      const pixel = Math.min(devicePixelRatio, 1.65)
      canvas.width = Math.ceil(w * pixel)
      canvas.height = Math.ceil(h * pixel)
      canvas.style.height = h + 'px'
      g.setTransform(pixel, 0, 0, pixel, 0, 0)
    }
    g.clearRect(0, 0, w, h)
    g.globalAlpha = Math.min(1, power * 2)
    if (tension > 0.19 && !latched) {
      impact = 0
      dustX = cx + Math.sign(ax - cx) * rx * 0.42
      dustY = cy + ry * 0.7
    }
    latched = tension > 0.19
    impact += dt * 1.19
    if (impact < 1) {
      // A short radial puff from the cinch, then grit falls back under gravity.
      g.save()
      const spread = 1 - (1 - impact) ** 3
      for (let j = 0; j < 52; j++) {
        const a = j * 2.39996,
          r = spread * (24 + ((j * 41) % 51))
        const x = dustX + r * Math.cos(a) + wind * impact * 10
        const y = dustY + r * Math.sin(a) * 0.44 + impact * impact * 36
        g.globalAlpha = (1 - impact) ** 2 * (j < 10 ? 0.19 : 1)
        g.fillStyle = j % 3 ? '#ffd38a' : '#c38a48'
        g.beginPath()
        g.arc(x, y, j < 10 ? 5 + 17 * impact : 1 + (j % 4) * 0.35, 0, tau)
        g.fill()
      }
      g.restore()
    }
    const widthPx = width()
    const slant = Math.cos(tilt),
      sin = Math.sin(tilt)
    for (let i = 0; i < loop.length; i++) {
      const a = (i * tau) / loop.length
      const wave = (1 - tension) * (0.065 * Math.sin(3 * a - phase) + 0.045 * Math.sin(a + phase * 2))
      const broaden = 1 + tension * 0.44 * Math.sin(a) ** 2
      const x = rx * Math.cos(a) * (1 + wave) * broaden,
        y =
          ry *
          (Math.sin(a) * (1 + wave + tension * 0.29 * Math.cos(a) ** 2) +
            0.093 * Math.cos(2 * a - phase * 0.4) * (1 - tension))
      loop[i].x = cx + x * slant - y * sin
      // Pinch at the sides and draw the bottom of the loop towards the hand.
      const low = Math.max(0, Math.sin(a))
      const gather = tension * low ** 5
      loop[i].x += gather * Math.tanh((ax - cx) / 170) * rx * 0.105
      loop[i].y = cy + y * slant + x * sin + gather * 2.4 - tension * 1.5
    }
    const index = Math.round(
      14 +
        Math.max(-9, Math.min(9, (cx - ax) * 0.069)) * (1 - tension * 0.64) +
        Math.sin(phase) * 2 * (1 - tension),
    )
    const knot = loop[index]
    simulate(ax, ay, knot.x, knot.y, tension, dt, wind)
    canvas.hidden = false
    // The back arc is punched through at each live glyph. The front arc crosses the baseline.
    strand(loop, 28, 56, widthPx * 0.85, true)
    if (label && tension > 0.2) {
      g.save()
      const css = getComputedStyle(label)
      g.font = css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily
      g.textBaseline = 'middle'
      g.textAlign = 'center'
      g.globalCompositeOperation = 'destination-out'
      g.fillStyle = '#000'
      for (const letter of label.children) {
        const b = letter.getBoundingClientRect()
        g.fillText(letter.textContent || '', b.x + b.width / 2, b.y + b.height / 2)
      }
      g.restore()
    }
    strand(links, 0, count, widthPx)
    strand(loop, 0, 28, widthPx, true)
    g.save()
    g.translate(knot.x, knot.y)
    g.scale(widthPx / 3.9, widthPx / 3.9)
    const tag = new Path2D()
    tag.moveTo(0, 0)
    tag.bezierCurveTo(-2, 7, -10, 6, -13, 11 + 2 * Math.sin(phase))
    g.strokeStyle = '#522e15'
    g.lineWidth = 4.4
    g.stroke(tag)
    g.strokeStyle = '#e6b578'
    g.lineWidth = 2.5
    g.stroke(tag)
    g.rotate(tilt + 0.28 + 0.4 * Math.sin(phase) * (1 - tension))
    // Spliced eye and short bound tail
    g.beginPath()
    g.ellipse(-4, 1, 5.37, 3.49, -0.38, 0, tau)
    g.lineWidth = widthPx + 1
    g.strokeStyle = '#512e15'
    g.stroke()
    g.lineWidth = widthPx - 1
    g.strokeStyle = '#e0ac66'
    g.stroke()
    for (let i = -1; i <= 1; i++) {
      g.beginPath()
      g.ellipse(i * 3, 0, 2.6, 4.3, 0.25, 0, tau)
      g.fillStyle = '#cc9250'
      g.fill()
      g.strokeStyle = '#694121'
      g.lineWidth = 1
      g.stroke()
      g.fillStyle = '#ffdf98'
      g.fillRect(i * 3 - 1, -3, 2, 1.7)
    }
    g.restore()
  }
  return { draw, reset }
}
