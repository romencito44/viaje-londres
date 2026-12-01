// Datos del viaje a Londres (5–12 dic 2026). Todo el contenido de la app sale de aquí.

export type SiteId = `s${string}`
export type Site = { id: SiteId; name: string; note?: string; lat: number; lng: number; optional?: boolean; hours?: string }
export type SlotWhen = 'llegada' | 'mañana' | 'comida' | 'tarde' | 'noche' | 'salida'
export type Place = { name: string; lat: number; lng: number }
export type Slot = { when: SlotWhen; text: string; siteIds?: SiteId[]; place?: Place }
export type Day = { date: string; title: string; zone: string; slots: Slot[]; tip?: string; warning?: string }
export type CheckItem = { id: string; text: string; key?: boolean }
export type CheckGroup = { title: string; items: CheckItem[] }

export const TRIP = {
  key: 'viaje-londres-2026-12-05',
  start: '2026-12-05',
  end: '2026-12-12',
  travellers: 'Pareja',
  budgetEur: 500,
  hotel: {
    name: 'Westpoint Hotel',
    address: '168-172 Sussex Gardens, London W2 1TP',
    lat: 51.5156,
    lng: -0.1720,
    note: 'A 5 min a pie de Paddington (líneas Elizabeth, Bakerloo, Circle y District, y trenes a Oxford).',
  },
  flights: {
    out: { date: '2026-12-05', from: 'Tenerife Sur', to: 'Londres Stansted', dep: '11:15', arr: '15:40' },
    back: { date: '2026-12-12', from: 'Londres Stansted', to: 'Tenerife Sur', dep: '13:50', arr: '18:20' },
  },
} as const

