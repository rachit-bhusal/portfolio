import { localSky, town, type Forecast } from './weather.ts'
import { describeSky, skyAt, previewTime, timeBand } from './astronomy.ts'
import { icon } from './icons.ts'
export const seasons = ['Automatic', 'Spring', 'Summer', 'Autumn', 'Winter']
export const weather = [
  'Automatic',
  'Clear',
  'Partly Cloudy',
  'Overcast',
  'Rain',
  'Thunderstorm',
  'Snow',
  'Light Fog',
]
export const times = ['Automatic', 'Sunrise', 'Morning', 'Afternoon', 'Golden Hour', 'Sunset', 'Night']
export const defaults = { season: 0, weather: 0, time: 0, lightning: true }
export type Preferences = typeof defaults
const tz = 'America/Chicago'
const clock = (zone: string) =>
  new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    hourCycle: 'h23',
    timeZone: zone,
  })
const stamp = (zone: string) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: zone,
    timeZoneName: 'short',
  })
const lists = { season: seasons, weather, time: times }
const key = 'rachit.environment.v1'
export function settings() {
  const s = { ...defaults }
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '{}')
    for (const k of ['season', 'weather', 'time'] as const)
      if (Number.isInteger(saved[k]) && lists[k][saved[k]]) s[k] = saved[k]
    if (typeof saved.lightning === 'boolean') s.lightning = saved.lightning
  } catch {
    /* Calendar settings work with storage disabled. */
  }
  return s
}
export function resolve(s: Preferences, now = new Date(), live?: Forecast, area = town) {
  const f = s.weather ? undefined : live
  const local = clock(f?.timezone ?? (area === town ? tz : 'UTC'))
  const parts = Object.fromEntries(
    local
      .formatToParts(!f && area !== town ? new Date(+now + area.longitude * 240000) : now)
      .map((i) => [i.type, +i.value]),
  )
  const { year, month, day, hour } = parts
  const start = month - (month % 3) - 1
  const progress = s.season
    ? 0.51
    : (Date.UTC(year, month - 1, day, hour) - Date.UTC(year, start, 1)) /
      (Date.UTC(year, start + 3, 1) - Date.UTC(year, start, 1))
  const season =
    s.season || Math.floor(((month + ((f?.south ?? area.latitude < 0) ? 6 : 0)) % 12) / 3) || 4
  const instant = s.time ? previewTime(area, Date.UTC(year, month - 1, day), s.time) : now.getTime()
  const sample = skyAt(area, instant)
  const time = s.time || timeBand(sample)
  const pattern = (day * 7 + month + Math.floor(hour / 6)) % 12
  const sky =
    s.weather ||
    f?.sky ||
    (season === 4
      ? 6
      : pattern === 0
        ? 4
        : season === 1
          ? 2
          : time === 2 && season === 3
            ? 7
            : pattern > 7
              ? 2
              : 1)
  const frost =
    season === 4
      ? Math.min(1, 0.36 + progress * 3.4)
      : season === 1
        ? Math.max(0, 0.65 - progress * 5)
        : 0
  const autumn = season === 3 ? Math.min(1, 0.13 + progress * 2.35) : 0
  return {
    ...sample,
    automatic: !s.time,
    season,
    sky,
    time,
    progress,
    lightning: s.lightning,
    spring: season === 1 ? 1 : 0,
    summer: season === 2 ? 1 : 0,
    fall: autumn,
    winter: frost,
    bare:
      season === 4
        ? 1
        : season === 3
          ? Math.max(0, (progress - 0.64) * 2.75)
          : season === 1
            ? Math.max(0, 1 - progress * 4)
            : 0,
    wind: f ? Math.min(1, f.wind / 38) : sky === 5 ? 1 : 0.34,
    rain: sky === 4 ? (f ? Math.min(0.97, 0.33 + f.precipitation * 0.54) : 0.76) : sky === 5 ? 1 : 0,
    storm: sky === 5 ? 1 : 0,
    snow: sky === 6 ? 1 : 0,
    cover: f
      ? Math.min(1, Math.max(f.depth * 17, sky === 6 ? 0.35 : 0))
      : Math.max(frost, sky === 6 ? 0.67 : 0),
    cloud: f?.cloud ?? [0, 0.03, 0.46, 0.87, 0.9, 1, 0.7, 0.55][sky],
    mist:
      sky === 7
        ? 1
        : sky === 6
          ? 0.43
          : sky === 5
            ? 0.45
            : sky === 4
              ? 0.32
              : !f && season === 3 && time === 2
                ? 0.29
                : 0,
    night: time === 6 ? 1 : 0,
    sunset: time === 5 ? 1 : time === 1 ? 0.72 : time === 4 ? 0.34 : 0,
    festive: month === 12 && season === 4 ? 1 : 0,
  }
}
export type Climate = ReturnType<typeof resolve>
export const symbols = ['sun', 'flower', 'sun', 'leaf', 'snowflake']
export function climateUI(panel: HTMLElement, apply: (state: Climate) => void) {
  let prefs = settings()
  let state = resolve(prefs)
  const live = localSky(update)
  const env = document.querySelector<HTMLButtonElement>('[data-action=environment]')!
  const quick = document.querySelector<HTMLButtonElement>('[data-action=sun]')!
  function update() {
    const f = prefs.weather ? undefined : live.reading
    state = resolve(prefs, new Date(), f, live.area)
    const glyph = [
      '',
      state.night ? 'clearNight' : 'clear',
      state.night ? 'nightCloud' : 'partly',
      'cloud',
      'rain',
      'storm',
      'snowflake',
      'fog',
    ][state.sky]
    env.innerHTML = icon(glyph)
    env.title = seasons[state.season] + ' · ' + weather[state.sky] + ' · ' + times[state.time]
    if (f) env.title += ' · ' + f.celsius + '°C · Live'
    env.ariaLabel = 'Season, weather and time · ' + env.title
    quick.innerHTML = icon(state.night ? 'moon' : state.sunset > 0.5 ? 'sunset' : 'sun')
    document.documentElement.dataset.time = String(state.night ? 2 : state.sunset > 0.5 ? 1 : 0)
    const card = panel.querySelector<HTMLElement>('.forecastBox')
    if (card) {
      const location = live.personal ? 'Your area' : 'Russellville, Arkansas'
      card.querySelector('strong')!.textContent = location
      card.querySelector('time')!.textContent =
        (prefs.time ? 'Preview · ' : '') +
        stamp(f?.timezone ?? (live.personal ? 'UTC' : tz)).format(new Date(state.instant)) +
        ' · ' +
        seasons[state.season]
      card.querySelector('.celestial')!.textContent = describeSky(state)
      card.querySelector('.forecast')!.textContent =
        weather[state.sky] +
        ' · ' +
        times[state.time] +
        (f ? ' · ' + f.wind + ' km/h wind' : ' · Simulated weather')
      card.querySelector('.temperature')!.textContent = f
        ? f.celsius + '°C / ' + Math.round(f.celsius * 1.8 + 32) + '°F'
        : ''
      card.querySelector('.wx-status')!.textContent =
        live.status ||
        (f ? 'Live · Updated ' + f.updated : prefs.weather ? 'Choose Automatic for live weather.' : '')
      const use = card.querySelector<HTMLButtonElement>('#locate')!
      use.textContent = live.locating ? 'Cancel' : live.personal ? 'Use Russellville' : 'Use my location'
      card.dataset.live = String(!!f)
    }
    apply(state)
  }
  function save() {
    if (!prefs.weather) void live.refresh()
    try {
      localStorage.setItem(key, JSON.stringify(prefs))
    } catch {
      /* session only */
    }
    update()
  }
  function open() {
    const body = panel.querySelector<HTMLElement>('.inside')!
    body.innerHTML = `<div class="forecastBox"><div class="sky-line"><strong></strong><b class="temperature"></b></div><time></time><small class="forecast"></small><small class="celestial"></small><div class="sky-line"><span role="status" class="wx-status"></span><button id="locate" type="button"></button></div><small class="credit">Weather by <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>. Using your location shares a rounded area for this visit.</small></div><div class="seasonCards">${seasons
      .slice(1)
      .map(
        (name, i) =>
          `<button data-season="${i + 1}" aria-pressed="${prefs.season === i + 1}">${icon(symbols[i + 1])}${name}</button>`,
      )
      .join(
        '',
      )}</div>${(['season', 'weather', 'time'] as const).map((k) => `<label class="choice">${k}<select id="${k}">${lists[k].map((s, i) => `<option value="${i}" ${prefs[k] === i ? 'selected' : ''}>${s}</option>`).join('')}</select></label>`).join('')}<label class="toggle"><input type="checkbox" id="flash" ${prefs.lightning ? 'checked' : ''}> Distant lightning</label><button class="textlink" id="autoReset">Restore automatic settings</button>`
    body.onchange = (e) => {
      const el = e.target as HTMLInputElement
      if (el.id === 'flash') prefs.lightning = el.checked
      else {
        if (el.id === 'weather' && +el.value) live.reset()
        prefs[el.id as keyof typeof lists] = +el.value
      }
      save()
      body
        .querySelectorAll<HTMLElement>('[data-season]')
        .forEach((b) => (b.ariaPressed = String(Number(b.dataset.season) === prefs.season)))
    }
    body.onclick = (e) => {
      const b = (e.target as Element).closest('button')
      if (!b) return
      if (b.id === 'locate') {
        prefs.weather = 0
        body.querySelector<HTMLSelectElement>('#weather')!.value = '0'
        if (live.personal || live.locating) live.reset()
        else live.locate()
        save()
        return
      }
      if (b.id === 'autoReset') {
        live.reset()
        prefs = { ...defaults }
      } else if (b.dataset.season) prefs.season = +b.dataset.season
      else return
      save()
      open()
    }
    update()
  }
  function tick() {
    if (document.hidden) return
    if (!prefs.weather) void live.refresh()
    update()
  }
  tick()
  document.addEventListener('visibilitychange', tick)
  setInterval(tick, 30000)
  return {
    open,
    get state() {
      return state
    },
    next() {
      prefs.time = state.time === 4 ? 5 : state.time === 5 ? 6 : 4
      save()
    },
  }
}
