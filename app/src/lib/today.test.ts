import { describe, it, expect } from 'vitest'
import { todayState, londonDate } from './today'

describe('todayState', () => {
  it('counts days left before the trip', () => {
    expect(todayState(new Date('2026-12-01T12:00:00Z'))).toEqual({ phase: 'antes', daysLeft: 4 })
    expect(todayState(new Date('2026-12-04T23:30:00Z'))).toEqual({ phase: 'antes', daysLeft: 1 })
  })
  it('returns the current trip day in London time', () => {
    expect(todayState(new Date('2026-12-05T00:30:00Z'))).toEqual({ phase: 'durante', dayIndex: 0 })
    expect(todayState(new Date('2026-12-11T23:59:00Z'))).toEqual({ phase: 'durante', dayIndex: 6 })
    expect(todayState(new Date('2026-12-12T20:00:00Z'))).toEqual({ phase: 'durante', dayIndex: 7 })
  })
  it('is after the trip from the 13th', () => {
    expect(todayState(new Date('2026-12-13T09:00:00Z'))).toEqual({ phase: 'despues' })
  })
  it('formats the london date', () => {
    expect(londonDate(new Date('2026-12-05T00:30:00Z'))).toBe('2026-12-05')
  })
})