export const SITES: Site[] = [
  { id: 's01', name: 'London Eye', note: 'Por fuera, desde Westminster Bridge', lat: 51.5033, lng: -0.1196 },
  { id: 's02', name: 'Big Ben', note: 'Por fuera', lat: 51.5007, lng: -0.1246 },
  { id: 's03', name: 'Tower Bridge', note: 'Mejor al atardecer (~15:50)', lat: 51.5055, lng: -0.0754 },
  { id: 's04', name: 'Camden Town', note: 'Camden Market y Regent’s Canal', lat: 51.5413, lng: -0.1463 },
  { id: 's05', name: 'Covent Garden', note: 'Luces de Navidad: ir de noche', lat: 51.5117, lng: -0.1240 },
  { id: 's06', name: 'Regent Street', note: 'Luces de Navidad: ir de noche', lat: 51.5114, lng: -0.1393 },
  { id: 's07', name: 'Oxford Street', lat: 51.5152, lng: -0.1418 },
  { id: 's08', name: 'Chinatown', note: 'Corn dog en Bunsik y bao de ternera en Bun House', lat: 51.5113, lng: -0.1316 },
  { id: 's09', name: "St Paul's Cathedral", lat: 51.5138, lng: -0.0984 },
  { id: 's10', name: "St James's Park", lat: 51.5025, lng: -0.1348 },
  { id: 's11', name: 'Leadenhall Market', note: 'Mercado victoriano, sale en Harry Potter', lat: 51.5128, lng: -0.0835 },
  { id: 's12', name: 'Cecil Court', note: 'El “callejón Diagon”', lat: 51.5105, lng: -0.1272 },
  { id: 's13', name: 'Outernet', note: 'Pantallas inmersivas gratis, Tottenham Court Road', lat: 51.5163, lng: -0.1305 },
  { id: 's14', name: 'Winter Wonderland', note: 'Hyde Park · 10:00–22:00 · reservar franja de entrada', lat: 51.5075, lng: -0.1586, hours: '10:00–22:00' },
  { id: 's15', name: "Lego Store y M&M's World", note: 'Leicester Square, una al lado de la otra', lat: 51.5105, lng: -0.1312 },
  { id: 's16', name: 'Notting Hill', note: 'Portobello Road temprano: el jueves solo abre 9:00–13:00', lat: 51.5152, lng: -0.2049, hours: 'Jue 9:00–13:00' },
  { id: 's17', name: 'Café del V&A', note: 'La primera cafetería de museo del mundo', lat: 51.4966, lng: -0.1722 },
  { id: 's18', name: 'Harrods', lat: 51.4994, lng: -0.1632 },
  { id: 's19', name: 'Museo de Historia Natural', note: 'Gratis · 10:00–17:50', lat: 51.4967, lng: -0.1764, hours: '10:00–17:50' },
  { id: 's20', name: 'Sky Garden', note: 'Gratis con reserva. Si no hay plazas: Horizon 22 (al lado, también gratis)', lat: 51.5112, lng: -0.0835 },
  { id: 's21', name: 'Canary Wharf', note: 'Rascacielos iluminados al anochecer', lat: 51.5054, lng: -0.0235 },
  { id: 's22', name: 'Tienda de Shrek', note: 'Tienda de Shrek’s Adventure, County Hall (junto al London Eye)', lat: 51.5021, lng: -0.1188 },
  { id: 's23', name: 'Borough Market', note: 'Domingo hasta las 16:00', lat: 51.5055, lng: -0.0910, hours: 'Dom 10:00–16:00' },
  { id: 's24', name: 'Mercato Mayfair', note: 'Mercado gastronómico en una iglesia · abre a las 12:00', lat: 51.5130, lng: -0.1543, hours: 'desde 12:00' },
  { id: 's25', name: 'Forbidden Planet', note: 'Tienda friki · 179 Shaftesbury Ave', lat: 51.5143, lng: -0.1270 },
  { id: 's26', name: 'Harrods: escalera egipcia', note: 'Dentro de Harrods', lat: 51.4994, lng: -0.1632 },
  { id: 's27', name: 'House of MinaLima', note: '157 Wardour St · 11:00–18:45 · gratis', lat: 51.5150, lng: -0.1349, hours: '11:00–18:45' },
  { id: 's28', name: 'Kyoto Garden', note: 'Jardín japonés de Holland Park (opcional) · cierra al anochecer', lat: 51.5030, lng: -0.2036, optional: true },
  { id: 's29', name: 'St Dunstan in the East', note: 'Iglesia en ruinas convertida en jardín', lat: 51.5097, lng: -0.0832 },
  { id: 's30', name: 'Italian Bear Chocolate', note: 'La tarta y el chocolate · 41 Broadwick St, Soho', lat: 51.5135, lng: -0.1360 },
]

const P = {
  hotel: { name: 'Westpoint Hotel', lat: TRIP.hotel.lat, lng: TRIP.hotel.lng },
  stansted: { name: 'Aeropuerto de Stansted', lat: 51.8860, lng: 0.2389 },
  southbankMarket: { name: 'Southbank Centre Winter Market', lat: 51.5065, lng: -0.1165 },
  hareBlackfriars: { name: 'Hare & Tortoise Blackfriars', lat: 51.5130, lng: -0.1040 },
  bunsik: { name: 'Bunsik · 31 Wardour St', lat: 51.5115, lng: -0.1323 },
  bunHouse: { name: 'Bun House · Lisle St', lat: 51.5113, lng: -0.1305 },
  christChurch: { name: 'Christ Church, Oxford', lat: 51.7500, lng: -1.2559 },
  radcliffe: { name: 'Radcliffe Camera, Oxford', lat: 51.7534, lng: -1.2540 },
  coveredMarket: { name: 'Covered Market, Oxford', lat: 51.7522, lng: -1.2576 },
  oxfordStation: { name: 'Estación de Oxford', lat: 51.7535, lng: -1.2700 },
} satisfies Record<string, Place>

