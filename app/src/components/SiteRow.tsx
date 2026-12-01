import { mapsUrl, type Site } from '../lib/trip'
import { Check } from './Check'

export function MapLink({ name, lat, lng }: { name: string; lat: number; lng: number }) {
  return (
    <a className="maplink" href={mapsUrl(lat, lng)} target="_blank" rel="noreferrer" aria-label={`Abrir ${name} en Maps`}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></svg>
    </a>
  )
}

export function SiteRow({ site }: { site: Site }) {
  return (
    <li className="site-row">
      <Check id={site.id} label={site.name}>
        <span className="site-name">{site.name}</span>
        {site.note && <span className="site-note">{site.note}</span>}
      </Check>
      <MapLink name={site.name} lat={site.lat} lng={site.lng} />
    </li>
  )
}
