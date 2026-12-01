import { describe, it, expect } from 'vitest'
import { getCheck, setCheck, readJson, writeJson, exportData, importData } from './storage'

const K = 'viaje-londres-2026-12-05'

describe('storage', () => {
  it('reads legacy checks written by the old app', () => {
    localStorage.setItem(`${K}-c3`, '1')
    localStorage.setItem(`${K}-e2`, '0')
    expect(getCheck('c3')).toBe(true)
    expect(getCheck('e2')).toBe(false)
    expect(getCheck('c9')).toBe(false)
  })

  it('writes checks as 1/0 like the old app', () => {
    setCheck('s05', true)
    expect(localStorage.getItem(`${K}-s05`)).toBe('1')
    setCheck('s05', false)
    expect(localStorage.getItem(`${K}-s05`)).toBe('0')
  })

  it('returns the fallback for missing or corrupt json', () => {
    expect(readJson('-expenses', [])).toEqual([])
    localStorage.setItem(`${K}-expenses`, '{roto')
    expect(readJson('-expenses', [])).toEqual([])
    writeJson('-names', ['A', 'B'])
    expect(readJson('-names', [])).toEqual(['A', 'B'])
  })

  it('exports only keys of this trip and imports them back', () => {
    localStorage.setItem(`${K}-c1`, '1')
    localStorage.setItem(`${K}-expenses`, '[{"desc":"cena","amount":30,"payer":"Persona 1"}]')
    localStorage.setItem('otra-cosa', 'x')
    const text = exportData()
    const parsed = JSON.parse(text)
    expect(parsed.trip).toBe(K)
    expect(parsed.version).toBe(1)
    expect(Object.keys(parsed.data).sort()).toEqual([`${K}-c1`, `${K}-expenses`])
    localStorage.clear()
    expect(importData(text)).toEqual({ ok: true, count: 2 })
    expect(localStorage.getItem(`${K}-c1`)).toBe('1')
  })

  it('rejects invalid or foreign imports without touching storage', () => {
    localStorage.setItem(`${K}-c1`, '1')
    const bad = importData('hola')
    expect(bad.ok).toBe(false)
    const foreign = importData(JSON.stringify({ trip: 'otro-viaje', version: 1, data: { 'otro-viaje-c1': '0' } }))
    expect(foreign.ok).toBe(false)
    const sneaky = importData(JSON.stringify({ trip: K, version: 1, data: { 'otra-clave': '0' } }))
    expect(sneaky.ok).toBe(false)
    expect(localStorage.getItem(`${K}-c1`)).toBe('1')
    expect(localStorage.length).toBe(1)
  })
})