export const DAYS: Day[] = [
  {
    date: '2026-12-05', title: 'Llegada', zone: 'Paddington y luces del centro',
    slots: [
      { when: 'llegada', text: 'Vuelo TFS 11:15 → Stansted 15:40. Stansted Express a Liverpool Street (~50 min) y Elizabeth line hasta Paddington (~12 min).', place: P.stansted },
      { when: 'tarde', text: 'Check-in en el Westpoint Hotel (~18:30, contando el control de pasaportes).', place: P.hotel },
      { when: 'noche', text: 'Paseo de luces navideñas por Oxford Street y Regent Street; cena por la zona.', siteIds: ['s07', 's06'] },
    ],
    tip: 'Pagad el metro con la tarjeta o el móvil en contactless: no hace falta comprar billete.',
  },
  {
    date: '2026-12-06', title: 'Westminster y South Bank', zone: 'Westminster',
    slots: [
      { when: 'mañana', text: "St James's Park, Big Ben por fuera y Westminster Bridge.", siteIds: ['s10', 's02'] },
      { when: 'mañana', text: 'London Eye por fuera y la tienda de Shrek en County Hall, al otro lado del puente.', siteIds: ['s01', 's22'] },
      { when: 'comida', text: 'Paseo por la orilla del río hasta Borough Market (el domingo cierra a las 16:00).', siteIds: ['s23'] },
      { when: 'noche', text: 'Mercadillo navideño del Southbank Centre: luces y vino caliente.', place: P.southbankMarket },
    ],
  },
  {
    date: '2026-12-07', title: 'La City', zone: 'City de Londres',
    slots: [
      { when: 'mañana', text: "St Paul's Cathedral (por fuera es gratis).", siteIds: ['s09'] },
      { when: 'comida', text: 'Hare & Tortoise Blackfriars (90 New Bridge St), a 5 min de St Paul’s.', place: P.hareBlackfriars },
      { when: 'tarde', text: 'Leadenhall Market, Sky Garden (franja reservada) y el jardín de St Dunstan in the East.', siteIds: ['s11', 's20', 's29'] },
      { when: 'tarde', text: 'Tower Bridge al atardecer (~15:50).', siteIds: ['s03'] },
      { when: 'noche', text: 'DLR o Jubilee line a Canary Wharf para ver los rascacielos iluminados.', siteIds: ['s21'] },
    ],
    warning: 'Sky Garden solo con reserva gratuita en skygarden.london. Si no hay plazas, Horizon 22 (horizon22.co.uk) está al lado.',
  },
  {
    date: '2026-12-08', title: 'Kensington y Winter Wonderland', zone: 'Kensington y Hyde Park',
    slots: [
      { when: 'mañana', text: 'Kyoto Garden en Holland Park (opcional: de día, cierra al anochecer).', siteIds: ['s28'] },
      { when: 'mañana', text: 'Museo de Historia Natural (gratis, abre a las 10:00).', siteIds: ['s19'] },
      { when: 'comida', text: 'Café del Victoria and Albert Museum, justo al lado.', siteIds: ['s17'] },
      { when: 'tarde', text: 'Harrods y su escalera egipcia.', siteIds: ['s18', 's26'] },
      { when: 'noche', text: 'Winter Wonderland en Hyde Park (a 15 min a pie de Harrods).', siteIds: ['s14'] },
    ],
    warning: 'Winter Wonderland pide reservar una franja de entrada (gratis) en hydeparkwinterwonderland.com.',
  },
  {
    date: '2026-12-09', title: 'Excursión a Oxford', zone: 'Oxford',
    slots: [
      { when: 'mañana', text: 'Tren GWR desde Paddington (~1 h, salen cada 15–30 min). Billete de ida y vuelta en el día, mejor fuera de hora punta (después de las 9:30).', place: P.oxfordStation },
      { when: 'mañana', text: 'Christ Church: el comedor que inspiró el Gran Comedor de Harry Potter.', place: P.christChurch },
      { when: 'comida', text: 'Covered Market.', place: P.coveredMarket },
      { when: 'tarde', text: 'Radcliffe Camera, Bodleian Library y paseo por los colleges; vuelta a Paddington.', place: P.radcliffe },
    ],
  },
  {
    date: '2026-12-10', title: 'Notting Hill y Camden', zone: 'Oeste y norte',
    slots: [
      { when: 'mañana', text: 'Portobello Road temprano (el jueves solo abre 9:00–13:00) y las casas de colores de Notting Hill.', siteIds: ['s16'] },
      { when: 'comida', text: 'Puestos de comida de Camden Market.', siteIds: ['s04'] },
      { when: 'tarde', text: 'Camden Town y paseo por Regent’s Canal.', siteIds: ['s04'] },
      { when: 'noche', text: 'Cena tranquila cerca del hotel.' },
    ],
    tip: 'Notting Hill Gate está a dos paradas de Paddington (Circle o District): id temprano para pillar el mercado abierto.',
  },
  {
    date: '2026-12-11', title: 'West End', zone: 'Soho, Covent Garden y Mayfair',
    slots: [
      { when: 'mañana', text: 'Cecil Court y Covent Garden; Lego Store y M&M’s World en Leicester Square.', siteIds: ['s12', 's15'] },
      { when: 'comida', text: 'Chinatown: corn dog en Bunsik y bao de ternera en Bun House.', siteIds: ['s08'], place: P.bunsik },
      { when: 'tarde', text: 'Forbidden Planet, House of MinaLima, Italian Bear Chocolate y las pantallas de Outernet.', siteIds: ['s25', 's27', 's30', 's13'] },
      { when: 'noche', text: 'Cena en Mercato Mayfair y vuelta por Covent Garden para ver sus luces.', siteIds: ['s24', 's05'] },
    ],
  },
  {
    date: '2026-12-12', title: 'Vuelta', zone: 'Paddington → Stansted',
    slots: [
      { when: 'mañana', text: 'Desayuno y check-out.', place: P.hotel },
      { when: 'salida', text: 'Salir del hotel a las 10:15: Elizabeth line a Liverpool Street y Stansted Express (~50 min). Vuelo 13:50 → Tenerife Sur 18:20.', place: P.stansted },
    ],
    warning: 'Llegad a Stansted con 2 h de margen: en diciembre los controles van lentos.',
  },
]

