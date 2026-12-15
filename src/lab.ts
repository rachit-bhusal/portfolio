const head = (label: string) => '<div class="labtop">Illustration · ' + label + '</div>'
const svg = (body: string) => '<svg viewBox="0 0 480 180" aria-hidden="true">' + body + '</svg>'
const range = (label: string, min: number, max: number, value: number) =>
  `<label>${label}<input aria-label="${label}" type="range" min="${min}" max="${max}" value="${value}"></label>`
export function demo(el: HTMLElement, id: string) {
  const bind = (fn: (n: number) => void) => {
    const input = el.querySelector('input')!
    input.oninput = () => fn(+input.value)
    fn(+input.value)
  }
  const note = '<output aria-live="polite"></output>'
  const show = (s: string) => {
    el.querySelector('output')!.textContent = s
  }
  if (id === 'aquascan') {
    el.innerHTML =
      head('Select a fish · no live inference') +
      '<div class="tank">' +
      ['#fdb350', '#67ece1', '#ffa391']
        .map(
          (c, i) =>
            `<button aria-label="Fish ${i + 1}">${svg(`<path fill="${c}" d="M112 90Q252 -68 416 90Q255 254 112 90L22 166V14Z"/><path fill="#fff9" d="M218 38Q150 92 218 141L249 150Q198 90 249 30Z"/><circle cx="344" cy="75" r="13" fill="#11243b"/>`)}</button>`,
        )
        .join('') +
      '</div><div class="workflow">Fish image → Detection → Classification → Confidence → Retrieval → AI explanation</div>' +
      note
    const btns = el.querySelectorAll('button')
    btns.forEach(
      (b, i) =>
        (b.onclick = () => {
          btns.forEach((a) => a.setAttribute('aria-pressed', String(a === b)))
          show(
            [
              'Fish detected → classifier ranks seven categories → retrieve relevant passages → explain the top prediction.',
              'Partial view → low confidence → request another photograph before suggesting a category.',
              'Fish detected → compare top three predictions → retrieve background information for each.',
            ][i],
          )
        }),
    )
    btns[0].click()
  } else if (id === 'biosignals') {
    const amp = (i: number) =>
      Math.sin(i * 0.231) * (0.38 + 0.19 * Math.sin(i * 0.034)) +
      0.19 * Math.cos(0.48 * i) +
      0.09 * Math.sin(i * 1.43)
    const line = Array.from({ length: 441 }, (_, i) => [i + 20, 90 - amp(i) * 79].join(',')).join(' ')
    el.innerHTML =
      head('Synthetic accelerometer trace') +
      svg(
        `<path d="${Array.from({ length: 21 }, (_, i) => 'M' + (20 + i * 22) + ' 12v156').join('')} M20 45h440 M20 90h440 M20 135h440" stroke="#94ded533"/><polyline points="${line}" stroke="#8befe2" fill="none" stroke-width="2"/><rect class="sweep" x="20" width="3" height="180" fill="#89fff9" opacity=".55"/><g class="probe"><path d="M0 -180V180" stroke="#efbd73"/><circle r="6" fill="#ffb252"/></g>`,
      ) +
      range('Inspect sample', 0, 440, 230) +
      note
    bind((n) => {
      el.querySelector('.probe')!.setAttribute(
        'transform',
        'translate(' + (n + 20) + ' ' + (90 - amp(n) * 79) + ')',
      )
      show('Sample ' + n + ' · normalized amplitude ' + amp(n).toFixed(3) + ' · synthetic signal')
    })
  } else if (id === 'shrimp-counting') {
    const layers = [
      'Original',
      'Water mask',
      'Segmentation',
      'Contours',
      'Count',
      'Length',
      'Reliability',
    ]
    el.innerHTML =
      head('Simulated overhead view · white bowl') +
      '<div class="bowl"></div><div class="switches">' +
      layers.map((s) => '<button>' + s + '</button>').join('') +
      '</div>' +
      note
    const controls = el.querySelectorAll('button')
    function draw(n: number) {
      controls.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)))
      const shrimp = [
        [194, 53, 28],
        [235, 39, -13],
        [285, 66, 47],
        [213, 99, 70],
        [257, 84, -27],
        [280, 129, 53],
        [234, 142, -7],
      ]
        .map(([x, y, a], i) => {
          const ink = ['#dea378', '#ff9e7d', '#d8c380'][i % 3],
            mask = ['#88469c', '#c83459', '#166ec6', '#007567'][i % 4]
          return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-18 4Q-12 -12 4 -6Q23 -5 18 1Q16 5 4 2Q-8 -4 -14 6L-20 10Z" fill="${n === 2 ? mask : ink}" stroke="${n >= 3 ? '#016563' : '#784126'}" stroke-width="${n >= 3 ? 2 : 1}"/><path d="M13 0Q28 -9 30 1M10 2l-4 6M5 1l-5 5M0 1l-5 5M-8 -6l2 6M-13 -3l3 4" fill="none" stroke="#7c492a"/><circle cx="13" cy="-2" r="1.8"/>${n >= 5 ? '<ellipse rx="22" ry="9" stroke="#014362" fill="none"/><path d="M-22 0H22" stroke="#081836" stroke-dasharray="3 2"/>' : ''}</g>${n >= 4 ? '<text x="' + (x - 7) + '" y="' + (y - 11) + '" font-size="11" font-weight="bold" fill="#071e2c">' + (n >= 5 ? '44 px' : i + 1) + '</text>' : ''}`
        })
        .join('')
      el.querySelector('.bowl')!.innerHTML = svg(
        '<ellipse cx="240" cy="90" rx="91" ry="84" fill="' +
          (n === 1 ? '#4fcdc4' : '#b5d9d9') +
          '" stroke="#fff" stroke-width="10"/>' +
          shrimp,
      )
      show(
        [
          'Seven drawn shrimp in a shallow bowl.',
          'Isolate water to exclude the rim.',
          'YOLO11 assigns one mask per instance.',
          'Trace the boundary of each mask.',
          'Seven separate contours → seven shrimp.',
          'Fit an ellipse and read its major axis in illustrative pixels.',
          'Equal lengths, different angles. Restore each image axis before fitting to avoid orientation bias.',
        ][n],
      )
    }
    controls.forEach((b, i) => (b.onclick = () => draw(i)))
    draw(0)
  } else {
    const features = ['Noise', 'Compression', 'Frequency', 'Edges', 'Illumination']
    el.innerHTML =
      head('Synthetic edit · move the magnifier') +
      '<div class="inspection"></div>' +
      range('Before / after', 0, 480, 223) +
      '<div class="switches">' +
      features.map((s) => '<button>' + s + '</button>').join('') +
      '</div>' +
      note
    const box = el.querySelector<HTMLElement>('.inspection')!
    const buttons = el.querySelectorAll('button')
    let index = 0,
      split = 223,
      x = 331,
      y = 92
    function draw() {
      const scene =
        '<rect width="480" height="180" fill="#9dd8e0"/><circle cx="121" cy="51" r="27" fill="#ffe3a0"/><path d="M0 120L167 32L292 129L390 63L480 125V180H0" fill="#476678"/><path d="M0 112L220 140L480 105V180H0" fill="#869559"/>'
      const edit =
        '<path d="M300 86h66v49h-66Z" fill="#d69154"/><path d="M290 86L333 53L376 86Z" fill="#993829"/><rect x="325" y="105" width="16" height="30" fill="#512e1e"/>'
      const heat = ['#ffed7d', '#ff9564', '#f44174', '#ff7135', '#ffb75f'][index]
      const mark =
        '<ellipse cx="' +
        (324 + index * 5) +
        '" cy="' +
        (85 + index * 5) +
        '" rx="46" ry="41" stroke="' +
        heat +
        '" stroke-width="2" fill="' +
        heat +
        '" opacity=".53"/>'
      box.innerHTML = svg(
        `<defs><clipPath id="compare"><rect x="${split}" width="480" height="180"/></clipPath><clipPath id="lens"><circle cx="${x}" cy="${y}" r="36"/></clipPath></defs>${scene}<g clip-path="url(#compare)">${edit + mark}</g><path d="M${split} 0v180" stroke="white" stroke-width="3"/><g clip-path="url(#lens)"><g transform="translate(${-x} ${-y}) scale(2)">${scene + edit + mark}</g></g><circle cx="${x}" cy="${y}" r="36" fill="none" stroke="#fff" stroke-width="3"/>`,
      )
    }
    bind((n) => {
      split = n
      draw()
    })
    box.onpointermove = (e) => {
      const r = box.getBoundingClientRect()
      x = ((e.clientX - r.left) / r.width) * 480
      y = ((e.clientY - r.top) / r.height) * 180
      draw()
    }
    buttons.forEach(
      (b, i) =>
        (b.onclick = () => {
          index = i
          buttons.forEach((btn, j) => btn.setAttribute('aria-pressed', String(i === j)))
          show(
            features[i] +
              ' · ' +
              [
                'Look for changes in grain across the roof.',
                'Compare block patterns around the house.',
                'Inspect local changes in fine texture.',
                'Follow the boundary of the inserted roof.',
                'Compare the wall brightness with the hillside.',
              ][i] +
              ' The colored region illustrates a possible mismatch.',
          )
          draw()
        }),
    )
    buttons[0].click()
  }
}
