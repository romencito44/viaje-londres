// Valores obtenidos al construir la app (1 dic 2026). Se usan si no hay red ni caché.
import type { Cached, DayWeather } from './live'

export const SEED_WEATHER: Cached<DayWeather[]> = {
  source: 'build',
  fetchedAt: '2026-12-01T12:00:00Z',
  value: [
    { date: '2026-12-05', max: 9.1, min: 6.0, rainProb: 8, code: 3 },
    { date: '2026-12-06', max: 9.8, min: 8.4, rainProb: 15, code: 51 },
    { date: '2026-12-07', max: 8.4, min: 4.5, rainProb: 6, code: 3 },
    { date: '2026-12-08', max: 8.0, min: 2.4, rainProb: 33, code: 51 },
    { date: '2026-12-09', max: 8.2, min: 3.8, rainProb: 33, code: 55 },
    { date: '2026-12-10', max: 5.8, min: 1.8, rainProb: 20, code: 3 },
    { date: '2026-12-11', max: 8.1, min: 3.2, rainProb: 20, code: 3 },
    { date: '2026-12-12', max: 9.1, min: 5.2, rainProb: 12, code: 3 },
  ],
}

export const SEED_RATE: Cached<number> = { source: 'build', fetchedAt: '2026-12-01T12:00:00Z', value: 1.197 }
