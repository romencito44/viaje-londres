import { siteById, type Day, type SlotWhen } from '../lib/trip'
import { SiteRow, MapLink } from './SiteRow'

const WHEN: Record<SlotWhen, string> = { llegada: 'Llegada', mañana: 'Mañana', comida: 'Comida', tarde: 'Tarde', noche: 'Noche', salida: 'Salida' }

/** Franja del día que toca según la hora de Londres. */
export function currentSlot(hour: number): SlotWhen {
  if (hour < 13) return 'mañana'
  if (hour < 15) return 'comida'
  if (hour < 19) return 'tarde'
  return 'noche'
}

export function DayPlan({ day, now }: { day: Day; now?: SlotWhen }) {
  return (
    <ol className="plan">
      {day.slots.map((slot, i) => (
        <li key={i} className={`slot${now === slot.when ? ' is-now' : ''}`}>
          <div className="slot-when">{WHEN[slot.when]}{now === slot.when && <span className="pill ok">Ahora</span>}</div>
          <p className="slot-text">{slot.text}</p>
          {slot.siteIds && (
            <ul className="sites">
              {slot.siteIds.map(id => <SiteRow key={id} site={siteById(id)!} />)}
            </ul>
          )}
          {slot.place && !slot.siteIds && (
            <div className="place"><span>{slot.place.name}</span><MapLink {...slot.place} /></div>
          )}
        </li>
      ))}
    </ol>
  )
}

export function DayNotes({ day }: { day: Day }) {
  return (
    <>
      {day.warning && <p className="notice warn">{day.warning}</p>}
      {day.tip && <p className="notice">{day.tip}</p>}
    </>
  )
}
