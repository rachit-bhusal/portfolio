import {
  MapPin,
  MountainSnow,
  FlaskConical,
  GraduationCap,
  AudioLines,
  VolumeX,
  Sun,
  Moon,
  Sunset,
  Maximize,
  Minimize,
  Settings2,
  BriefcaseBusiness,
  Compass,
  FileText,
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Trophy,
  Code2,
  Mail,
  Coffee,
  X,
  Menu,
  RotateCcw,
  Map,
  Download,
  Printer,
  Plus,
  Minus,
  Terminal,
  Check,
  Globe,
  ChevronDown,
  Send,
} from 'lucide'
import { profile, studies, jobs, skills, education, type Study } from './profile.ts'
import { places } from './world/places.ts'
const icons: Record<string, typeof MapPin> = {
  location: MapPin,
  mountain: MountainSnow,
  flask: FlaskConical,
  graduation: GraduationCap,
  sound: AudioLines,
  mute: VolumeX,
  sun: Sun,
  moon: Moon,
  sunset: Sunset,
  expand: Maximize,
  shrink: Minimize,
  settings: Settings2,
  briefcase: BriefcaseBusiness,
  compass: Compass,
  file: FileText,
  out: ArrowUpRight,
  right: ArrowRight,
  back: ArrowLeft,
  trophy: Trophy,
  code: Code2,
  mail: Mail,
  coffee: Coffee,
  close: X,
  menu: Menu,
  reset: RotateCcw,
  map: Map,
  download: Download,
  print: Printer,
  plus: Plus,
  minus: Minus,
  terminal: Terminal,
  check: Check,
  globe: Globe,
  down: ChevronDown,
  send: Send,
}
export const icon = (key: string, size = 20) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[
    key
  ]
    .map(
      ([tag, props]) =>
        '<' +
        tag +
        ' ' +
        Object.entries(props)
          .map(([k, v]) => k + '="' + v + '"')
          .join(' ') +
        '/>',
    )
    .join('')}</svg>`
export const btn = (id: string, label: string, svg = id) =>
  `<button class="circle" data-action="${id}" aria-label="${label}" title="${label}">${icon(svg)}</button>`
export const sections = [
  'about',
  'education',
  'experience',
  'research',
  'awards',
  'skills',
  'contact',
  'cv',
]
export const name = (s: string) => (s === 'cv' ? 'View CV' : s.charAt(0).toUpperCase() + s.slice(1))
export const nav = (ids = sections) =>
  ids.map((s) => `<a href="/${s}" data-page="${s}">${name(s)}</a>`).join('')
export const file = (academic = true) => '/cv/Rachit-Bhusal-' + (academic ? 'Academic-CV' : 'Resume')
export const badge = `<a class="award" data-page="awards" href="/awards"><span>${icon('trophy', 24)}</span><div><strong>Best Presenter Award</strong><small>IEEE UEMCON 2026 · New York</small></div>${icon('out', 17)}</a>`
const brand = `<a href="/" class="brand"><img src="/mark.svg" alt="" width="46" height="36">Rachit Bhusal</a>`
export function header(flat = false) {
  return `<header>${brand}<nav>${nav(['about', 'experience', 'research', 'awards', 'contact'])}</nav><div class="tools">${flat ? '' : btn('audio', 'Enable sound', 'mute')}<a class="pill navy mode" href="${flat ? '/' : '/recruiter'}">${icon(flat ? 'compass' : 'briefcase', 17)}${flat ? 'Explore 3D' : 'Recruiter Mode'}</a>${btn('menu', 'Open navigation')}</div></header>`
}
export const home = () => `<div class="home">${header()}
<main class="welcome"><div class="intro"><button data-page="namaste" title="Find the momo stop" class="hello"><span></span>Namaste, I’m <svg viewBox="0 0 22 26" width="21" height="24" aria-hidden="true"><path stroke="#123777" stroke-width="1.3" fill="#ea1847" d="M2 2 17 13H9l10 11H2z"/><path fill="#fff" d="M4 8q2 4 5 0a2.5 2.5 0 0 1-5 0"/><circle fill="white" cx="7" cy="18.7" r="2.5"/></svg></button>
<h1>Rachit <br>Bhusal<span>.</span></h1><p class="role">${profile.role}</p><p class="location">${icon('location', 18)} ${profile.location}</p>
<div class="actions"><button class="pill primary" data-action="explore">${icon('compass', 21)}Explore My World</button><a class="pill secondary" data-page="cv" href="/cv">${icon('file', 18)}View CV</a></div></div>
<div id="stage" aria-label="Interactive miniature of Nepal, Arkansas and New York"><canvas aria-hidden="true"></canvas>
${places.map((p) => `<button hidden class="pin" data-go="${p.id}" aria-label="Travel to ${p.name}"><span>${icon(p.icon, 20)}</span><b>${p.name}</b></button>`).join('')}
<div class="loading" role="status"><progress aria-label="Building island" max="3" value="1"></progress>Assembling the island…</div></div></main>
<footer>${badge}<div class="hint">${icon('location', 16)} Click a marker to travel</div>
<div class="options">${btn('sun', 'Change time of day')}${btn('settings', 'World settings')}${btn('expand', 'Toggle fullscreen')}</div></footer>
<div class="hud"><div class="controls"><button class="pill navy" data-action="exit">${icon('back', 18)}Home</button>${btn('map', 'Destinations')}${btn('reset', 'Reset rover')}${btn('terminal', 'Open terminal')}</div>
<a class="drivecv circle" href="/cv" aria-label="View CV" title="View CV" data-page="cv">${icon('file')}</a><button id="map" aria-label="Open island map" data-action="map"><span>${places.map((p) => `<i style="left:${50 + p.x * 4.6}%;top:${50 + p.z * 6}%"></i>`).join('')}<i id="dot"></i></span></button>
<div id="stick" aria-label="Move rover" role="group"><i></i></div><button class="pill primary" id="near" hidden></button>
<div class="instructions">W A S D &nbsp; / &nbsp; Arrow keys to drive &nbsp; · &nbsp; R to reset</div></div></div>`
export const links = `<div class="social"><a href="mailto:${profile.email}">${profile.email} ${icon('out', 15)}</a><a href="${profile.linkedin}">LinkedIn ${icon('out', 15)}</a><a href="${profile.github}">GitHub ${icon('out', 15)}</a></div>`
const link = (s: string, label: string) =>
  `<a class="textlink" data-page="${s}" href="/${s}">${label} ${icon('right', 17)}</a>`
export function paper(p: Study) {
  return `<article class="paper"><p class="kicker">${p.status}</p><h2>${p.title}</h2>${p.authors ? '<p class="authors">' + p.authors + '</p>' : ''}<p>${p.abstract}</p><div class="demo" data-study="${p.slug}"></div><h3>My contribution</h3><p>${p.role}</p><h3>Method</h3><p>${p.method}</p>${p.result ? '<h3>Findings</h3><p>' + p.result + '</p>' : ''}<p class="stack">${p.tools}</p>
