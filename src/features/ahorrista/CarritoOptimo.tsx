import { useEffect } from 'react'
import type { BranchPlan } from '../../domain/types'
import { productById } from '../../data/catalog'
import { branchById, supermarketById } from '../../data/branches'
import { useApp, useDispatch } from '../../store/AppStore'
import { runOptimization } from '../../store/selectors'
import { pesos, percent } from '../../domain/money'
import { minutesLabel, kmLabel } from '../../domain/format'
import { Banner, Button, EmptyState, Pill } from '../../components/ui'

export function CarritoOptimo({ onBackToList }: { onBackToList: () => void }) {
  const state = useApp()
  const dispatch = useDispatch()
  const { list, result, cartState } = state

  useEffect(() => {
    if (cartState !== 'calculando') return
    const t = setTimeout(() => {
      dispatch({ type: 'SET_RESULT', result: runOptimization(list, state) })
    }, 850)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartState])

  if (list.length === 0) {
    return <EmptyState title="Tu lista está vacía">Agregá productos y generá tu carrito.</EmptyState>
  }

  if (cartState === 'calculando' || !result) {
    return (
      <div className="card grid place-items-center p-12 text-center">
        <div className="mb-4 h-9 w-9 animate-spin rounded-full border-[3px] border-ink-faint border-t-green" />
        <p className="text-lg font-semibold">Buscando el carrito más barato…</p>
        <p className="mt-1 text-sm text-ink-soft">Comparando góndolas, promos y ruta.</p>
      </div>
    )
  }

  const dividido = result.recommended === 'dividido'
  const chosen = result.chosen
  const total = chosen.totalReal

  return (
    <div className="animate-rise space-y-4">
      <h2 className="text-center text-2xl text-ink">Carrito óptimo</h2>

      {/* savings hero */}
      <div className="rounded-[26px] bg-green p-6 text-center text-white">
        <div className="flex items-center justify-center gap-2">
          <span className="tabular text-4xl font-bold">{pesos(result.savings)}</span>
          <span className="text-2xl">↓</span>
        </div>
        <p className="mt-1 text-sm font-medium opacity-90">Ahorro total</p>
      </div>

      <p className="text-center text-sm text-ink-soft">
        {dividido
          ? `Dividiendo en ${chosen.branches.length} locales ahorrás ${percent(result.savingsPct)}.`
          : result.savingsPct < 5
            ? 'Comprá todo en un local: dividir no compensa el traslado.'
            : `Te conviene un solo viaje (dividir ahorraría apenas ${percent(result.savingsPct)}).`}
      </p>

      {/* items grouped by store */}
      <div className="space-y-4">
        {chosen.branches.map((bp) => (
          <StoreGroup key={bp.branchId} plan={bp} />
        ))}
      </div>

      {/* total */}
      <div className="flex items-center justify-between rounded-2xl bg-surface px-4 py-3 shadow-[var(--shadow-soft)]">
        <span className="font-semibold">Total a pagar</span>
        <span className="tabular text-xl font-bold text-green-deep">{pesos(total)}</span>
      </div>

      {/* route map */}
      {chosen.branches.length > 1 && (
        <RouteMap
          stops={chosen.branches.length}
          minutes={chosen.travel.minutes}
          km={chosen.travel.distanceKm}
        />
      )}

      {/* warnings */}
      {result.warnings.map((w, i) => (
        <Banner key={i}>{w}</Banner>
      ))}

      {/* actions */}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        {cartState === 'sugerido' && (
          <Button onClick={() => dispatch({ type: 'SET_CART_STATE', state: 'en_ejecucion' })}>
            Estoy yendo a comprar
          </Button>
        )}
        {cartState === 'en_ejecucion' && (
          <Button
            variant="ink"
            onClick={() =>
              dispatch({
                type: 'FINALIZE_CART',
                record: {
                  id: `cart-${result.generatedAt}`,
                  generatedAt: result.generatedAt,
                  itemCount: chosen.branches.reduce((s, b) => s + b.assignments.length, 0),
                  totalReal: total,
                  savings: result.savings,
                  strategy: result.recommended,
                },
              })
            }
          >
            Finalizar compra ✓
          </Button>
        )}
        {cartState === 'finalizado' && <Pill tone="green">Compra finalizada ✓</Pill>}
        <Button variant="ghost" onClick={onBackToList}>
          Editar lista
        </Button>
      </div>
    </div>
  )
}

function StoreGroup({ plan }: { plan: BranchPlan }) {
  const branch = branchById(plan.branchId)
  const sm = branch ? supermarketById(branch.supermarketId) : undefined
  return (
    <div>
      <span
        className="pill mb-2 text-white"
        style={{ background: sm?.color }}
      >
        {sm?.name} · {branch?.name}
      </span>
      <ul className="divide-y divide-ink-faint rounded-2xl border border-ink-faint bg-surface px-4">
        {plan.assignments.map((a) => {
          const p = productById(a.productId)
          return (
            <li key={a.productId} className="flex items-center gap-3 py-3">
              <span className="text-2xl">{p?.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">
                  {p?.name}
                  {a.qty > 1 && <span className="text-ink-soft"> ×{a.qty}</span>}
                </p>
                <p className="text-xs text-ink-soft">en {sm?.name}</p>
              </div>
              <span className="tabular font-bold">{pesos(a.lineTotal)}</span>
            </li>
          )
        })}
        {plan.appliedPromos.map((promo) => (
          <li key={promo.promotionId} className="flex items-center justify-between py-2 text-sm text-green">
            <span>🏦 {promo.bankName}</span>
            <span className="tabular font-semibold">− {pesos(promo.discount)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// Stylized route map: blocks + pins joined by a dashed path.
function RouteMap({ stops, minutes, km }: { stops: number; minutes: number; km: number }) {
  const pins = Array.from({ length: Math.min(stops, 4) }, (_, i) => 40 + i * (260 / Math.max(1, Math.min(stops, 4) - 1 || 1)))
  return (
    <div className="overflow-hidden rounded-[22px] border border-ink-faint bg-surface">
      <div className="relative h-32 bg-green-soft">
        {/* map blocks */}
        <div className="absolute inset-0 opacity-60">
          <div className="absolute left-6 top-4 h-10 w-16 rounded bg-white/70" />
          <div className="absolute left-28 top-10 h-12 w-20 rounded bg-white/70" />
          <div className="absolute right-8 top-5 h-14 w-16 rounded bg-white/70" />
          <div className="absolute bottom-3 left-16 h-8 w-24 rounded bg-white/70" />
        </div>
        {/* route */}
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 320 128" preserveAspectRatio="none">
          <path
            d={`M ${pins[0]} 90 ${pins.map((x) => `L ${x} ${64}`).join(' ')}`}
            fill="none"
            stroke="var(--color-coral)"
            strokeWidth="2.5"
            strokeDasharray="5 5"
          />
          {pins.map((x, i) => (
            <circle key={i} cx={x} cy="64" r="6" fill="var(--color-coral)" stroke="#fff" strokeWidth="2" />
          ))}
        </svg>
      </div>
      <div className="px-4 py-2.5 text-sm font-semibold">
        {minutesLabel(minutes)} · {kmLabel(km)}
      </div>
    </div>
  )
}
