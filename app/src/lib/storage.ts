// Guardado en localStorage con las mismas claves que la app anterior.
import { TRIP } from './trip'

const PREFIX = TRIP.key
const key = (suffix: string) => (suffix.startsWith('-') ? `${PREFIX}${suffix}` : `${PREFIX}-${suffix}`)

export const CHANGE_EVENT = 'londres-storage'
const notify = (k: string) => window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: k }))

export function getCheck(id: string): boolean {
  return localStorage.getItem(key(id)) === '1'
}

export function setCheck(id: string, value: boolean): void {
  localStorage.setItem(key(id), value ? '1' : '0')
  notify(key(id))
}

export function readJson<T>(suffix: string, fallback: T): T {
  const raw = localStorage.getItem(key(suffix))
  if (raw == null) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeJson(suffix: string, value: unknown): void {
  localStorage.setItem(key(suffix), JSON.stringify(value))
  notify(key(suffix))
}

export function exportData(): string {
  const data: Record<string, string> = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!
    if (k.startsWith(`${PREFIX}-`)) data[k] = localStorage.getItem(k)!
  }
  return JSON.stringify({ trip: PREFIX, version: 1, exportedAt: new Date().toISOString(), data })
}

export function importData(text: string, opts: { dryRun?: boolean } = {}): { ok: true; count: number } | { ok: false; error: string } {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return { ok: false, error: 'El texto no es una copia de datos válida.' }
  }
  const p = parsed as { trip?: unknown; data?: unknown }
  if (!p || p.trip !== PREFIX || typeof p.data !== 'object' || p.data === null) {
    return { ok: false, error: 'Esta copia no es de este viaje.' }
  }
  const entries = Object.entries(p.data as Record<string, unknown>)
  if (entries.some(([k, v]) => !k.startsWith(`${PREFIX}-`) || typeof v !== 'string')) {
    return { ok: false, error: 'La copia tiene datos que no reconozco.' }
  }
  if (opts.dryRun) return { ok: true, count: entries.length }
  for (const [k, v] of entries) localStorage.setItem(k, v as string)
  notify('*')
  return { ok: true, count: entries.length }
}
