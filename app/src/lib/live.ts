// Previsión (Open-Meteo) y cambio GBP→EUR (Frankfurter), con caché local y valores de respaldo.
import { readJson, writeJson } from './storage'
import { SEED_RATE, SEED_WEATHER } from './live.seed'

export type DayWeather = { date: string; max: number; min: number; rainProb: number; code: number }
export type Cached<T> = { value: T; fetchedAt: string; source: 'red' | 'caché' | 'build' }

const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast?latitude=51.515&longitude=-0.172&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=Europe%2FLondon&start_date=2026-12-05&end_date=2026-12-12'
const RATE_URL = 'https://api.frankfurter.dev/v1/latest?from=GBP&to=EUR'
const TIMEOUT_MS = 5000

async function fetchJson(url: string, fetchFn: typeof fetch): Promise<unknown> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const res = await fetchFn(url, { signal: ctrl.signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

async function cachedFetch<T>(url: string, suffix: string, parse: (j: unknown) => T, seed: Cached<T>, fetchFn: typeof fetch): Promise<Cached<T>> {
  try {
    const value = parse(await fetchJson(url, fetchFn))
    const fresh: Cached<T> = { value, fetchedAt: new Date().toISOString(), source: 'red' }
    writeJson(suffix, fresh)
    return fresh
  } catch {
    const cached = readJson<Cached<T> | null>(suffix, null)
    if (cached && cached.value != null) return { ...cached, source: 'caché' }
    return seed
  }
}

function parseWeather(j: unknown): DayWeather[] {
  const d = (j as { daily?: Record<string, unknown[]> }).daily
  if (!d || !Array.isArray(d.time)) throw new Error('bad weather')
  return d.time.map((date, i) => ({
    date: String(date),
    max: Number(d.temperature_2m_max[i]),
    min: Number(d.temperature_2m_min[i]),
    rainProb: Number(d.precipitation_probability_max[i]),
    code: Number(d.weather_code[i]),
  }))
}

function parseRate(j: unknown): number {
  const v = (j as { rates?: { EUR?: unknown } }).rates?.EUR
  if (typeof v !== 'number' || !(v > 0)) throw new Error('bad rate')
  return v
}

export function getWeather(fetchFn: typeof fetch = fetch): Promise<Cached<DayWeather[]>> {
  return cachedFetch(WEATHER_URL, '-live-weather', parseWeather, SEED_WEATHER, fetchFn)
}

export function getRate(fetchFn: typeof fetch = fetch): Promise<Cached<number>> {
  return cachedFetch(RATE_URL, '-live-rate', parseRate, SEED_RATE, fetchFn)
}

// Código WMO → texto corto en español
export function weatherLabel(code: number): string {
  if (code === 0) return 'Despejado'
  if (code <= 2) return 'Poco nuboso'
  if (code === 3) return 'Nublado'
  if (code <= 48) return 'Niebla'
  if (code <= 57) return 'Llovizna'
  if (code <= 67) return 'Lluvia'
  if (code <= 77) return 'Nieve'
  if (code <= 82) return 'Chubascos'
  if (code <= 86) return 'Chubascos de nieve'
  return 'Tormenta'
}
