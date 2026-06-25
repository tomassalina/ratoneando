import type { PriceEntry } from '../domain/types'
import { catalog } from './catalog'
import { branches } from './branches'

const DAY = 24 * 60 * 60 * 1000
const NOW = Date.now()

// Per-(chain, category) price level. No single chain wins every category, so
// splitting the cart genuinely captures savings the best single store leaves on
// the table — that's what makes the "conviene dividir" recommendation real.
import type { Category } from '../domain/types'

const CHAIN_CAT_MULT: Record<string, Record<Category, number>> = {
  //          almacen lacteos bebidas limpieza frescos panaderia
  dia:        { almacen: 0.88, lacteos: 1.0,  bebidas: 1.06, limpieza: 1.0,  frescos: 1.02, panaderia: 0.9 },
  coto:       { almacen: 1.05, lacteos: 0.93, bebidas: 1.02, limpieza: 1.04, frescos: 0.9,  panaderia: 1.0 },
  carrefour:  { almacen: 1.0,  lacteos: 1.07, bebidas: 0.88, limpieza: 0.92, frescos: 1.0,  panaderia: 1.03 },
  jumbo:      { almacen: 1.08, lacteos: 0.9,  bebidas: 1.05, limpieza: 1.02, frescos: 0.92, panaderia: 1.06 },
  changomas:  { almacen: 0.96, lacteos: 1.02, bebidas: 0.93, limpieza: 0.9,  frescos: 1.05, panaderia: 0.98 },
  barrio:     { almacen: 1.1,  lacteos: 1.08, bebidas: 1.12, limpieza: 1.1,  frescos: 1.06, panaderia: 0.96 },
  mayorista:  { almacen: 0.9,  lacteos: 1.05, bebidas: 0.9,  limpieza: 0.88, frescos: 1.07, panaderia: 1.04 },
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
    const mult = CHAIN_CAT_MULT[branch.supermarketId]?.[product.category] ?? 1
    const jitter = 0.97 + rnd() * 0.06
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
