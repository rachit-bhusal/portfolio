import {
  Body,
  Equator,
  Horizon,
  Illumination,
  MoonPhase,
  Observer,
  RotateVector,
  Rotation_EQJ_HOR,
  RotationAxis,
  SearchHourAngle,
  SearchRiseSet,
} from 'astronomy-engine'
import type { Area } from './weather.ts'

const hour = 3600000
// Preview the selected part of this solar day. At polar latitudes an event
// may not exist, in which case show the actual sky at the fallback hour.
export function previewTime(area: Area, localDate: number, preset: number) {
  const observer = new Observer(area.latitude, area.longitude, 0)
  const start = new Date(localDate - (area.longitude * hour) / 15)
  const noon = SearchHourAngle(Body.Sun, observer, 0, start).time.date.getTime()
  if (preset === 6) return noon + 10 * hour
  const rise = SearchRiseSet(Body.Sun, observer, 1, start, 1)?.date.getTime() ?? noon - 6 * hour
  const set = SearchRiseSet(Body.Sun, observer, -1, start, 1)?.date.getTime() ?? noon + 6 * hour
  return [
    noon,
    Math.min(noon, rise + hour / 3),
    (rise + noon) / 2,
    Math.min(noon + hour, (noon + set) / 2),
    Math.max(noon, set - hour),
    Math.max(noon, set - hour / 4),
  ][preset]
}

export function skyAt({ latitude, longitude }: Area, instant: number) {
  const observer = new Observer(latitude, longitude, 0)
  const date = new Date(instant)
  function locate(body: Body) {
    const { ra, dec } = Equator(body, date, observer, true, true)
    return Horizon(date, observer, ra, dec, 'normal')
  }
  const sun = locate(Body.Sun)
  const moon = locate(Body.Moon)
  // Astronomy Engine horizontal axes are north, west, up.
  const pole = RotateVector(Rotation_EQJ_HOR(date, observer), RotationAxis(Body.Moon, date).north)
  return {
    latitude,
    longitude,
    instant,
    sunAlt: sun.altitude,
    sunAz: sun.azimuth,
    moonAlt: moon.altitude,
    moonAz: moon.azimuth,
    poleX: -pole.y,
    poleY: pole.z,
    poleZ: -pole.x,
    phase: MoonPhase(date),
    illuminated: Illumination(Body.Moon, date).phase_fraction,
  }
}

export type SkySample = ReturnType<typeof skyAt>

export function timeBand({ sunAlt, sunAz }: SkySample) {
  if (sunAlt < -5) return 6
  if (sunAz < 180) return sunAlt < 6 ? 1 : 2
  return sunAlt < 4 ? 5 : sunAlt < 14 ? 4 : 3
}

export function describeSky({ sunAlt, sunAz, moonAlt, moonAz, phase, illuminated }: SkySample) {
  const bearing = (alt: number, az: number) =>
    alt < 0
      ? 'below horizon'
      : ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(az / 45) % 8] +
        ' ' +
        Math.round(alt) +
        '° up'
  const quarter = Math.round(phase / 90)
  const index = Math.abs(phase - 90 * quarter) < 6 ? (2 * quarter) % 8 : 2 * Math.floor(phase / 90) + 1
  const name = [
    'New moon',
    'Waxing crescent',
    'First quarter',
    'Waxing gibbous',
    'Full moon',
    'Waning gibbous',
    'Last quarter',
    'Waning crescent',
  ][index]
  return (
    'Sun ' +
    bearing(sunAlt, sunAz) +
    ' · ' +
    name +
    ' (' +
    Math.round(illuminated * 100) +
    '%) ' +
    bearing(moonAlt, moonAz)
  )
}
