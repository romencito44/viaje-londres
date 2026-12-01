import { CHECKLIST, DAYS, SITES, TRIP } from '../lib/trip'
import { todayState } from '../lib/today'
import { dayLong, dayShort, eur } from '../lib/format'
import { useWeather } from '../lib/useLive'
import { useStorageVersion } from '../lib/useChecks'
import { getCheck, readJson } from '../lib/storage'
import { balance, normalizeExpenses, trackerTotalEur, type TrackerRow } from '../lib/expenses'
import { DayNotes, DayPlan, currentSlot } from '../components/DayPlan'
import { WeatherLine, Freshness } from '../components/Weather'
import { Check } from '../components/Check'
import { useNow } from '../lib/useNow'

const londonHour = (now: Date) => +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Europe/London' }).format(now)

export default function Hoy({ now: fixed }: { now?: Date }) {
  const live = useNow()
  const now = fixed ?? live
  const state = todayState(now)
  const w = useWeather()
  useStorageVersion()
  const visited = SITES.filter(s => getCheck(s.id)).length

  if (state.phase === 'antes') {
    const pending = CHECKLIST.flatMap(g => g.items).filter(i => i.key)
    const first = DAYS[0]
    return (
      <section data-testid="screen-hoy">
        <header className="screen-head">
          <h1 className="greet">Faltan {state.daysLeft} {state.daysLeft === 1 ? 'día' : 'días'}</h1>
          <p className="subline">Salís el {dayLong(TRIP.start).toLowerCase()} a las {TRIP.flights.out.dep} desde {TRIP.flights.out.from}.</p>
        </header>
        <div className="panel">
          <h2 className="panel-title">Antes de salir</h2>
          <ul className="checks">{pending.map(i => <li key={i.id}><Check id={i.id} label={i.text} /></li>)}</ul>
          <a className="link more" href="#/mas">Checklist completo y equipaje</a>
        </div>
        <div className="panel">
          <h2 className="panel-title">El tiempo en Londres <Freshness w={w} /></h2>
          <ul className="forecast">
            {DAYS.map(d => (
              <li key={d.date}><span>{dayShort(d.date)}</span><WeatherLine w={w} date={d.date} /></li>
            ))}
          </ul>
        </div>
        <div className="panel">
          <h2 className="panel-title">El primer día <span className="meta">{dayShort(first.date)}</span></h2>
          <DayPlan day={first} />
        </div>
      </section>
    )
  }

  if (state.phase === 'despues') {
    const spent = balance(normalizeExpenses(readJson('-expenses', []))).totalEur + trackerTotalEur(readJson<TrackerRow[]>('-tracker', []))
    return (
      <section data-testid="screen-hoy">
        <header className="screen-head">
          <h1 className="greet">De vuelta de Londres</h1>
          <p className="subline">Visitasteis {visited} de {SITES.length} sitios de vuestra lista y apuntasteis {eur(spent)} de gastos.</p>
        </header>
        <a className="btn" href="#/gastos">Ver las cuentas</a>
      </section>
    )
  }

  const day = DAYS[state.dayIndex]
  const next = DAYS[state.dayIndex + 1]
  return (
    <section data-testid="screen-hoy">
      <header className="screen-head">
        <h1 className="greet">{day.title}</h1>
        <p className="subline">{dayLong(day.date)} · día {state.dayIndex + 1} de {DAYS.length}</p>
        <p className="subline"><WeatherLine w={w} date={day.date} /> <Freshness w={w} /></p>
      </header>
      <DayNotes day={day} />
      <div className="panel">
        <h2 className="panel-title">Plan de hoy <span className="meta">{visited} de {SITES.length} sitios vistos</span></h2>
        <DayPlan day={day} now={currentSlot(londonHour(now))} />
      </div>
      {next && (
        <div className="panel">
          <h2 className="panel-title">Mañana <span className="meta">{dayShort(next.date)}</span></h2>
          <p><strong className="strong">{next.title}</strong> · <WeatherLine w={w} date={next.date} /></p>
          <a className="link more" href="#/itinerario">Ver en el itinerario</a>
        </div>
      )}
    </section>
  )
}
