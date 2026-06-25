// RF-03 / CU-10 — Generar carrito optimizado.
// Minimizes the *real* total cost (products + travel), applies bank promotions
// and decides whether to consolidate the cart in one store or split it across
// several — the headline business rule from Etapa 0.
import type {
  Assignment,
  Bank,
  Branch,
  BranchPlan,
  ListItem,
  MissingProduct,
  OptimizationResult,
  PlanSummary,
  PriceEntry,
  Promotion,
  RejectedPromo,
  UserProfile,
} from './types'
import { isVigente, isStale } from './freshness'
import { bestPromoForBranch } from './promotions'
import { computeTravel } from './travel'
import { requestRoute } from '../integrations/maps.mock'
import type { FuelQuote } from '../integrations/fuel.mock'

export interface OptimizeContext {
  branches: Branch[]
  prices: PriceEntry[]
  promotions: Promotion[]
  banks: Bank[]
  profile: UserProfile
  now: number
  radiusKm: number
  mapsOnline: boolean
  fuel: FuelQuote
}

/** Threshold below which dividing is never worth the trip (Etapa 0). */
const CONSOLIDATE_FLOOR_PCT = 5

/** AP-01 — cap of supermarkets per cart, so a split stays realistic. */
const MAX_STORES = 3

interface BranchOffer {
  price: number
  capturedAt: number
  stale: boolean
}

