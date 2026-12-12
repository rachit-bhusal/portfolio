const head = (label: string) => '<div class="labtop">Simulation · ' + label + '</div>'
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
      head('Select a fish') +
      '<div class="tank">' +
      ['#fdb350', '#67ece1', '#ffa391']
        .map(
          (c, i) =>
            `<button aria-label="Fish ${i + 1}">${svg(`<path fill="${c}" d="M112 90Q252 -68 416 90Q255 254 112 90L22 166V14Z"/><path fill="#fff9" d="M218 38Q150 92 218 141L249 150Q198 90 249 30Z"/><circle cx="344" cy="75" r="13" fill="#11243b"/>`)}</button>`,
        )
        .join('') +
      '</div>' +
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
  } else if (id === 'snn-compression') {
    const nodes = Array.from({ length: 18 }, (_, i) => [
      46 + 96 * Math.floor(i / 4),
      30 + 40 * (i % 4) + (i > 15 ? 40 : 0),
    ])
    const paths = nodes
      .slice(0, 16)
      .flatMap(([x, y], i) =>
        nodes
          .filter((v, j) => Math.floor(j / 4) === Math.floor(i / 4) + 1 && Math.abs(v[1] - y) < 89)
          .map(
            ([u, v]) =>
              `<path d="M${x} ${y}L${u} ${v}" stroke="#669ba9" opacity=".5"/><circle r="3" fill="#ffab5c"><animateMotion dur="2.6s" begin="-${(i % 4) * 0.11 + 2.6 - Math.floor(i / 4) * 0.58}s" repeatCount="indefinite" path="M${x} ${y}L${u} ${v}"/></circle>`,
          ),
      )
      .join('')
    el.innerHTML =
      head('Spike propagation') +
      svg(paths + nodes.map(([x, y]) => `<circle fill="#54eed8" cx="${x}" cy="${y}" r="7"/>`).join('')) +
      range('Playback speed', 1, 4, 2) +
      '<button class="pause">Pause</button>'
    const network = el.querySelector('svg')!
    const pause = el.querySelector('button')!
    function toggle() {
      if (network.animationsPaused()) {
        network.unpauseAnimations()
        pause.textContent = 'Pause'
      } else {
        network.pauseAnimations()
        pause.textContent = 'Play'
      }
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) toggle()
    pause.onclick = toggle
    bind((n) =>
      network.querySelectorAll('animateMotion').forEach((a) => a.setAttribute('dur', 5.2 / n + 's')),
    )
  } else if (id === 'pixelforensics') {
    const view =
      '<rect width="480" height="180" fill="#a2dce3"/><circle cx="324" cy="58" r="33" fill="#ffcc57"/><path d="M0 151L130 22 260 156 381 71 480 154V180H0" fill="#206275"/><path d="M82 70L130 22 175 69 126 51" fill="white"/><path d="M0 140Q190 194 480 133V180H0" fill="#328f71"/>'
    el.innerHTML =
      head('Illustrative edit heatmap') +
      svg(
        view +
          '<defs><radialGradient id="heat"><stop stop-color="#f94e15"/><stop offset=".53" stop-color="#fe8500" stop-opacity=".8"/><stop offset="1" stop-color="yellow" stop-opacity="0"/></radialGradient><clipPath id="slice"><rect width="240" height="180"/></clipPath></defs><g clip-path="url(#slice)"><rect width="480" height="180" fill="#16276bae"/><circle cx="324" cy="58" r="69" fill="url(#heat)"/></g><path stroke="white" stroke-width="4" d="M0 0v180"/>',
      ) +
      range('Photo → heatmap', 0, 100, 72) +
      note
    bind((n) => {
      el.querySelector('clipPath rect')!.setAttribute('width', String(n * 4.8))
      el.querySelector('svg>path:last-child')!.setAttribute('transform', 'translate(' + n * 4.8 + ' 0)')
      show('The added sun is marked by a simulated local inconsistency.')
    })
  } else if (id === 'measurement-bias') {
    el.innerHTML =
      head('Resizing bias') +
      svg(
        '<ellipse cx="240" cy="90" rx="75" ry="22" stroke="#8fe7de" fill="none" stroke-width="3"/><ellipse cx="240" cy="90" rx="75" ry="22" stroke="#fda84a" fill="none" stroke-width="3"/>',
      ) +
      range('Orientation', 0, 90, 40) +
      note
    bind((n) => {
      el.querySelectorAll('ellipse').forEach((e, i) =>
        e.setAttribute(
          'transform',
          `translate(240 90) scale(1 ${i ? 1.333 : 1}) rotate(${n}) translate(-240 -90)`,
        ),
      )
      show(n + '° · Original in cyan. Orange shows a 4:3 image stretched vertically to a square.')
    })
  } else {
    const labels = [
      'Original illustration',
      'Water isolation',
      'Instance segmentation',
      'Counting',
      'Length estimation',
    ]
    el.innerHTML =
      head('Shrimp analysis') + '<div class="bowl"></div>' + range('Pipeline stage', 1, 5, 1) + note
    bind((n) => {
      el.querySelector('.bowl')!.innerHTML = svg(
        `<rect width="480" height="180" fill="${n === 1 ? '#b99977' : '#112638'}"/><ellipse cx="240" cy="90" rx="177" ry="87" fill="#78c3ce" stroke="${n === 1 ? 'white' : '#41ffe3'}" stroke-width="6"/>` +
          [
            [145, 65, 35],
            [228, 44, -10],
            [319, 66, 20],
            [177, 118, -30],
            [275, 114, 52],
            [343, 111, -10],
          ]
            .map(
              ([x, y, a], i) =>
                `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-21 0Q0 -23 21 0L32 -9 29 10 21 2Q-2 -11 -21 8Z" fill="${n >= 3 ? ['#ff6848', '#8043e2', '#fff661'][i % 3] : '#996056'}"/>${n === 5 ? '<ellipse rx="30" ry="14" stroke="white" fill="none"/><path d="M-30 0h60" stroke="white"/>' : ''}</g>${n === 4 ? '<text x="' + x + '" y="' + (y + 16) + '">' + (i + 1) + '</text>' : ''}`,
            )
            .join(''),
      )
      show(
        n +
          ' / 5 · ' +
          labels[n - 1] +
          (n === 4 ? ' · Six illustrated masks' : n === 5 ? ' · Major axis in pixels' : ''),
      )
    })
  }
}
