// RNF-02 — price freshness rules.
// > 7 days  → shown with a visual warning ("dato no reciente", flow 4a)
// > 14 days → not vigente, excluded from optimization (RN-05)

export const FRESH_WARN_DAYS = 7
export const FRESH_MAX_DAYS = 14

const DAY_MS = 24 * 60 * 60 * 1000

export function ageInDays(capturedAt: number, now: number): number {
  return Math.floor((now - capturedAt) / DAY_MS)
}

/** Stale = older than the warning threshold (still usable). */
export function isStale(capturedAt: number, now: number): boolean {
  return ageInDays(capturedAt, now) > FRESH_WARN_DAYS
}

/** Vigente = young enough to be used in an optimization. */
export function isVigente(capturedAt: number, now: number): boolean {
  return ageInDays(capturedAt, now) <= FRESH_MAX_DAYS
}

/** "hoy" · "hace 3 días" · "hace 9 días" */
export function freshnessLabel(capturedAt: number, now: number): string {
  const days = ageInDays(capturedAt, now)
  if (days <= 0) return 'hoy'
  if (days === 1) return 'ayer'
  return `hace ${days} días`
}
