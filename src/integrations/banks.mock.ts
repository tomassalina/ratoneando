// Bank promotions adapter (CU-11 source). Returns active, non-expired promos.
// When offline, returns [] so the optimizer degrades gracefully (RNF-03).
import type { Promotion } from '../domain/types'

export function fetchPromotions(
  all: Promotion[],
  online: boolean,
  now: number,
): Promotion[] {
  if (!online) return []
  return all.filter((p) => p.active && p.validUntil >= now)
}
