import type { Branch, Supermarket } from '../domain/types'

// Chains drawn from the Etapa 1 survey (Carrefour, Coto, Día, Jumbo,
// ChangoMás) plus a barrio store and a mayorista — the survey flagged
// barrio/chinos as a key, hard-to-integrate segment.
export const supermarkets: Supermarket[] = [
  { id: 'coto', name: 'Coto', short: 'CO', type: 'cadena', color: '#d8232a' },
  { id: 'carrefour', name: 'Carrefour', short: 'CF', type: 'cadena', color: '#1559a8' },
  { id: 'dia', name: 'Día', short: 'DÍA', type: 'cadena', color: '#e3001b' },
  { id: 'jumbo', name: 'Jumbo', short: 'JU', type: 'cadena', color: '#1a8a3c' },
  { id: 'changomas', name: 'ChangoMás', short: 'CH', type: 'cadena', color: '#f0a500' },
  { id: 'barrio', name: 'Almacén La Ratonera', short: 'LR', type: 'barrio', color: '#7a4b2b' },
  { id: 'mayorista', name: 'Maxiahorro Mayorista', short: 'MX', type: 'mayorista', color: '#2d6c8f' },
]

// Distances are mock straight-line km from the user's home.
export const branches: Branch[] = [
  { id: 'coto-centro', supermarketId: 'coto', name: 'Coto Av. Corrientes', address: 'Corrientes 3200, CABA', zona: 'caba-centro', distanceKm: 1.2 },
  { id: 'coto-norte', supermarketId: 'coto', name: 'Coto Belgrano', address: 'Cabildo 2400, CABA', zona: 'caba-norte', distanceKm: 3.8 },
  { id: 'carrefour-centro', supermarketId: 'carrefour', name: 'Carrefour Once', address: 'Pueyrredón 180, CABA', zona: 'caba-centro', distanceKm: 2.1 },
  { id: 'carrefour-norte', supermarketId: 'carrefour', name: 'Carrefour Vicente López', address: 'Maipú 1300, GBA', zona: 'gba-norte', distanceKm: 6.4 },
  { id: 'dia-centro', supermarketId: 'dia', name: 'Día Almagro', address: 'Medrano 500, CABA', zona: 'caba-centro', distanceKm: 0.9 },
  { id: 'dia-norte', supermarketId: 'dia', name: 'Día Núñez', address: 'Cramer 1800, CABA', zona: 'caba-norte', distanceKm: 4.2 },
  { id: 'jumbo-norte', supermarketId: 'jumbo', name: 'Jumbo Unicenter', address: 'Paraná 3700, GBA', zona: 'gba-norte', distanceKm: 7.1 },
  { id: 'changomas-norte', supermarketId: 'changomas', name: 'ChangoMás San Martín', address: 'San Martín 2900, GBA', zona: 'gba-norte', distanceKm: 5.5 },
  { id: 'barrio-centro', supermarketId: 'barrio', name: 'Almacén La Ratonera', address: 'Sarmiento 2950, CABA', zona: 'caba-centro', distanceKm: 0.4 },
  { id: 'mayorista-norte', supermarketId: 'mayorista', name: 'Maxiahorro Saavedra', address: 'García del Río 4100, CABA', zona: 'caba-norte', distanceKm: 4.9 },
]

export const supermarketById = (id: string): Supermarket | undefined =>
  supermarkets.find((s) => s.id === id)

export const branchById = (id: string): Branch | undefined =>
  branches.find((b) => b.id === id)
