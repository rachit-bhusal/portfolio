import { library, paper } from './research.ts'
import { hatMark } from './brand.ts'
import { pennant } from './pennant.ts'
import { profile, studies, jobs, skills, education } from './profile.ts'
import { places } from './world/places.ts'
import { icon, btn } from './icons.ts'
export { icon, btn } from './icons.ts'
import { dock, guide, hud, worldMap, titleFor } from './navigation.ts'
export const sections = [
  'about',
  'education',
  'experience',
  'research',
  'leadership',
  'skills',
  'contact',
  'cv',
]
export const name = (s: string) => (s === 'home' ? 'Home Stable' : s === 'cv' ? 'View CV' : titleFor(s))
export const nav = (ids = sections) =>
  ids.map((s) => `<a href="/${s}" data-page="${s}">${name(s)}</a>`).join('')
export const file = '/cv/Rachit_Bhusal_CV-9c64fb607381.pdf'
const badge = `<button class="atlas-link" data-action="map">${icon('map', 21)}<span>World map</span><kbd>M</kbd></button>`
const letters = (text: string, offset = 0) =>
  [...text].map((l, i) => `<i style="--n:${i + offset}">${l}</i>`).join('')
const signature = `<svg class="signature" aria-label="Rachit Bhusal" viewBox="0 0 250 76"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M9 48Q34 8 39 12L18 63Q35 21 58 22C81 26 42 44 28 40Q57 65 70 59M53 49Q68 27 62 43T75 38Q59 52 79 44Q93 34 91 38T80 48Q91 50 106 18L90 47Q105 31 100 44T112 38Q106 56 124 36L132 22Q110 64 141 39M108 29L139 27M114 30l2 -3M127 52Q160 8 168 16Q158 32 144 57Q166 6 187 20Q197 30 162 36C213 30 162 65 149 50M178 44Q192 14 196 14L181 47Q195 33 191 44Q198 49 207 35Q193 57 214 37Q222 39 204 52Q229 32 219 46T241 20Q222 61 248 39M15 70Q97 49 235 61"/></svg>`
const brand = `<a href="/" class="brand" aria-label="Rachit Bhusal home">${hatMark}<em aria-hidden="true">Howdy, y'all!</em></a>`
export function header(flat = false) {
  return `<header>${brand}${flat ? '<nav>' + nav(['about', 'education', 'experience', 'research', 'contact']) + '</nav>' : dock()}<div class="tools">${flat ? '' : btn('audio', 'Enable sound', 'mute')}<a class="pill navy mode" href="${flat ? '/' : '/recruiter'}">${icon(flat ? 'compass' : 'briefcase', 17)}${flat ? 'Explore 3D' : 'Recruiter Mode'}</a>${btn('menu', 'Open navigation')}</div></header>`
}
export const home = () => `<div class="home">${header()}
<main class="welcome"><div class="intro"><button data-page="home" title="Welcome to my stable" class="hello"><span></span>Namaste, I’m ${pennant}</button>
<h1 aria-label="Rachit Bhusal"><span class="glyphs">${letters('RACHIT')}</span> <br><span class="glyphs">${letters('BHUSAL', 6)}</span></h1><div class="role">Software Engineer &amp; AI Researcher</div><p class="tagline">From the Himalayas to the American Heartland.</p>
<div class="actions"><button class="pill primary" data-action="explore">${icon('compass', 21)}Explore My World</button><a class="pill secondary" data-page="cv" href="/cv">${icon('file', 18)}View CV</a></div></div>
<div id="stage" role="region" aria-label="Interactive miniature of Nepal, Arkansas and New York"><canvas aria-hidden="true"></canvas>
${places.map((p) => `<button hidden class="pin" data-go="${p.id}" aria-label="Travel to ${p.name}"><span>${icon(p.icon, 20)}</span><b>${p.name}</b></button>`).join('')}
<div class="loading" role="status">${hatMark}<progress aria-label="Preparing scene" max="3" value="1"></progress>Preparing the trail…</div></div></main>
<footer>${badge}<div class="hint">${icon('camera', 16)} Drag to look around</div>
<div class="options">${btn('environment', 'Season, weather and time', 'leaf')}${btn('sun', 'Change time of day')}${btn('settings', 'World settings')}${btn('expand', 'Toggle fullscreen')}</div></footer>
${hud()}</div>`
export const links = `<div class="social"><a href="tel:+12149074368">${profile.phone}</a><a href="mailto:${profile.email}">${profile.email} ${icon('out', 15)}</a><a href="${profile.linkedin}">LinkedIn ${icon('out', 15)}</a><a href="${profile.github}">GitHub ${icon('out', 15)}</a></div>`
const link = (s: string, label: string) =>
  `<a class="textlink" data-page="${s}" href="/${s}">${label} ${icon('right', 17)}</a>`
