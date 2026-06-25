// RF-04 / CU-11 — apply bank promotions to a branch subtotal.
// Respects card ownership, valid day, minimum amount and cap (RN-06), and
// picks the single best promo per branch since they are mutually exclusive
// (RN-07). Also returns "why not" reasons for near-miss promos (RNF-04).
import type { AppliedPromo, Promotion, RejectedPromo } from './types'
import { pesos } from './money'

const DAY_NAMES = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados']

export interface PromoOutcome {
  applied?: AppliedPromo
  rejected: RejectedPromo[]
}

export function bestPromoForBranch(
  subtotal: number,
  branchId: string,
  userCardIds: string[],
  promos: Promotion[],
  day: number,
  bankName: (bankId: string) => string,
): PromoOutcome {
  const rejected: RejectedPromo[] = []
  let best: AppliedPromo | undefined

  for (const p of promos) {
    // Promos for cards the user doesn't have are simply not relevant.
    if (!userCardIds.includes(p.cardId)) continue

    const bank = bankName(p.bankId)

    if (!p.days.includes(day as Promotion['days'][number])) {
      const when = p.days.map((d) => DAY_NAMES[d]).join(', ')
      rejected.push({
        promotionId: p.id,
        bankName: bank,
        label: p.label,
        reason: `Hoy no aplica — solo los ${when}.`,
      })
      continue
    }

    if (subtotal < p.minAmount) {
      rejected.push({
        promotionId: p.id,
        bankName: bank,
        label: p.label,
        reason: `Requiere un mínimo de ${pesos(p.minAmount)} en este local (llevás ${pesos(subtotal)}).`,
      })
      continue
    }

    let discount = (subtotal * p.discountPct) / 100
    let capped = false
    if (discount > p.cap) {
      discount = p.cap
      capped = true
    }

    const candidate: AppliedPromo = {
      promotionId: p.id,
      branchId,
      bankName: bank,
      label: p.label,
      discount: Math.round(discount),
      capped,
      reason: capped
        ? `Tope de ${pesos(p.cap)} alcanzado (${p.discountPct}% daría más).`
        : `${p.discountPct}% sobre ${pesos(subtotal)}.`,
    }

    if (!best || candidate.discount > best.discount) {
      if (best) {
        // the previous best becomes a rejected "could have used" note
        rejected.push({
          promotionId: best.promotionId,
          bankName: best.bankName,
          label: best.label,
          reason: `Otra promo da más ahorro en este local.`,
        })
      }
      best = candidate
    } else {
      rejected.push({
        promotionId: candidate.promotionId,
        bankName: candidate.bankName,
        label: candidate.label,
        reason: `Otra promo da más ahorro en este local.`,
      })
    }
  }

  return { applied: best, rejected }
}