export function optimize(
  list: ListItem[],
  ctx: OptimizeContext,
): OptimizationResult {
  const { branches, prices, promotions, banks, profile, now, radiusKm } = ctx
  const day = new Date(now).getDay()
  const bankName = (id: string) => banks.find((b) => b.id === id)?.name ?? id

  const candidates = branches.filter((b) => b.distanceKm <= radiusKm)
  const candidateById = new Map(candidates.map((b) => [b.id, b]))

  // productId → branchId → cheapest vigente approved offer
  const offers = new Map<string, Map<string, BranchOffer>>()
  const missing: MissingProduct[] = []

  for (const item of list) {
    const perBranch = new Map<string, BranchOffer>()
    let hadApprovedButExpired = false

    for (const p of prices) {
      if (p.productId !== item.productId) continue
      if (p.status !== 'approved') continue
      if (!candidateById.has(p.branchId)) continue
      if (!isVigente(p.capturedAt, now)) {
        hadApprovedButExpired = true
        continue
      }
      const current = perBranch.get(p.branchId)
      if (!current || p.price < current.price) {
        perBranch.set(p.branchId, {
          price: p.price,
          capturedAt: p.capturedAt,
          stale: isStale(p.capturedAt, now),
        })
      }
    }

    if (perBranch.size === 0) {
      missing.push({
        productId: item.productId,
        reason: hadApprovedButExpired ? 'vencido' : 'sin_precio',
      })
    } else {
      offers.set(item.productId, perBranch)
    }
  }

  const available = list.filter((i) => offers.has(i.productId))

  // — Build a plan from a productId→branchId assignment —
  function buildPlan(assignment: Map<string, string>): {
    summary: PlanSummary
    rejected: RejectedPromo[]
  } {
    const byBranch = new Map<string, Assignment[]>()
    for (const item of available) {
      const branchId = assignment.get(item.productId)
      if (!branchId) continue
      const offer = offers.get(item.productId)!.get(branchId)!
      const line: Assignment = {
        productId: item.productId,
        qty: item.qty,
        branchId,
        unitPrice: offer.price,
        lineTotal: offer.price * item.qty,
        capturedAt: offer.capturedAt,
        stale: offer.stale,
      }
      const arr = byBranch.get(branchId) ?? []
      arr.push(line)
      byBranch.set(branchId, arr)
    }

    const rejected: RejectedPromo[] = []
    const branchPlans: BranchPlan[] = []
    let productsCost = 0
    let promoSavings = 0

    for (const [branchId, assignments] of byBranch) {
      const subtotal = assignments.reduce((s, a) => s + a.lineTotal, 0)
      const outcome = bestPromoForBranch(
        subtotal,
        branchId,
        profile.cardIds,
        promotions,
        day,
        bankName,
      )
      rejected.push(...outcome.rejected)
      const discount = outcome.applied?.discount ?? 0
      productsCost += subtotal
      promoSavings += discount
      branchPlans.push({
        branchId,
        assignments,
        subtotal,
        promoDiscount: discount,
        afterPromo: subtotal - discount,
        appliedPromos: outcome.applied ? [outcome.applied] : [],
      })
    }

    const stops = branchPlans
      .map((bp) => candidateById.get(bp.branchId))
      .filter((b): b is Branch => Boolean(b))
    const route = requestRoute(stops, ctx.mapsOnline)
    const travel = computeTravel(
      profile.transport,
      route,
      ctx.fuel.price,
      profile.consumption,
    )

    const afterPromoTotal = branchPlans.reduce((s, bp) => s + bp.afterPromo, 0)
    return {
      summary: {
        branches: branchPlans,
        productsCost,
        promoSavings,
        travel,
        totalReal: afterPromoTotal + travel.cost,
      },
      rejected,
    }
  }

  // — SPLIT: cheapest assignment, capped at MAX_STORES (AP-01) —
  // Assign each product to its cheapest branch among a selected set, preferring
  // the nearer branch on price ties.
  function assignWithin(selected: Set<string>): { cost: number; assign: Map<string, string> } {
    const assign = new Map<string, string>()
    let cost = 0
    for (const item of available) {
      let bestBranch = ''
      let bestLine = Infinity
      for (const [branchId, offer] of offers.get(item.productId)!) {
        if (!selected.has(branchId)) continue
        const line = offer.price * item.qty
        const dist = candidateById.get(branchId)!.distanceKm
        const bestDist = bestBranch ? candidateById.get(bestBranch)!.distanceKm : Infinity
        if (line < bestLine || (line === bestLine && dist < bestDist)) {
          bestLine = line
          bestBranch = branchId
        }
      }
      if (bestBranch) {
        assign.set(item.productId, bestBranch)
        cost += bestLine
      }
    }
    return { cost, assign }
  }

  // Branches that can supply every available product (full coverage).
  const fullCoverage = candidates.filter((b) =>
    available.every((i) => offers.get(i.productId)!.has(b.id)),
  )

  let selected = new Set<string>()
  if (fullCoverage.length > 0) {
    // start from the single full-coverage store with the lowest product cost
    let base = fullCoverage[0].id
    let baseCost = Infinity
    for (const b of fullCoverage) {
      const { cost } = assignWithin(new Set([b.id]))
      if (cost < baseCost) {
        baseCost = cost
        base = b.id
      }
    }
    selected = new Set([base])
    // greedily add stores while it lowers the product cost
    while (selected.size < MAX_STORES) {
      let bestAdd = ''
      let bestCost = assignWithin(selected).cost
      for (const b of candidates) {
        if (selected.has(b.id)) continue
        const trial = new Set(selected)
        trial.add(b.id)
        const { cost } = assignWithin(trial)
        if (cost < bestCost) {
          bestCost = cost
          bestAdd = b.id
        }
      }
      if (!bestAdd) break
      selected.add(bestAdd)
    }
  } else {
    // no full-coverage store: fall back to the globally cheapest branches by use
    const usage = new Map<string, number>()
    for (const item of available) {
      let bId = ''
      let bp = Infinity
      for (const [branchId, offer] of offers.get(item.productId)!) {
        if (offer.price < bp) {
          bp = offer.price
          bId = branchId
        }
      }
      if (bId) usage.set(bId, (usage.get(bId) ?? 0) + 1)
    }
    selected = new Set(
      [...usage.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, MAX_STORES)
        .map(([id]) => id),
    )
  }

  const split = buildPlan(assignWithin(selected).assign)

  // — CONSOLIDATED: the single branch with the lowest real total —
  let consolidated = split // fallback
  let bestTotal = Infinity
  let bestCoverage = -1
  for (const branch of candidates) {
    let coverage = 0
    const assign = new Map<string, string>()
    for (const item of available) {
      if (offers.get(item.productId)!.has(branch.id)) {
        assign.set(item.productId, branch.id)
        coverage++
      }
    }
    if (coverage === 0) continue
    const plan = buildPlan(assign)
    const better =
      coverage > bestCoverage ||
      (coverage === bestCoverage && plan.summary.totalReal < bestTotal)
    if (better) {
      bestCoverage = coverage
      bestTotal = plan.summary.totalReal
      consolidated = plan
    }
  }

  // — Decision (the headline business rule) —
  const savings = consolidated.summary.totalReal - split.summary.totalReal
  const savingsPct =
    consolidated.summary.totalReal > 0
      ? (savings / consolidated.summary.totalReal) * 100
      : 0

  const splitBranches = split.summary.branches.length
  let recommended: 'consolidado' | 'dividido' = 'consolidado'

  if (splitBranches > 1 && savingsPct >= profile.savingsThresholdPct) {
    recommended = 'dividido'
  } else if (splitBranches > 1 && savingsPct >= CONSOLIDATE_FLOOR_PCT) {
    // moderate savings: lean to consolidate unless the user prioritises cost
    recommended = profile.priority === 'costo' ? 'dividido' : 'consolidado'
  }

  // Honor "prioritise time": a much longer split route isn't worth moderate savings.
  if (
    recommended === 'dividido' &&
    profile.priority === 'tiempo' &&
    split.summary.travel.minutes - consolidated.summary.travel.minutes > 45 &&
    savingsPct < 25
  ) {
    recommended = 'consolidado'
  }

  const chosen = recommended === 'dividido' ? split.summary : consolidated.summary
  const chosenRejected = recommended === 'dividido' ? split.rejected : consolidated.rejected

  // — Warnings —
  const warnings: string[] = []
  if (chosen.branches.some((b) => b.assignments.some((a) => a.stale))) {
    warnings.push('Algunos precios tienen más de 7 días: el dato puede no estar actualizado.')
  }
  if (chosen.travel.approximate) {
    warnings.push('Google Maps no respondió: el costo de traslado es una estimación aproximada.')
  }
  if (promotions.length === 0) {
    warnings.push('La integración con bancos no está disponible: no se aplicaron promociones.')
  }
  if (ctx.fuel.approximate) {
    warnings.push('Sin estación en tu zona: se usó el precio promedio regional de nafta.')
  }
  if (missing.length > 0) {
    warnings.push(`${missing.length} producto(s) sin precio vigente quedaron fuera del carrito.`)
  }

  return {
    recommended,
    consolidated: consolidated.summary,
    split: split.summary,
    chosen,
    savings: Math.max(0, savings),
    savingsPct: Math.max(0, savingsPct),
    priority: profile.priority,
    missing,
    rejectedPromos: dedupeRejected(chosenRejected),
    warnings,
    generatedAt: now,
  }
}

function dedupeRejected(list: RejectedPromo[]): RejectedPromo[] {
  const seen = new Set<string>()
  const out: RejectedPromo[] = []
  for (const r of list) {
    const key = r.promotionId + r.reason
    if (seen.has(key)) continue
    seen.add(key)
    out.push(r)
  }
  return out
}
