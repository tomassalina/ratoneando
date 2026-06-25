import type { PriceEntry } from '../domain/types'
import { catalog } from './catalog'
import { branches } from './branches'

const DAY = 24 * 60 * 60 * 1000
const NOW = Date.now()

// Per-chain price level. Día/mayorista cheaper, barrio/jumbo pricier.
const CHAIN_MULT: Record<string, number> = {
  dia: 0.93,
  mayorista: 0.9,
  changomas: 0.95,
  carrefour: 1.0,
  coto: 1.03,
  jumbo: 1.08,
  barrio: 1.12,
}

// — deterministic PRNG so the seed is stable within a session —
function hashStr(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 16777619)
  }
  return h >>> 0
}

function mulberry32(seed: number): () => number {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const round10 = (n: number) => Math.round(n / 10) * 10

// Branches close enough to be a "barrio" pending-only case for atún.
const NEAR = new Set(branches.filter((b) => b.distanceKm <= 5).map((b) => b.id))

const entries: PriceEntry[] = []
let n = 0

for (const product of catalog) {
  for (const branch of branches) {
    // Atún: near branches only carry a *pending* colaborador price, so it is
    // excluded from optimization until the admin validates it (RN-12).
    if (product.id === 'atun' && NEAR.has(branch.id)) continue

    const rnd = mulberry32(hashStr(product.id + branch.id))
    const mult = CHAIN_MULT[branch.supermarketId] ?? 1
    const jitter = 0.96 + rnd() * 0.08
    const price = round10((product.base * mult * jitter) / 1)

    // freshness distribution: ~70% fresh, ~18% stale (>7d), ~12% expired (>14d)
    const f = rnd()
    const daysAgo =
      f < 0.7
        ? Math.floor(rnd() * 6)
        : f < 0.88
          ? 8 + Math.floor(rnd() * 5)
          : 16 + Math.floor(rnd() * 5)

    entries.push({
      id: `pr-${n++}`,
      productId: product.id,
      branchId: branch.id,
      price,
      capturedAt: NOW - daysAgo * DAY,
      status: 'approved',
      source: 'institucional',
    })
  }
}

// — Colaborador contributions pending validation (feeds the admin queue) —
export const pendingSeed: PriceEntry[] = [
  { id: 'pend-atun-1', productId: 'atun', branchId: 'dia-centro', price: 2290, capturedAt: NOW - 1 * DAY, status: 'pending', source: 'colaborador', contributorId: 'col-1', evidence: 'ticket-dia-atun.jpg' },
  { id: 'pend-atun-2', productId: 'atun', branchId: 'coto-centro', price: 2390, capturedAt: NOW - 2 * DAY, status: 'pending', source: 'colaborador', contributorId: 'col-3', evidence: 'gondola-coto-atun.jpg' },
  { id: 'pend-yerba-1', productId: 'yerba', branchId: 'barrio-centro', price: 4490, capturedAt: NOW - 1 * DAY, status: 'pending', source: 'colaborador', contributorId: 'col-2', evidence: 'ticket-ratonera.jpg' },
  { id: 'pend-cafe-1', productId: 'cafe', branchId: 'dia-centro', price: 3490, capturedAt: NOW - 1 * DAY, status: 'pending', source: 'colaborador', contributorId: 'col-4', evidence: 'gondola-dia-cafe.jpg' },
  { id: 'pend-leche-1', productId: 'leche', branchId: 'mayorista-norte', price: 1050, capturedAt: NOW - 3 * DAY, status: 'pending', source: 'colaborador', contributorId: 'col-1', evidence: 'ticket-maxi-leche.jpg' },
]

export const priceSeed: PriceEntry[] = [...entries, ...pendingSeed]
