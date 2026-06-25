// Estación de servicio adapter — provides the fuel price for travel cost
// (CU-12). Falls back to the regional average when the zona has no station
// (flow 4a).
import { gasStations } from '../data/collaborators'
import type { FuelType, Zona } from '../domain/types'

export interface FuelQuote {
  price: number
  approximate: boolean
  stationName?: string
}

export function fuelPrice(zona: Zona, fuel: FuelType): FuelQuote {
  const station = gasStations.find((s) => s.zona === zona)
  if (station) {
    return { price: station.prices[fuel], approximate: false, stationName: station.name }
  }
  const avg =
    gasStations.reduce((s, g) => s + g.prices[fuel], 0) / gasStations.length
  return { price: Math.round(avg), approximate: true }
}
