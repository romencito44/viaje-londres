// En qué punto del viaje estamos, calculado con la fecha de Londres.
import { TRIP, DAYS } from './trip'

export type TodayState = { phase: 'antes'; daysLeft: number } | { phase: 'durante'; dayIndex: number } | { phase: 'despues' }

const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' })

export function londonDate(now: Date): string {
  return fmt.format(now)
}

const dayNum = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86400000

export function todayState(now: Date): TodayState {
  const today = londonDate(now)
  if (today < TRIP.start) return { phase: 'antes', daysLeft: dayNum(TRIP.start) - dayNum(today) }
  if (today > TRIP.end) return { phase: 'despues' }
  return { phase: 'durante', dayIndex: DAYS.findIndex(d => d.date === today) }
}