${p.doi ? '<a class="textlink" href="https://doi.org/' + p.doi + '">View paper on IEEE Xplore ' + icon('out', 16) + '</a> <button class="cite" data-action="cite">Copy BibTeX</button>' : ''}
${p.url ? '<a class="textlink" href="' + p.url + '">View paper ↗</a>' : ''}${p.pdf ? '<a class="textlink" href="' + p.pdf + '">Download PDF ↓</a>' : ''}
<div>${link('research', 'All research')}</div></article>`
}
export function content(id: string) {
  const study = studies.find((s) => 'research/' + s.slug === id)
  if (study) return paper(study)
  switch (id) {
    case 'about':
      return `<div class="journey"><b>Nepal</b><span>✈</span><b>Arkansas</b></div><p>${profile.intro}</p><ol class="timeline"><li><b>2021 · Kathmandu</b>Interactive learning at MeroSiksha and later at OLE Nepal.</li><li><b>2022 · Computing</b>BSc (Honours) through Islington College.</li><li><b>2024 · Web engineering</b>Client websites and experiments at Resolution Digital.</li><li><b>2025 · Russellville</b>Graduate studies and sponsored research at Arkansas Tech.</li><li><b>2026 · New York</b>Presented AquaScan at IEEE UEMCON.</li></ol>${link('education', 'Education')} ${link('skills', 'Technical skills')}`
    case 'experience':
    case 'education':
      return (id === 'experience' ? jobs : education)
        .map(
          ([title, role, date, desc, tools], i) =>
            `<details ${i === 0 ? 'open' : ''}><summary><small>${date}</small><strong>${title}</strong>${role}${icon('down', 18)}</summary><p>${desc}</p>${tools ? '<p class="stack">' + tools + '</p>' : ''}</details>`,
        )
        .join('')
    case 'skills':
      return Object.entries(skills)
        .map(
          ([k, v]) =>
            `<details open><summary><strong>${k}</strong>${icon('down')}</summary><div class="chips">${v
              .split(', ')
              .map((s) => '<span>' + s + '</span>')
              .join('')}</div></details>`,
        )
        .join('')
    case 'research':
      return `<p>From fish health to signal compression, I study how much we can learn from imperfect data.</p>${studies.map((p, i) => `<a class="row" href="/research/${p.slug}" data-page="research/${p.slug}"><span>0${i + 1}</span><div><strong>${p.name}</strong><small>${p.status}</small></div>${icon('out')}</a>`).join('')}`
    case 'awards':
      return `<div class="medal">${icon('trophy', 64)}</div><p class="kicker">IEEE UEMCON 2026 · New York, USA</p><h2>Best Presenter Award</h2><p>I presented AquaScan, our mobile platform for freshwater fish disease classification. I showed how our team connected a photo-based prediction to a retrieval assistant that explains the result.</p>${link('research/aquascan', 'Explore AquaScan')}`
    case 'contact':
      return `<p>Have a research question, an engineering opportunity or a project in mind?</p>${links}<form id="contact"><label>Your name<input name="name" required maxlength="80" autocomplete="name" pattern=".*\\S.*"></label><label>Email<input type="email" name="email" autocomplete="email" required maxlength="254"></label><label>Message<textarea name="message" required minlength="10" maxlength="3000" rows="4"></textarea></label><input name="website" class="trap" tabindex="-1" aria-hidden="true" autocomplete="off"><button class="pill primary">${icon('send', 16)}Prepare email</button><output aria-live="polite"></output></form>`
    case 'cv':
      return `<div class="cvlinks">${[true, false].map((a) => `<a download href="${file(a)}.pdf">${icon('download', 17)} Download ${a ? 'academic CV' : 'résumé'}</a>`).join('')}</div><div class="viewer"><div class="bar"><select aria-label="Choose document"><option value="1">Academic CV</option><option value="0">Résumé</option></select>${btn('minus', 'Zoom out')}<span id="scale">100%</span>${btn('plus', 'Zoom in')}${btn('print', 'Print document')}${btn('full', 'Fullscreen preview', 'expand')}</div><div id="pdf"></div></div>`
    case 'namaste':
      return '<h2 lang="ne">नमस्ते! चिया पिउनुहुन्छ?</h2><p>Namaste! Would you like some tea? You found the momo stop. Try the terminal for another shortcut.</p><button class="pill navy" data-action="terminal">Open terminal</button>'
    case 'menu':
      return '<div class="menu">' + nav() + '</div>'
    case 'map':
      return places
        .map(
          (p) =>
            `<button class="row" data-go="${p.id}">${icon(p.icon)}<strong>${p.name}</strong> ${name(p.id)} ${icon('right')}</button>`,
        )
        .join('')
    case 'settings':
      return `<label>Graphics quality<select id="quality"><option>Auto</option><option>Low</option><option>Medium</option><option>High</option></select></label><p>Drive with WASD, arrow keys or the joystick. Select a landmark for automatic navigation. Press R to reset and Escape to return.</p><div class="actions"><button class="pill navy" data-action="terminal">Terminal</button>${link('map', 'Destinations')}</div>`
    case 'terminal':
      return '<pre id="log" aria-live="polite">Rachit’s terminal\nType help to see commands.</pre><form id="shell"><label>〉<input name="command" autofocus autocomplete="off" aria-label="Command"></label></form>'
    default:
      return link('', 'Return home')
  }
}
export function flat(id: string) {
  const all = id === 'recruiter',
    error = id === '404'
  return `<div class="flat">${header(true)}<main>${all ? `<section class="quick"><div><p class="kicker">From Nepal · Based in Russellville, Arkansas</p><h1>Rachit Bhusal<span>.</span></h1><p class="role">${profile.role}</p>${links}<div class="actions"><a class="pill primary" href="/cv">View CV ${icon('right')}</a><a class="pill secondary" href="${file(false)}.pdf" download>Download résumé</a></div></div>${badge}</section>` : `<a href="/recruiter" class="textlink">${icon('back', 18)} Full profile</a>`}
<div class="columns"><aside>${all ? sections.map((s) => '<a href="#section-' + s + '">' + name(s) + '</a>').join('') : nav()}</aside><div class="body">${(all ? sections : [id]).map((s) => `<section id="section-${s}"><${all ? 'h2' : 'h1'}>${error ? '404 · Off the map' : s.startsWith('research/') ? 'Research' : name(s)}</${all ? 'h2' : 'h1'}>${s === 'cv' && all ? link('cv', 'Preview and download both editions') : content(s)}</section>`).join('')}</div></div></main></div>`
}
