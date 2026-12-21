export const town = { latitude: 35.3, longitude: -93.1 }
export type Area = typeof town
const interval = 15 * 60 * 1000
export function skyCode(code: number) {
  if (code === 0) return 1
  if (code === 1 || code === 2) return 2
  if (code === 3) return 3
  if (code === 45 || code === 48) return 7
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 6
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 4
  if ([95, 96, 99].includes(code)) return 5
  return 0
}

export async function forecast(area: Area, signal: AbortSignal) {
  const params = new URLSearchParams({
    latitude: area.latitude.toFixed(1),
    longitude: area.longitude.toFixed(1),
    current: 'temperature_2m,weather_code,cloud_cover,wind_speed_10m,is_day,precipitation,snow_depth',
    timezone: 'auto',
    daily: 'sunrise,sunset',
    forecast_days: '1',
    timeformat: 'unixtime',
  })
  const response = await fetch('https://api.open-meteo.com/v1/forecast?' + params, {
    signal,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    cache: 'no-store',
  })
  if (!response.ok) throw Error('Forecast unavailable')
  const { current: c, daily, timezone } = await response.json()
  if (
    !c ||
    typeof timezone !== 'string' ||
    !skyCode(c.weather_code) ||
    ![c.temperature_2m, c.wind_speed_10m, c.cloud_cover, c.time, c.precipitation].every(
      Number.isFinite,
    ) ||
    ![0, 1].includes(c.is_day)
  )
    throw Error('Incomplete forecast')
  const date = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  })
  return {
    updated: date.format(new Date(c.time * 1000)),
    timezone,
    south: area.latitude < 0,
    celsius: Math.round(c.temperature_2m),
    sky: skyCode(c.weather_code),
    sunrise: daily?.sunrise?.[0] as number | undefined,
    sunset: daily?.sunset?.[0] as number | undefined,
    at: c.time as number,
    daylight: !!c.is_day,
    precipitation: c.precipitation as number,
    depth: Number.isFinite(c.snow_depth) ? Number(c.snow_depth) : 0,
    cloud: Math.max(0, Math.min(1, c.cloud_cover / 100)),
    wind: Math.max(0, Math.round(c.wind_speed_10m)),
  }
}
export type Forecast = Awaited<ReturnType<typeof forecast>>

export function sunPhase(f: Forecast, hour: number) {
  const { sunrise, sunset, at } = f
  if (sunrise && sunset && sunset > sunrise) {
    if (at < sunrise - 1200 || at > sunset + 1800) return 6
    if (at < sunrise + 2400) return 1
    if (at >= sunset - 1200) return 5
    if (at >= sunset - 5400) return 4
  }
  return f.daylight ? (hour < 12 ? 2 : 3) : 6
}

// Only a coarse grid point survives the location callback, in this tab's memory.
export function localSky(changed: () => void) {
  let area = town,
    reading: Forecast | undefined,
    pending = false,
    locating = false,
    message = '',
    version = 0,
    retry = 0
  let controller: AbortController | undefined
  function cancel() {
    version++
    controller?.abort()
    pending = locating = false
    retry = 0
    reading = undefined
    message = ''
  }
  async function refresh() {
    if (locating || pending || Date.now() < retry || document.hidden) return
    const request = ++version
    pending = true
    controller = new AbortController()
    const active = controller
    const timeout = setTimeout(() => active.abort(), 10000)
    changed()
    try {
      const result = await forecast(area, controller.signal)
      if (version !== request) return
      reading = result
      retry = Date.now() + interval
      message = ''
    } catch {
      if (version !== request) return
      reading = undefined
      retry = Date.now() + 5 * 60000
      message = 'Live weather unavailable. Showing simulated conditions until the next check.'
    } finally {
      clearTimeout(timeout)
      if (version === request) {
        pending = false
        changed()
      }
    }
  }
  function locate() {
    cancel()
    area = town
    const request = version
    locating = true
    changed()
    function fail(denied: boolean) {
      if (request !== version) return
      locating = false
      retry = Date.now() + 30000
      message =
        (denied ? 'Location permission declined.' : 'Location unavailable.') +
        ' Showing simulated weather for Russellville.'
      changed()
    }
    if (!navigator.geolocation) {
      fail(false)
      return
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (request !== version) return
        area = {
          latitude: Math.round(coords.latitude * 10) / 10,
          longitude: Math.round(coords.longitude * 10) / 10,
        }
        locating = false
        void refresh()
      },
      (e) => fail(e.code === 1),
      { maximumAge: 300000, timeout: 10000, enableHighAccuracy: false },
    )
  }
  return {
    get reading() {
      return reading
    },
    get personal() {
      return area !== town
    },
    get locating() {
      return locating
    },
    get status() {
      return locating
        ? 'Waiting for location permission…'
        : pending
          ? 'Checking local weather…'
          : message
    },
    locate,
    reset() {
      cancel()
      area = town
    },
    refresh,
  }
}
