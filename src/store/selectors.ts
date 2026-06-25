import type { OptimizationResult, PriceEntry, Promotion, UserProfile } from '../domain/types'
import { optimize, type OptimizeContext } from '../domain/optimizer'
import { fetchPromotions } from '../integrations/banks.mock'
import { fuelPrice } from '../integrations/fuel.mock'
import { branches } from '../data/branches'
import { banks } from '../data/banks'
import type { ListItem } from '../domain/types'

export const RADIUS_KM = 5

export interface OptimizableState {
  profile: UserProfile
  prices: PriceEntry[]
  promotions: Promotion[]
  integrations: { maps: boolean; banks: boolean }
}

export interface PriceRow {
  branchId: string
  price: number
  capturedAt: number
  stale: boolean
  vigente: boolean
}

/** CU-09 — cheapest approved price per nearby branch for a product, sorted asc. */
export function comparePrices(
  productId: string,
  prices: PriceEntry[],
  now = Date.now(),
): PriceRow[] {
  const nearby = new Set(
    branches.filter((b) => b.distanceKm <= RADIUS_KM).map((b) => b.id),
  )
  const best = new Map<string, PriceEntry>()
  for (const p of prices) {
    if (p.productId !== productId || p.status !== 'approved') continue
    if (!nearby.has(p.branchId)) continue
    const cur = best.get(p.branchId)
    if (!cur || p.price < cur.price) best.set(p.branchId, p)
  }
  const DAY = 24 * 60 * 60 * 1000
  return [...best.values()]
    .map((p) => {
      const days = Math.floor((now - p.capturedAt) / DAY)
      return {
        branchId: p.branchId,
        price: p.price,
        capturedAt: p.capturedAt,
        stale: days > 7,
        vigente: days <= 14,
      }
    })
    .sort((a, b) => a.price - b.price)
}

/** Assemble the optimizer context from current state, honoring integration toggles. */
export function runOptimization(
  list: ListItem[],
  state: OptimizableState,
  now = Date.now(),
): OptimizationResult {
  const promotions = fetchPromotions(state.promotions, state.integrations.banks, now)
  const fuel = fuelPrice(state.profile.zona, state.profile.fuelType)
  const ctx: OptimizeContext = {
    branches,
    prices: state.prices,
    promotions,
    banks,
    profile: state.profile,
    now,
    radiusKm: RADIUS_KM,
    mapsOnline: state.integrations.maps,
    fuel,
  }
  return optimize(list, ctx)
}
