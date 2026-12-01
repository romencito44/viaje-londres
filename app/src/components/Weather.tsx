import { weatherLabel, type Cached, type DayWeather } from '../lib/live'
import { deg, shortDate } from '../lib/format'

export function dayWeather(w: Cached<DayWeather[]>, date: string) {
  return w.value.find(d => d.date === date)
}

export function WeatherLine({ w, date }: { w: Cached<DayWeather[]>; date: string }) {
  const d = dayWeather(w, date)
  if (!d) return <span className="muted">—</span>
  return (
    <span className="num">
      {deg(d.max)} / {deg(d.min)} · {weatherLabel(d.code)}{d.rainProb >= 30 ? ` · lluvia ${d.rainProb} %` : ''}
    </span>
  )
}

export function Freshness({ w }: { w: Cached<unknown> }) {
  if (w.source === 'red') return null
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false
  return <span className="fresh">{offline ? 'sin conexión · ' : ''}previsión del {shortDate(w.fetchedAt)}</span>
}