export const BARRIOS = [
  { name: 'Bayswater / Paddington', nuestro: true, ambiente: 'Residencial y tranquilo, con muchos hoteles pequeños junto a Hyde Park.', cerca: 'Hyde Park, Notting Hill, Oxford Street a pie, tren directo a Oxford y Elizabeth line hacia Stansted.', ideal: 'Es donde dormís: buena base para moveros a todo.' },
  { name: 'Westminster', ambiente: 'El corazón turístico: Big Ben, Parlamento y la Abadía a pie.', cerca: 'Big Ben, London Eye, St James’s Park, South Bank.', ideal: 'Ver los iconos a un paseo.' },
  { name: 'Covent Garden y Soho', ambiente: 'Teatros, restaurantes y vida nocturna: el West End.', cerca: 'Covent Garden, Leicester Square, Chinatown, Trafalgar Square.', ideal: 'Salir a cenar sin coger transporte.' },
  { name: 'South Bank y Borough', ambiente: 'Orilla del Támesis, gastronómico, vistas a Tower Bridge y The Shard.', cerca: 'Borough Market, Tate Modern, The Shard, Tower Bridge.', ideal: 'Buena comida y paseos junto al río.' },
  { name: 'Shoreditch', ambiente: 'Arte urbano y bares de diseño, más asequible.', cerca: 'Sky Garden, la City, Brick Lane.', ideal: 'Ambiente joven.' },
  { name: 'Notting Hill', ambiente: 'Casas de colores, boutiques, residencial.', cerca: 'Portobello Road, Hyde Park, Holland Park.', ideal: 'Un ambiente relajado fuera del bullicio.' },
] as { name: string; nuestro?: boolean; ambiente: string; cerca: string; ideal: string }[]

