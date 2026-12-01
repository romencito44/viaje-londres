import { useState } from 'react'
import { DAYS } from '../lib/trip'
import { todayState } from '../lib/today'
import { dayShort } from '../lib/format'
import { useWeather } from '../lib/useLive'
import { DayNotes, DayPlan } from '../components/DayPlan'
import { WeatherLine, Freshness } from '../components/Weather'
import { useNow } from '../lib/useNow'

export default function Itinerario({ now: fixed }: { now?: Date }) {
  const live = useNow()
  const now = fixed ?? live
  const st = todayState(now)
  const todayIdx = st.phase === 'durante' ? st.dayIndex : st.phase === 'antes' ? 0 : -1
  const [open, setOpen] = useState<number>(todayIdx)
  const w = useWeather()
  return (
    <section data-testid="screen-itinerario">
      <header className="screen-head">
        <h1 className="screen-title">Itinerario</h1>
        <p className="subline">8 días, del sábado 5 al sábado 12. <Freshness w={w} /></p>
      </header>
      <ol className="days">
        {DAYS.map((d, i) => {
          const isOpen = open === i
          return (
            <li key={d.date} className={`day panel${isOpen ? ' is-open' : ''}${i === todayIdx && st.phase === 'durante' ? ' is-today' : ''}`}>
              <button className="day-head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)}>
                <span className="day-date num">{dayShort(d.date)}</span>
                <span className="day-title">{d.title}</span>
                <span className="day-meta"><WeatherLine w={w} date={d.date} /></span>
                <svg className="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
              </button>
              {isOpen && (
                <div className="day-body">
                  <DayNotes day={d} />
                  <DayPlan day={d} />
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
