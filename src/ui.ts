import { hatMark } from './brand.ts'
import { pennant } from './pennant.ts'
import { profile, studies, jobs, skills, education, type Study } from './profile.ts'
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
export const name = (s: string) => (s === 'cv' ? 'View CV' : titleFor(s))
export const nav = (ids = sections) =>
  ids.map((s) => `<a href="/${s}" data-page="${s}">${name(s)}</a>`).join('')
export const file = '/cv/Rachit_Bhusal_CV-9c64fb607381.pdf'
const badge = `<button class="atlas-link" data-action="map">${icon('map', 21)}<span>World map</span><kbd>M</kbd></button>`
const letters = (text: string, offset = 0) =>
  [...text].map((l, i) => `<i style="--n:${i + offset}">${l}</i>`).join('')
const signature = `<svg class="signature" aria-label="Rachit Bhusal" viewBox="0 0 250 76"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M9 48Q34 8 39 12L18 63Q35 21 58 22C81 26 42 44 28 40Q57 65 70 59M53 49Q68 27 62 43T75 38Q59 52 79 44Q93 34 91 38T80 48Q91 50 106 18L90 47Q105 31 100 44T112 38Q106 56 124 36L132 22Q110 64 141 39M108 29L139 27M114 30l2 -3M127 52Q160 8 168 16Q158 32 144 57Q166 6 187 20Q197 30 162 36C213 30 162 65 149 50M178 44Q192 14 196 14L181 47Q195 33 191 44Q198 49 207 35Q193 57 214 37Q222 39 204 52Q229 32 219 46T241 20Q222 61 248 39M15 70Q97 49 235 61"/></svg>`
const brand = `<a href="/" class="brand" aria-label="Rachit Bhusal home">${hatMark}<em aria-hidden="true">Howdy, y'all!</em></a>`
export function header(flat = false) {
  return `<header>${brand}${flat ? '<nav>' + nav(['about', 'experience', 'research', 'leadership', 'contact']) + '</nav>' : dock()}<div class="tools">${flat ? '' : btn('audio', 'Enable sound', 'mute')}<a class="pill navy mode" href="${flat ? '/' : '/recruiter'}">${icon(flat ? 'compass' : 'briefcase', 17)}${flat ? 'Explore 3D' : 'Recruiter Mode'}</a>${btn('menu', 'Open navigation')}</div></header>`
}
export const home = () => `<div class="home">${header()}
<main class="welcome"><div class="intro"><button data-page="namaste" title="Find the momo stop" class="hello"><span></span>Namaste, I’m ${pennant}</button>
<h1 aria-label="Rachit Bhusal"><span class="glyphs">${letters('RACHIT')}</span> <br><span class="glyphs">${letters('BHUSAL', 6)}</span></h1><div class="role">Software Engineer &amp; AI Researcher</div><p class="tagline">From the Himalayas to the American Heartland.</p>
<div class="actions"><button class="pill primary" data-action="explore">${icon('compass', 21)}Explore on Horseback</button><a class="pill secondary" data-page="cv" href="/cv">${icon('file', 18)}View CV</a></div></div>
<div id="stage" role="region" aria-label="Interactive miniature of Nepal, Arkansas and New York"><canvas aria-hidden="true"></canvas>
${places.map((p) => `<button hidden class="pin" data-go="${p.id}" aria-label="Travel to ${p.name}"><span>${icon(p.icon, 20)}</span><b>${p.name}</b></button>`).join('')}
<div class="loading" role="status">${hatMark}<progress aria-label="Preparing scene" max="3" value="1"></progress>Preparing the trail…</div></div></main>
<footer>${badge}<div class="hint">${icon('location', 16)} Russellville, Arkansas</div>
<div class="options">${btn('environment', 'Season, weather and time', 'leaf')}${btn('sun', 'Change time of day')}${btn('settings', 'World settings')}${btn('expand', 'Toggle fullscreen')}</div></footer>
${hud()}</div>`
export const links = `<div class="social"><a href="tel:+12149074368">${profile.phone}</a><a href="mailto:${profile.email}">${profile.email} ${icon('out', 15)}</a><a href="${profile.linkedin}">LinkedIn ${icon('out', 15)}</a><a href="${profile.github}">GitHub ${icon('out', 15)}</a></div>`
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
      return `<div class="journey"><b>Nepal</b><span>✈</span><b>Arkansas</b></div><p>${profile.intro}</p><ol class="timeline"><li><b>2021 · Kathmandu</b>Interactive learning at MeroSiksha and later at OLE Nepal.</li><li><b>2022 · Computing</b>BSc (Honours) through Islington College.</li><li><b>2024 · Web engineering</b>Client websites and experiments at Resolution Digital.</li><li><b>2025 · Russellville</b>Graduate studies and sponsored research at Arkansas Tech.</li><li><b>2026 · New York</b>Presented two papers at IEEE UEMCON.</li><li><b>Graduate leadership</b>Vice President of the Graduate Student Council at Arkansas Tech University.</li></ol>${signature}${link('education', 'Education')} ${link('skills', 'Technical skills')}`
    case 'experience':
    case 'education':
      return (
        (id === 'education'
          ? `<img src="/atu.webp" class="atu" loading="lazy" width="1260" height="588" alt="Model of Arkansas Tech’s brick academic building and clock cupola"><p>I’m pursuing a Master of Science in Information Technology at Arkansas Tech University. As a Graduate Research Assistant, I work with Dr. Robin Ghosh on computer vision for aquaculture. With Dr. Nimma I investigate evidence of editing in individual image regions. I’ve also worked in the Office of Research and Sponsored Programs and serve as Vice President of the Graduate Student Council.</p>${link('research', 'Explore the research')} ${link('leadership', 'Student Council')}`
          : '') +
        (id === 'experience' ? jobs : education)
          .map(
            ([title, role, date, desc, tools], i) =>
              `<details ${i === 0 ? 'open' : ''}><summary><small>${date}</small><strong>${title}</strong>${role}${icon('down', 18)}</summary><p>${desc}</p>${tools ? '<p class="stack">' + tools + '</p>' : ''}</details>`,
          )
          .join('')
      )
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
      return `<p>From fish health to signal compression, I study how much we can learn from imperfect data.</p><h3>Selected publications</h3>${studies.map((p, i) => `${i === 2 ? '<h3>Manuscripts & ongoing research</h3>' : ''}<a class="row" href="/research/${p.slug}" data-page="research/${p.slug}"><span>0${i + 1}</span><div><strong>${p.name}</strong><small>${p.status}</small></div>${icon('out')}</a>`).join('')}<h3>Research Symposium</h3><p>At Southern Arkansas University in Magnolia, I presented an AquaScan poster on mobile fish disease classification and AI-assisted guidance.</p>`
    case 'leadership':
      return `<p class="kicker">Arkansas Tech University</p><h2>Vice President, Graduate Student Council</h2><p>As Vice President of the Graduate Student Council at Arkansas Tech University, I support the President in coordinating council activities, recruiting and engaging graduate students, and organizing initiatives that strengthen the graduate student community.</p><p>I help plan events, encourage students to participate and bring their ideas to university representatives. I also contribute to council decisions and take care of the administrative details that keep our programs running.</p>${link('education', 'My academic journey')}`
    case 'new-york':
      return `<p class="kicker">New York · IEEE UEMCON 2026</p><h2>From the lab to New York</h2><p>At IBM Headquarters in Armonk, NY, I presented our two papers on fish disease classification and shrimp detection, counting and length estimation. The question behind the work was simple. What could a fish farmer learn from a phone photograph, and how should we explain uncertainty?</p>${link('research/aquascan', 'Try the AquaScan demo')}`
    case 'tea':
      return '<h2 lang="ne">एक कप चिया?</h2><p>A cup of tea? Take a break on the village road. Watch the macaques, then follow the ridge to the lookout.</p><button class="pill navy" data-go="outlook">Ride to the lookout</button>'
    case 'outlook':
      return `<p class="kicker">Himalayan Pass</p><h2>From Nepal to Arkansas.</h2><p>My journey started in Kathmandu, building learning tools for students. It continues in Russellville, exploring computer vision with my research team.</p>${signature}${link('about', 'See the timeline')}`
    case 'macaques':
      return '<h2>Courtyard company</h2><p>Watch the youngest macaques near the tea house. Try the little brass bell beside the temple, then follow the path west for a cup of chiya.</p><button class="pill navy" data-go="tea">Ride to the tea house</button>'
    case 'gym':
      return '<h2>Always learning. Always building.</h2><p>You found the outdoor gym. Nudge a weight, then try the football on the lawn. Notice how their momentum differs.</p>'
    case 'guide':
      return guide()
    case 'contact':
      return `<p>Have a research question, an engineering opportunity or a project in mind?</p>${links}<form id="contact"><label>Your name<input name="name" required maxlength="80" autocomplete="name" pattern=".*\\S.*"></label><label>Email<input type="email" name="email" autocomplete="email" required maxlength="254"></label><label>Message<textarea name="message" required minlength="10" maxlength="3000" rows="4"></textarea></label><input name="website" class="trap" tabindex="-1" aria-hidden="true" autocomplete="off"><button class="pill primary">${icon('send', 16)}Prepare email</button><output aria-live="polite"></output></form>`
    case 'cv':
      return `<div class="honor"><strong>Best Presenter Award</strong><br>IEEE UEMCON 2026<br>New York, United States<br>IBM Headquarters · Armonk</div><div class="cvlinks"><a download="Rachit_Bhusal_CV.pdf" href="${file}">${icon('download', 17)} Download CV</a><a href="${file}" target="_blank" rel="noopener">Open PDF ↗</a></div><div class="viewer"><div class="bar">${btn('minus', 'Zoom out')}<span id="scale">100%</span>${btn('plus', 'Zoom in')}${btn('print', 'Print document')}${btn('full', 'Fullscreen preview', 'expand')}</div><div id="pdf"></div></div>`
    case 'namaste':
      return '<h2 lang="ne">नमस्ते! चिया पिउनुहुन्छ?</h2><p>Namaste! Would you like some tea? You found the momo stop. Currently exploring the intersection of AI, research, and software engineering. Try the terminal for another shortcut.</p><button class="pill navy" data-action="terminal">Open terminal</button>'
    case 'menu':
      return '<div class="menu">' + nav() + '</div>'
    case 'map':
      return worldMap()
    case 'settings':
      return `<label>Graphics quality<select id="quality"><option>Auto</option><option>Low</option><option>Medium</option><option>High</option></select></label><label>Camera distance<input type="range" min="56" max="167" id="distance"></label><label>Joystick dead zone<input type="range" min="0" max="35" id="deadzone"></label><label class="toggle"><input type="checkbox" id="continuous"> Continuous gallop while riding forward</label><div class="setting-actions"><button data-action="resetCamera">Reset camera</button><button data-action="restore">Reset world</button><button data-action="guide">Controls guide</button><button data-action="terminal">Terminal</button></div>`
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
