// RF-06 / CU-13 — Google Maps adapter (mocked).
// Builds a multipoint route home → branches → home. When offline, degrades to
// a linear-distance estimate flagged `approximate` (RNF-03 / flow 2a).
import type { Branch } from '../domain/types'

export interface RouteResult {
  distanceKm: number
  minutes: number
  legs: number
  approximate: boolean
}

const round1 = (n: number) => Math.round(n * 10) / 10

export function requestRoute(stops: Branch[], online: boolean): RouteResult {
  if (stops.length === 0) {
    return { distanceKm: 0, minutes: 0, legs: 0, approximate: false }
  }

  const sorted = [...stops].sort((a, b) => a.distanceKm - b.distanceKm)

  if (online) {
    // home → nearest → … → farthest → home, with realistic inter-stop hops
    let dist = sorted[0].distanceKm
    for (let i = 1; i < sorted.length; i++) {
      dist += Math.abs(sorted[i].distanceKm - sorted[i - 1].distanceKm) + 1.4
    }
    dist += sorted[sorted.length - 1].distanceKm * 0.6
    const minutes = Math.round(dist * 3.2 + stops.length * 7)
    return { distanceKm: round1(dist), minutes, legs: stops.length, approximate: false }
  }

  // Offline: crude straight-line sum, marked approximate.
  const linear = sorted.reduce((s, b) => s + b.distanceKm, 0) * 1.4
  return {
    distanceKm: round1(linear),
    minutes: Math.round(linear * 3.6 + stops.length * 7),
    legs: stops.length,
    approximate: true,
  }
}
