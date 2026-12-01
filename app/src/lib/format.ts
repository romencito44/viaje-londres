// Formatos en español.
const d = (iso: string) => new Date(`${iso}T12:00:00Z`)
const weekdayLong = new Intl.DateTimeFormat('es-ES', { weekday: 'long', timeZone: 'UTC' })
const weekdayShort = new Intl.DateTimeFormat('es-ES', { weekday: 'short', timeZone: 'UTC' })
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const dayLong = (iso: string) => `${cap(weekdayLong.format(d(iso)))} ${+iso.slice(8, 10)} de diciembre`
export const dayShort = (iso: string) => `${cap(weekdayShort.format(d(iso)).replace('.', ''))} ${+iso.slice(8, 10)}`
export const shortDate = (isoDateTime: string) =>
  new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', timeZone: 'Europe/London' }).format(new Date(isoDateTime)).replace('.', '')
export const eur = (n: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 }).format(n)
export const gbp = (n: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'GBP', currencyDisplay: 'narrowSymbol', minimumFractionDigits: 2 }).format(n)
export const deg = (n: number) => `${Math.round(n)}°`