export const REQUISITOS = [
  { title: 'ETA obligatoria', text: 'Autorización electrónica para ciudadanos de la UE: £20 por persona, en la app UK ETA o en gov.uk. Sin la ETA aprobada no os dejan embarcar.', important: true },
  { title: 'Pasaporte', text: 'El DNI ya no vale para entrar en Reino Unido. Pasaporte en vigor durante todo el viaje.', important: true },
  { title: 'Seguro de viaje', text: 'No es obligatorio, pero la sanidad pública británica no es gratuita para turistas.' },
  { title: 'Moneda y pagos', text: 'Libra esterlina (GBP). Contactless con tarjeta o móvil en casi todo, también en el metro.' },
  { title: 'Datos móviles', text: 'El roaming de la UE no cubre Reino Unido: revisad vuestra tarifa o usad una eSIM.' },
  { title: 'Enchufes', text: 'Tipo G (tres patas): hace falta adaptador.' },
]

export const APPS = [
  { name: 'Citymapper', why: 'Rutas en tiempo real combinando metro, bus y a pie.' },
  { name: 'TfL Go', why: 'App oficial del transporte de Londres: estado de líneas.' },
  { name: 'Google Maps', why: 'Descargad el mapa de Londres sin conexión antes de salir.' },
  { name: 'Revolut o Wise', why: 'Pagar en libras sin comisión de cambio.' },
  { name: 'Too Good To Go', why: 'Comida de panaderías y restaurantes con descuento.' },
  { name: 'UK ETA', why: 'Para tramitar y guardar la ETA.' },
  { name: 'Trainline o GWR', why: 'Billetes del tren a Oxford.' },
]

export const CHECKLIST: CheckGroup[] = [
  { title: 'Con 1–2 meses', items: [
    { id: 'c1', text: 'Reservar vuelos y alojamiento' },
    { id: 'c2', text: 'Tramitar la ETA (£20/persona, app UK ETA o gov.uk)', key: true },
    { id: 'c3', text: 'Contratar seguro de viaje' },
    { id: 'c4', text: 'Comprobar vigencia del pasaporte (DNI no es válido en UK)', key: true },
    { id: 'c5', text: 'Pedir días libres en el trabajo' },
  ] },
  { title: 'Con 1–2 semanas', items: [
    { id: 'c6', text: 'Guardar confirmación de la ETA y reservas (móvil + PDF)' },
    { id: 'c7', text: 'Avisar al banco del viaje al extranjero' },
    { id: 'c8', text: 'Descargar Google Maps offline de Londres' },
    { id: 'c9', text: 'Descargar Citymapper, TfL Go y Too Good To Go' },
    { id: 'c10', text: 'Comprar adaptador de enchufe tipo G' },
    { id: 'c11', text: 'Reservar Sky Garden o Horizon 22', key: true },
  ] },
  { title: 'El día antes', items: [
    { id: 'c12', text: 'Cargar todos los dispositivos' },
    { id: 'c13', text: 'Hacer la maleta (ver lista de equipaje)' },
    { id: 'c14', text: 'Guardar pasaporte, ETA y reservas en el móvil' },
    { id: 'c15', text: 'Confirmar traslado al aeropuerto' },
  ] },
]

