// heroin.digital — Plane 08: SKY // Real-Time Weather & Visibility Service (Open-Meteo, Zero API Key)
// Fetches live temperature, WMO weather code, cloud cover, visibility (meters), precipitation,
// snowfall, wind speed/direction, and local solar time for any (lat, lng).

const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes per ~0.25° grid cell

const weatherCache = new Map();

export function decodeWmoWeather(code, isDay = 1) {
  const c = Number(code) || 0;
  if (c === 0) return { key: 'clear', label: isDay ? 'CLEAR SKY' : 'CLEAR NIGHT', icon: isDay ? '☀' : '☾', precipType: 'none', storm: 0, fogBoost: 0 };
  if (c === 1) return { key: 'mainly-clear', label: 'MAINLY CLEAR', icon: isDay ? '🌤' : '☾', precipType: 'none', storm: 0, fogBoost: 0.05 };
  if (c === 2) return { key: 'partly-cloudy', label: 'PARTLY CLOUDY', icon: '⛅', precipType: 'none', storm: 0, fogBoost: 0.12 };
  if (c === 3) return { key: 'overcast', label: 'OVERCAST', icon: '☁', precipType: 'none', storm: 0, fogBoost: 0.28 };
  if (c === 45 || c === 48) return { key: 'fog', label: 'FOG / MIST', icon: '🌫', precipType: 'none', storm: 0, fogBoost: 0.78 };
  if (c >= 51 && c <= 57) return { key: 'drizzle', label: 'DRIZZLE', icon: '🌦', precipType: 'rain', storm: 0, fogBoost: 0.42 };
  if (c >= 61 && c <= 67) return { key: 'rain', label: c >= 65 ? 'HEAVY RAIN' : 'RAIN', icon: '🌧', precipType: 'rain', storm: 0.15, fogBoost: 0.55 };
  if (c >= 71 && c <= 77) return { key: 'snow', label: 'SNOW', icon: '❄', precipType: 'snow', storm: 0, fogBoost: 0.62 };
  if (c >= 80 && c <= 82) return { key: 'showers', label: 'SHOWERS', icon: '🌧', precipType: 'rain', storm: 0.2, fogBoost: 0.48 };
  if (c === 85 || c === 86) return { key: 'snow-showers', label: 'SNOW SHOWERS', icon: '❄', precipType: 'snow', storm: 0.1, fogBoost: 0.65 };
  if (c >= 95) return { key: 'storm', label: 'THUNDERSTORM', icon: '⛈', precipType: 'rain', storm: 1.0, fogBoost: 0.68 };
  return { key: 'clear', label: 'CLEAR', icon: '☀', precipType: 'none', storm: 0, fogBoost: 0 };
}

function parseLocalHours(isoStr) {
  if (!isoStr || typeof isoStr !== 'string') return null;
  const m = isoStr.match(/T(\d{2}):(\d{2})/);
  if (!m) return null;
  return parseInt(m[1], 10) + parseInt(m[2], 10) / 60;
}

export function deriveAtmosphereFromWeather(raw) {
  const wmo = decodeWmoWeather(raw.weatherCode, raw.isDay);
  const visM = Number.isFinite(raw.visibilityM) ? Math.max(150, Math.min(30000, raw.visibilityM)) : 16000;
  const cloud01 = Math.max(0, Math.min(1, (Number(raw.cloudCover) || 0) / 100));
  const precipMm = Math.max(0, Number(raw.precipitationMm) || 0);
  const precip01 = wmo.precipType === 'none'
    ? Math.min(1, precipMm / 6.0)
    : Math.max(0.28, Math.min(1, 0.25 + precipMm / 5.0));

  // Map real-world visibility (150m..24,000m) into normalized haze/extinction (0.12..0.96)
  const visNormalized = Math.max(0, Math.min(1, (visM - 400) / 21000));
  const visHaze = Math.pow(1.0 - visNormalized, 1.35);
  const haze = Math.max(0.12, Math.min(0.96, 0.12 + visHaze * 0.58 + cloud01 * 0.16 + wmo.fogBoost * 0.28));

  // Exposure dims slightly under heavy cloud/storm and lifts slightly in crisp sun
  const exposure = Math.max(0.82, Math.min(1.26, 1.20 - cloud01 * 0.18 - wmo.storm * 0.16 - precip01 * 0.08));

  return {
    ...raw,
    key: wmo.key,
    label: wmo.label,
    icon: wmo.icon,
    precipType: wmo.precipType,
    cloudCover01: cloud01,
    precip01,
    storm01: wmo.storm,
    visibilityM: visM,
    visibilityKm: +(visM / 1000).toFixed(1),
    haze,
    exposure
  };
}

export async function fetchLiveWeather(lat, lng, signal) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const cellKey = `${Math.round(lat * 4) / 4},${Math.round(lng * 4) / 4}`;
  const cached = weatherCache.get(cellKey);
  const now = Date.now();
  if (cached && now - cached.ts < CACHE_TTL_MS) {
    return cached.data;
  }

  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lng.toFixed(4),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'is_day',
      'precipitation',
      'rain',
      'showers',
      'snowfall',
      'weather_code',
      'cloud_cover',
      'visibility',
      'wind_speed_10m',
      'wind_direction_10m'
    ].join(','),
    temperature_unit: 'fahrenheit',
    timezone: 'auto'
  });

  const resp = await fetch(`${OPEN_METEO_URL}?${params.toString()}`, { signal });
  if (!resp.ok) throw new Error(`Weather HTTP ${resp.status}`);
  const json = await resp.json();
  const cur = json && json.current ? json.current : null;
  if (!cur) throw new Error('Weather payload missing current block');

  const parsed = deriveAtmosphereFromWeather({
    lat,
    lng,
    tempF: Math.round(Number(cur.temperature_2m) || 68),
    humidity: Math.round(Number(cur.relative_humidity_2m) || 50),
    isDay: cur.is_day === 0 ? 0 : 1,
    weatherCode: Number(cur.weather_code) || 0,
    cloudCover: Number(cur.cloud_cover) || 0,
    visibilityM: Number.isFinite(Number(cur.visibility)) ? Number(cur.visibility) : 16000,
    precipitationMm: Number(cur.precipitation) || 0,
    windSpeedKph: Math.round(Number(cur.wind_speed_10m) || 0),
    windDirDeg: Math.round(Number(cur.wind_direction_10m) || 0),
    localHours: parseLocalHours(cur.time),
    source: 'LIVE'
  });

  weatherCache.set(cellKey, { ts: now, data: parsed });
  if (weatherCache.size > 32) {
    const oldestKey = weatherCache.keys().next().value;
    weatherCache.delete(oldestKey);
  }
  return parsed;
}
