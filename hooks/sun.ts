// Where the sun is, from the time and a place on Earth. No network, no data files.

export type Place = { lat: number; lon: number; source: string }

export type Sun = {
  /** Degrees above the horizon (negative below). */
  alt: number
  /** How far through the daylight hours, 0 at sunrise to 1 at sunset; -1 at night. */
  dayFrac: number
  /** Sun up (upper limb above the horizon, with refraction). */
  isUp: boolean
}

const RAD = Math.PI / 180

/** Solar altitude and day fraction (accurate to a fraction of a degree, plenty for a sky). */
export function sunAt(ms: number, place: Place): Sun {
  const d = ms / 86400000 + 2440587.5 - 2451545.0 // days since J2000.0
  const g = (357.529 + 0.98560028 * d) * RAD // mean anomaly
  const q = 280.459 + 0.98564736 * d // mean longitude, degrees
  const lambda = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD // ecliptic longitude
  const eps = (23.439 - 0.00000036 * d) * RAD // obliquity
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda)) / RAD // degrees
  const dec = Math.asin(Math.sin(eps) * Math.sin(lambda)) // radians

  const gmstDeg = (18.697374558 + 24.06570982441908 * d) * 15
  let hourAngle = (gmstDeg + place.lon - ra) % 360
  if (hourAngle > 180) hourAngle -= 360
  if (hourAngle < -180) hourAngle += 360

  const phi = place.lat * RAD
  const alt =
    Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(hourAngle * RAD)) / RAD

  // Hour angle of sunrise/sunset (-0.833 degrees: refraction and the sun's radius).
  const cosH0 = (Math.sin(-0.833 * RAD) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec))
  let dayFrac = -1
  if (cosH0 <= -1) {
    dayFrac = (hourAngle + 180) / 360 // midnight sun: the whole day is daylight
  } else if (cosH0 < 1) {
    const h0 = Math.acos(cosH0) / RAD
    if (Math.abs(hourAngle) < h0) dayFrac = (hourAngle + h0) / (2 * h0)
  }

  return { alt, dayFrac, isUp: alt > -0.833 }
}

// A representative city for common time zones, used when no latitude/longitude is set.
const ZONES: Readonly<Record<string, readonly [number, number]>> = {
  'America/New_York': [40.71, -74.01], 'America/Detroit': [42.33, -83.05], 'America/Toronto': [43.65, -79.38],
  'America/Indiana/Indianapolis': [39.77, -86.16], 'America/Kentucky/Louisville': [38.25, -85.76],
  'America/Chicago': [41.88, -87.63], 'America/Winnipeg': [49.9, -97.14], 'America/Mexico_City': [19.43, -99.13],
  'America/Denver': [39.74, -104.99], 'America/Boise': [43.62, -116.2], 'America/Edmonton': [53.55, -113.49],
  'America/Phoenix': [33.45, -112.07], 'America/Los_Angeles': [34.05, -118.24], 'America/Vancouver': [49.28, -123.12],
  'America/Anchorage': [61.22, -149.9], 'Pacific/Honolulu': [21.31, -157.86], 'America/Halifax': [44.65, -63.57],
  'America/St_Johns': [47.56, -52.71], 'America/Sao_Paulo': [-23.55, -46.63], 'America/Argentina/Buenos_Aires': [-34.6, -58.38],
  'America/Bogota': [4.71, -74.07], 'America/Lima': [-12.05, -77.04], 'America/Santiago': [-33.45, -70.67],
  'Europe/London': [51.51, -0.13], 'Europe/Dublin': [53.35, -6.26], 'Europe/Lisbon': [38.72, -9.14],
  'Europe/Paris': [48.86, 2.35], 'Europe/Madrid': [40.42, -3.7], 'Europe/Berlin': [52.52, 13.4],
  'Europe/Amsterdam': [52.37, 4.9], 'Europe/Brussels': [50.85, 4.35], 'Europe/Rome': [41.9, 12.5],
  'Europe/Zurich': [47.38, 8.54], 'Europe/Vienna': [48.21, 16.37], 'Europe/Stockholm': [59.33, 18.07],
  'Europe/Oslo': [59.91, 10.75], 'Europe/Copenhagen': [55.68, 12.57], 'Europe/Helsinki': [60.17, 24.94],
  'Europe/Warsaw': [52.23, 21.01], 'Europe/Prague': [50.08, 14.44], 'Europe/Athens': [37.98, 23.73],
  'Europe/Istanbul': [41.01, 28.98], 'Europe/Kyiv': [50.45, 30.52], 'Europe/Moscow': [55.76, 37.62],
  'Africa/Cairo': [30.04, 31.24], 'Africa/Johannesburg': [-26.2, 28.05], 'Africa/Lagos': [6.52, 3.38],
  'Africa/Nairobi': [-1.29, 36.82], 'Asia/Dubai': [25.2, 55.27], 'Asia/Kolkata': [22.57, 88.36],
  'Asia/Karachi': [24.86, 67.0], 'Asia/Bangkok': [13.76, 100.5], 'Asia/Singapore': [1.35, 103.82],
  'Asia/Shanghai': [31.23, 121.47], 'Asia/Hong_Kong': [22.32, 114.17], 'Asia/Tokyo': [35.68, 139.69],
  'Asia/Seoul': [37.57, 126.98], 'Asia/Manila': [14.6, 120.98], 'Asia/Jakarta': [-6.21, 106.85],
  'Australia/Sydney': [-33.87, 151.21], 'Australia/Melbourne': [-37.81, 144.96], 'Australia/Brisbane': [-27.47, 153.03],
  'Australia/Perth': [-31.95, 115.86], 'Australia/Adelaide': [-34.93, 138.6], 'Pacific/Auckland': [-36.85, 174.76],
}

function parseCoord(value: unknown, limit: number): number | undefined {
  if (typeof value === 'number') return Math.abs(value) <= limit ? value : undefined
  if (typeof value !== 'string' || value.trim() === '') return undefined
  const n = Number(value.trim())
  return Number.isFinite(n) && Math.abs(n) <= limit ? n : undefined
}

/**
 * The place to light the sky for: the latitude/longitude settings when both are valid,
 * else a city for the computer's time zone, else a guess from the UTC offset.
 */
export function resolvePlace(latitude: unknown, longitude: unknown): Place {
  const lat = parseCoord(latitude, 90)
  const lon = parseCoord(longitude, 180)
  if (lat !== undefined && lon !== undefined) {
    return { lat, lon, source: `settings (${lat.toFixed(2)}, ${lon.toFixed(2)})` }
  }

  let zone = ''
  try {
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? ''
  } catch {
    zone = ''
  }
  const known = ZONES[zone]
  if (known !== undefined) {
    return { lat: known[0], lon: known[1], source: `time zone ${zone}` }
  }

  // Unknown zone: 15 degrees of longitude per hour of offset, a mid-latitude guess.
  const offsetMinutes = new Date().getTimezoneOffset()
  const guessLon = Math.max(-180, Math.min(180, -offsetMinutes / 4))
  return {
    lat: 40,
    lon: guessLon,
    source: `UTC offset guess (zone "${zone || 'unknown'}" not in the table; set latitude/longitude for accuracy)`,
  }
}
