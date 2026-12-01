import { describe, it, expect, vi } from 'vitest'
import { getWeather, getRate } from './live'
import { SEED_RATE, SEED_WEATHER } from './live.seed'

const ok = (body: unknown) => vi.fn(async () => new Response(JSON.stringify(body), { status: 200 }))
const fail = vi.fn(async () => { throw new TypeError('offline') })

const meteo = {
  daily: {
    time: ['2026-12-05', '2026-12-06'],
    temperature_2m_max: [9.1, 9.8],
    temperature_2m_min: [6, 8.4],
    precipitation_probability_max: [8, 15],
    weather_code: [3, 51],
  },
}

describe('live data', () => {
  it('uses the network and caches it', async () => {
    const w = await getWeather(ok(meteo) as unknown as typeof fetch)
    expect(w.source).toBe('red')
    expect(w.value[1]).toEqual({ date: '2026-12-06', max: 9.8, min: 8.4, rainProb: 15, code: 51 })
    const again = await getWeather(fail as unknown as typeof fetch)
    expect(again.source).toBe('caché')
    expect(again.value[1].max).toBe(9.8)
    expect(again.fetchedAt).toBe(w.fetchedAt)
  })

  it('falls back to build values without cache', async () => {
    const w = await getWeather(fail as unknown as typeof fetch)
    expect(w.source).toBe('build')
    expect(w.value).toEqual(SEED_WEATHER.value)
    const r = await getRate(fail as unknown as typeof fetch)
    expect(r).toMatchObject({ source: 'build', value: SEED_RATE.value })
  })

  it('reads the GBP→EUR rate', async () => {
    const r = await getRate(ok({ base: 'GBP', rates: { EUR: 1.197 } }) as unknown as typeof fetch)
    expect(r).toMatchObject({ source: 'red', value: 1.197 })
  })

  it('treats a bad payload or http error as a failure', async () => {
    const r = await getRate(ok({ nope: 1 }) as unknown as typeof fetch)
    expect(r.source).toBe('build')
    const e = vi.fn(async () => new Response('x', { status: 500 }))
    expect((await getWeather(e as unknown as typeof fetch)).source).toBe('build')
  })

  it('gives up after a 5 s timeout', async () => {
    vi.useFakeTimers()
    const hang = vi.fn((_u: string, init?: RequestInit) => new Promise<Response>((_, rej) => {
      init?.signal?.addEventListener('abort', () => rej(new DOMException('aborted', 'AbortError')))
    }))
    const p = getRate(hang as unknown as typeof fetch)
    await vi.advanceTimersByTimeAsync(5001)
    expect((await p).source).toBe('build')
    vi.useRealTimers()
  })
})
