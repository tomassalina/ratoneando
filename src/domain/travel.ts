// RF-05 / CU-12 — travel cost & time by declared transport mode.
import type { TransportMode, TravelEstimate } from './types'
import type { RouteResult } from '../integrations/maps.mock'

/** AR$ per public-transport leg (boleto SUBE aproximado). */
const BOLETO = 1140

export function computeTravel(
  mode: TransportMode,
  route: RouteResult,
  fuelPrice: number,
  consumption: number,
): TravelEstimate {
  let cost = 0
  let minutes = route.minutes

  switch (mode) {
    case 'auto':
      cost = route.distanceKm * (consumption / 100) * fuelPrice
      break
    case 'transporte_publico':
      cost = BOLETO * Math.max(1, route.legs)
      minutes = Math.round(route.minutes * 1.5)
      break
    case 'a_pie':
      minutes = Math.round(route.distanceKm * 12 + route.legs * 6)
      break
    case 'bici':
      minutes = Math.round(route.distanceKm * 4 + route.legs * 6)
      break
  }

  return {
    mode,
    distanceKm: route.distanceKm,
    minutes,
    cost: Math.round(cost),
    approximate: route.approximate,
    legs: route.legs,
  }
}

export function transportLabel(mode: TransportMode): string {
  switch (mode) {
    case 'auto':
      return 'En auto'
    case 'transporte_publico':
      return 'Transporte público'
    case 'a_pie':
      return 'A pie'
    case 'bici':
      return 'En bici'
  }
}