export function content(id: string): string {
  const study = studies.find((s) => 'research/' + s.slug === id)
  if (study) return paper(study)
  switch (id) {
    case 'home':
    case 'namaste':
      return `<p class="kicker">Home Stable · Russellville, Arkansas</p><h2>Howdy, y’all! <span lang="ne">नमस्ते</span></h2><p>I’m Rachit Bhusal. I brought a little of Nepal to this Arkansas stable. There’s hot chiya and a plate of momos on the table. Pull up a seat or take the reins.</p><p>On horseback, use W to ride, A and D to steer, and Shift to gallop. On a phone, use the joystick. At each stop, tap the invitation or press E. Try the wooden directions here or tap a window at the Research Center to open its demo.</p><div class="switches"><button data-action="explore">Ride out</button><button data-action="map">World map</button><button data-action="guide">Riding guide</button></div>${link('about', 'My story')} ${link('cv', 'View my CV')} ${link('contact', 'Contact me')}<p><a href="/recruiter">Recruiter Mode ↗</a></p>${signature}`
    case 'about':
      return `<button class="journey" aria-label="Fly between Nepal and Arkansas" aria-pressed="false"><b>Nepal</b><span>✈</span><b>Arkansas</b></button><p>Namaste! I’m Rachit Bhusal. In Nepal I started wondering how software could make everyday problems easier to solve. That curiosity took me from Kathmandu to Russellville, Arkansas.</p><p>${profile.intro}</p><ol class="timeline"><li><b>2021 · Kathmandu</b>Interactive learning at MeroSiksha and later at OLE Nepal.</li><li><b>2022 · Computing</b>BSc (Honours) through Islington College.</li><li><b>2024 · Web engineering</b>Client websites and experiments at Resolution Digital.</li><li><b>2025 · Russellville</b>Graduate studies and sponsored research at Arkansas Tech.</li><li><b>2026 · New York</b>Presented two papers at IEEE UEMCON.</li><li><b>Graduate leadership</b>Vice President of the Graduate Student Council at Arkansas Tech University.</li></ol>${signature}${link('education', 'Education')} ${link('skills', 'Technical skills')}`
    case 'experience':
    case 'education': {
      const timeline = (id === 'experience' ? jobs : education)
        .map(
          ([title, role, date, desc, tools], i) =>
            `<details ${!i ? 'open' : ''}><summary><small>${date}</small><strong>${title}</strong>${role}${icon('down', 18)}</summary><p>${desc}</p>${tools ? '<p class="stack">' + tools + '</p>' : ''}</details>`,
        )
        .join('')
      if (id === 'experience')
        return `<p class="kicker">New York · Professional journey</p><p>My work has taken me from interactive classrooms in Nepal to client websites and a university research lab in Arkansas.</p>${timeline}${link('skills', 'Technical skills')} ${link('research', 'Research methods')}`
      return `<img src="/atu.webp" class="atu" loading="lazy" width="1260" height="588" alt="Arkansas Tech University clock cupola"><div class="campus-tabs switches"><button aria-pressed="true">Education</button><button aria-pressed="false">Leadership</button><button aria-pressed="false">Campus life</button></div><div data-campus>${timeline}</div><div data-campus hidden>${content('leadership')}</div><div data-campus hidden><h3>University involvement</h3><p>At Arkansas Tech I work with Dr. Robin Ghosh on computer vision for aquaculture and with Dr. Nimma on image forensics. I’ve also supported sponsored research and helped bring graduate students together through council events.</p>${link('research', 'Explore research')}</div>`
    }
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
      return library()
    case 'leadership':
      return `<p class="kicker">Arkansas Tech University</p><h2>Vice President, Graduate Student Council</h2><p>As Vice President of the Graduate Student Council at Arkansas Tech University, I support the President in coordinating council activities, recruiting and engaging graduate students, and organizing initiatives that strengthen the graduate student community.</p><p>I help plan events, encourage students to participate and bring their ideas to university representatives. I also contribute to council decisions and take care of the administrative details that keep our programs running.</p>${link('education', 'My academic journey')}`
    case 'macaques':
      return (
        '<h2>Courtyard company</h2><p>Watch the macaques climb the courtyard walls. Listen for the brass bell beside the stairs with sound enabled.</p>' +
        link('about', 'My story')
      )
    case 'guide':
      return guide()
    case 'contact':
      return `<p>Have a research question, an engineering opportunity or a project in mind?</p>${links}<form id="contact"><label>Your name<input name="name" required maxlength="80" autocomplete="name" pattern=".*\\S.*"></label><label>Email<input type="email" name="email" autocomplete="email" required maxlength="254"></label><label>Message<textarea name="message" required minlength="10" maxlength="3000" rows="4"></textarea></label><input name="website" class="trap" tabindex="-1" aria-hidden="true" autocomplete="off"><button class="pill primary">${icon('send', 16)}Prepare email</button><output aria-live="polite"></output></form>`
    case 'cv':
      return `<div class="honor"><strong>Best Presenter Award</strong><br>IEEE UEMCON 2026<br>New York, United States<br>IBM Headquarters · Armonk</div><div class="cvlinks"><a download="Rachit_Bhusal_CV.pdf" href="${file}">${icon('download', 17)} Download CV</a><a href="${file}" target="_blank" rel="noopener">Open PDF ↗</a></div><div class="viewer"><div class="bar">${btn('minus', 'Zoom out')}<span id="scale">100%</span>${btn('plus', 'Zoom in')}${btn('print', 'Print document')}${btn('full', 'Fullscreen preview', 'expand')}</div><div id="pdf"></div></div>`
    case 'menu':
      return '<div class="menu">' + nav() + '</div>'
    case 'map':
      return worldMap()
    case 'settings':
      return `<label>Graphics quality<select id="quality"><option>Auto</option><option>Low</option><option>Medium</option><option>High</option></select></label><label>Trail music <output for="musicLevel" id="musicValue"></output><input type="range" min="0" max="100" id="musicLevel"></label><label>Camera distance<input type="range" min="56" max="167" id="distance"></label><label>Joystick dead zone<input type="range" min="0" max="35" id="deadzone"></label><label class="toggle"><input type="checkbox" id="continuous"> Continuous gallop while riding forward</label><div class="setting-actions"><button data-action="resetCamera">Reset camera</button><button data-action="restore">Reset world</button><button data-action="guide">Controls guide</button><button data-action="terminal">Terminal</button></div>`
    case 'terminal':
      return '<pre id="log" aria-live="polite">Rachit’s terminal\nType help to see commands.</pre><form id="shell"><label>〉<input name="command" autofocus autocomplete="off" aria-label="Command"></label></form>'
    default:
      return link('', 'Return home')
  }
}
export function flat(id: string) {
  const all = id === 'recruiter',
    error = id === '404'
  return `<div class="flat">${header(true)}<main>${all ? `<section class="quick"><div><p class="kicker">From Nepal · Based in Russellville, Arkansas</p><h1>Rachit Bhusal<span>.</span></h1><p class="role">${profile.role}</p>${links}<div class="actions"><a class="pill primary" href="/cv">View CV ${icon('right')}</a><a class="pill secondary" href="${file}" download="Rachit_Bhusal_CV.pdf">Download CV</a></div></div>${signature}</section>` : `<a href="/recruiter" class="textlink">${icon('back', 18)} Full profile</a>`}
<div class="columns"><aside>${all ? sections.map((s) => '<a href="#section-' + s + '">' + name(s) + '</a>').join('') : nav()}</aside><div class="body">${(all ? sections : [id]).map((s) => `<section id="section-${s}"><${all ? 'h2' : 'h1'}>${error ? '404 · Off the map' : s.startsWith('research/') ? 'Research' : name(s)}</${all ? 'h2' : 'h1'}>${s === 'cv' && all ? link('cv', 'Preview and download CV') : content(s)}</section>`).join('')}</div></div></main></div>`
}