export const EQUIPAJE: CheckGroup[] = [
  { title: 'Documentación', items: [
    { id: 'e1', text: 'Pasaporte en vigor', key: true },
    { id: 'e2', text: 'Confirmación de la ETA', key: true },
    { id: 'e3', text: 'Seguro de viaje' },
    { id: 'e4', text: 'Reservas de vuelo y alojamiento' },
  ] },
  { title: 'Ropa', items: [
    { id: 'e5', text: 'Abrigo de invierno impermeable', key: true },
    { id: 'e6', text: 'Jerséis / capas térmicas', key: true },
    { id: 'e7', text: 'Bufanda, gorro y guantes', key: true },
    { id: 'e8', text: 'Pantalones resistentes al frío' },
    { id: 'e9', text: 'Calcetines térmicos' },
    { id: 'e10', text: 'Ropa algo más formal para una cena especial (si aplica)' },
  ] },
  { title: 'Calzado', items: [
    { id: 'e11', text: 'Botas o zapatillas impermeables y cómodas para caminar mucho', key: true },
    { id: 'e12', text: 'Calzado de repuesto' },
  ] },
  { title: 'Higiene y salud', items: [
    { id: 'e13', text: 'Crema hidratante (la calefacción reseca la piel)' },
    { id: 'e14', text: 'Protector labial' },
    { id: 'e15', text: 'Medicación habitual / botiquín básico' },
  ] },
  { title: 'Electrónica', items: [
    { id: 'e16', text: 'Adaptador de enchufe tipo G', key: true },
    { id: 'e17', text: 'Batería externa' },
    { id: 'e18', text: 'Cargadores de móvil y cámara' },
  ] },
  { title: 'Extras', items: [
    { id: 'e19', text: 'Paraguas plegable o chubasquero', key: true },
    { id: 'e20', text: 'Mochila pequeña para el día' },
    { id: 'e21', text: 'Botella de agua reutilizable' },
  ] },
]

export const PRESUPUESTO = {
  note: 'Pedisteis 500 € para los dos (sin vuelos ni hotel). Lo realista en Londres en diciembre ronda los 850–900 €.',
  ajustado: [
    { cat: 'Comida', eur: 250, note: 'Meal deals, supermercado, algún fish & chips' },
    { cat: 'Transporte', eur: 150, note: 'Contactless, tope diario zonas 1–2' },
    { cat: 'Actividades', eur: 50, note: 'Casi todo gratis: museos, parques, mercados' },
    { cat: 'Compras y extras', eur: 50, note: 'Imprevistos y recuerdos' },
  ],
  realista: [
    { cat: 'Comida', eur: 480, note: 'Mezcla de pubs y restaurantes' },
    { cat: 'Transporte', eur: 215, note: 'Tope diario + tren a Oxford' },
    { cat: 'Actividades', eur: 100, note: 'Winter Wonderland y algún capricho' },
    { cat: 'Compras y extras', eur: 80, note: 'Imprevistos y recuerdos' },
  ],
}

export const TRAYECTOS = [
  { title: 'Stansted → hotel', steps: ['Stansted Express hasta Liverpool Street (~50 min, cada 15–30 min). Se paga con contactless o en la app.', 'Elizabeth line de Liverpool Street a Paddington (~12 min).', '5 min a pie hasta Sussex Gardens.'], total: '~2 h desde que aterrizáis' },
  { title: 'Hotel → Stansted', steps: ['Salir a las 10:15.', 'Elizabeth line de Paddington a Liverpool Street (~12 min).', 'Stansted Express hasta el aeropuerto (~50 min).'], total: 'Llegada ~11:45 para el vuelo de las 13:50' },
  { title: 'Hotel → Oxford', steps: ['Tren GWR desde Paddington (~1 h).', 'Comprad ida y vuelta en el día (off-peak, después de las 9:30).'], total: '~1 h' },
]

export const EMERGENCIAS = [
  { name: 'Emergencias', value: '999 o 112', tel: '999' },
  { name: 'Policía (no urgente)', value: '101', tel: '101' },
  { name: 'Sanidad (no urgente, NHS)', value: '111', tel: '111' },
  { name: 'Embajada de España', value: '+44 20 7235 5555 · 39 Chesham Place, SW1X 8SB', tel: '+442072355555' },
]

export function mapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
}

export const siteById = (id: string) => SITES.find(s => s.id === id)
