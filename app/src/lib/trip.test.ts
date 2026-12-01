import { describe, it, expect } from 'vitest'
import { SITES, DAYS, CHECKLIST, EQUIPAJE, BARRIOS, TRIP, mapsUrl } from './trip'

const NAMES = [
  'London Eye', 'Big Ben', 'Tower Bridge', 'Camden Town', 'Covent Garden', 'Regent Street',
  'Oxford Street', 'Chinatown', "St Paul's Cathedral", "St James's Park", 'Leadenhall Market',
  'Cecil Court', 'Outernet', 'Winter Wonderland', "Lego Store y M&M's World", 'Notting Hill',
  'Café del V&A', 'Harrods', 'Museo de Historia Natural', 'Sky Garden', 'Canary Wharf',
  'Tienda de Shrek', 'Borough Market', 'Mercato Mayfair', 'Forbidden Planet',
  'Harrods: escalera egipcia', 'House of MinaLima', 'Kyoto Garden', 'St Dunstan in the East',
  'Italian Bear Chocolate',
]

describe('trip data', () => {
  it('has the 30 sites with fixed ids s01..s30 in the user order', () => {
    expect(SITES).toHaveLength(30)
    expect(SITES.map(s => s.id)).toEqual(Array.from({ length: 30 }, (_, i) => `s${String(i + 1).padStart(2, '0')}`))
    expect(SITES.map(s => s.name)).toEqual(NAMES)
  })

  it('every site id used in the days exists', () => {
    const ids = new Set(SITES.map(s => s.id))
    for (const d of DAYS) for (const sl of d.slots) for (const id of sl.siteIds ?? []) expect(ids.has(id)).toBe(true)
  })

  it('every non optional site appears in some day', () => {
    const used = new Set(DAYS.flatMap(d => d.slots.flatMap(s => s.siteIds ?? [])))
    for (const s of SITES) if (!s.optional) expect(used.has(s.id), s.name).toBe(true)
    expect(SITES.find(s => s.id === 's28')!.optional).toBe(true)
  })

  it('covers 5 to 12 December with Oxford on the 9th', () => {
    expect(DAYS.map(d => d.date)).toEqual(['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12'])
    expect(DAYS[4].title).toMatch(/Oxford/)
    expect(TRIP.key).toBe('viaje-londres-2026-12-05')
    expect(TRIP.budgetEur).toBe(500)
  })

  it('keeps legacy checklist and packing ids', () => {
    expect(CHECKLIST.flatMap(g => g.items).map(i => i.id)).toEqual(Array.from({ length: 15 }, (_, i) => `c${i + 1}`))
    expect(EQUIPAJE.flatMap(g => g.items).map(i => i.id)).toEqual(Array.from({ length: 21 }, (_, i) => `e${i + 1}`))
    expect(CHECKLIST.flatMap(g => g.items).find(i => i.id === 'c11')!.text).toBe('Reservar Sky Garden o Horizon 22')
    expect(CHECKLIST.flatMap(g => g.items).find(i => i.id === 'c2')!.text).toBe('Tramitar la ETA (£20/persona, app UK ETA o gov.uk)')
  })

  it('marks Bayswater / Paddington as our neighbourhood', () => {
    const ours = BARRIOS.filter(b => b.nuestro)
    expect(ours).toHaveLength(1)
    expect(ours[0].name).toBe('Bayswater / Paddington')
  })

  it('builds google maps urls', () => {
    expect(mapsUrl(51.5, -0.12)).toBe('https://www.google.com/maps/search/?api=1&query=51.5,-0.12')
  })
})
