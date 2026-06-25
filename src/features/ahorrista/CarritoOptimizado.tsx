import { useEffect } from 'react'
import type { CartState, PlanSummary } from '../../domain/types'
import { productById } from '../../data/catalog'
import { branchById } from '../../data/branches'
import { useApp, useDispatch } from '../../store/AppStore'
import { runOptimization } from '../../store/selectors'
import { pesos, percent } from '../../domain/money'
import { minutesLabel, kmLabel } from '../../domain/format'
import { transportLabel } from '../../domain/travel'
import {
  Banner,
  Button,
  Card,
  EmptyState,
  Leader,
  Pill,
  SectionTitle,
  Stamp,
  Ticket,
} from '../../components/ui'

const LIFECYCLE: { key: CartState; label: string }[] = [
  { key: 'en_preparacion', label: 'En preparación' },
  { key: 'calculando', label: 'Calculando' },
  { key: 'sugerido', label: 'Sugerido' },
  { key: 'en_ejecucion', label: 'En ejecución' },
  { key: 'finalizado', label: 'Finalizado' },
]

export function CarritoOptimizado() {
  const state = useApp()
  const dispatch = useDispatch()
  const { list, result, cartState, profile } = state

  // simulate the "Calculando…" step (RNF-01 feedback) then produce the result
  useEffect(() => {
    if (cartState !== 'calculando') return
    const t = setTimeout(() => {
      dispatch({ type: 'SET_RESULT', result: runOptimization(list, state) })
    }, 850)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartState])

  if (list.length === 0) {
    return (
      <div>
        <SectionTitle kicker="El motor" title="Carrito optimizado" />
        <EmptyState title="Primero armá tu lista">
          Sin productos no hay nada que optimizar.
        </EmptyState>
      </div>
    )
  }

  return (
    <div>
      <SectionTitle kicker="El motor" title="Carrito optimizado" />
      <Lifecycle current={cartState} />

      {cartState === 'en_preparacion' && (
        <ReadyPanel
          count={list.length}
          onOptimize={() => dispatch({ type: 'SET_CART_STATE', state: 'calculando' })}
          priority={profile.priority}
        />
      )}

      {cartState === 'calculando' && <Calculando />}

      {result && cartState !== 'en_preparacion' && cartState !== 'calculando' && (
        <Result />
      )}
    </div>
  )
}

function Lifecycle({ current }: { current: CartState }) {
  const idx = LIFECYCLE.findIndex((s) => s.key === current)
  return (
    <ol className="mb-6 flex flex-wrap gap-1.5 font-mono text-[11px]">
      {LIFECYCLE.map((s, i) => (
        <li
          key={s.key}
          className={`rounded-[3px] border-2 border-ink px-2 py-1 uppercase tracking-wide ${
            i === idx
              ? 'bg-oferta text-paper'
              : i < idx
                ? 'bg-ink text-paper'
                : 'bg-surface text-ink-soft'
          }`}
        >
          {s.label}
        </li>
      ))}
    </ol>
  )
}

function ReadyPanel({
  count,
  onOptimize,
  priority,
}: {
  count: number
  onOptimize: () => void
  priority: 'costo' | 'tiempo'
}) {
  return (
    <Card className="p-6 text-center">
      <p className="font-mono text-sm text-ink-soft">
        {count} producto(s) listos para optimizar
      </p>
      <p className="mx-auto mt-2 max-w-md text-ink-soft">
        Buscamos el precio más bajo de cada producto, aplicamos tus promos
        bancarias y decidimos si conviene comprar todo junto o dividir la compra
        sumando el costo de traslado.
      </p>
      <p className="mt-3">
        <Stamp className="text-ink-soft">Priorizás</Stamp>{' '}
        <Pill tone={priority === 'costo' ? 'oferta' : 'cielo'}>
          {priority === 'costo' ? 'Costo' : 'Tiempo'}
        </Pill>
      </p>
      <Button onClick={onOptimize} className="mt-5 text-base">
        Optimizar carrito →
      </Button>
    </Card>
  )
}

function Calculando() {
  return (
    <Card className="p-10 text-center">
      <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-[3px] border-ink border-t-oferta" />
      <p className="font-display text-2xl">Ratoneando precios…</p>
      <p className="mt-1 font-mono text-sm text-ink-soft">
        Comparando góndolas, aplicando promos y midiendo la ruta.
      </p>
    </Card>
  )
}

function Result() {
  const state = useApp()
  const dispatch = useDispatch()
  const { result, cartState, profile } = state
  if (!result) return null

  const dividido = result.recommended === 'dividido'
  const chosen = result.chosen

  function finalize() {
    if (!result) return
    const itemCount = result.chosen.branches.reduce(
      (s, b) => s + b.assignments.length,
      0,
    )
    dispatch({
      type: 'FINALIZE_CART',
      record: {
        id: `cart-${result.generatedAt}`,
        generatedAt: Date.now(),
        itemCount,
        totalReal: result.chosen.totalReal,
        savings: result.savings,
        strategy: result.recommended,
      },
    })
  }

  return (
    <div className="animate-rise space-y-6">
      {/* — Recommendation hero — */}
      <Ticket className="p-5" torn>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Stamp className="text-oferta">Recomendación</Stamp>
            <h3 className="mt-1 text-3xl">
              {dividido ? 'Conviene dividir la compra' : 'Mejor, todo en un local'}
            </h3>
            <p className="mt-1 max-w-xl text-sm text-ink-soft">
              {dividido
                ? `Dividiendo entre ${chosen.branches.length} locales ahorrás ${percent(
                    result.savingsPct,
                  )} sobre comprar todo en el más barato — supera tu umbral del ${profile.savingsThresholdPct}%.`
                : result.savingsPct < 5
                  ? `Dividir la compra ahorraría solo ${percent(
                      result.savingsPct,
                    )}: el costo de traslado se come el ahorro. Comprá todo junto.`
                  : `Dividir ahorraría ${percent(
                      result.savingsPct,
                    )}, por debajo de tu umbral del ${profile.savingsThresholdPct}%. Te conviene un solo viaje.`}
            </p>
          </div>
          <div className="text-right">
            <Stamp className="text-ink-soft">Costo total real</Stamp>
            <p className="tabular text-4xl font-black">{pesos(chosen.totalReal)}</p>
            {dividido && result.savings > 0 && (
              <p className="tabular text-sm font-bold text-verde">
                ahorrás {pesos(result.savings)}
              </p>
            )}
          </div>
        </div>
      </Ticket>

      {/* — Two options side by side — */}
      <div className="grid gap-4 md:grid-cols-2">
        <OptionCard
          title="Todo en un local"
          plan={result.consolidated}
          recommended={!dividido}
          singleStore
        />
        <OptionCard
          title="Dividir la compra"
          plan={result.split}
          recommended={dividido}
        />
      </div>

      {/* — Chosen plan breakdown — */}
      <div>
        <Stamp className="text-ink-soft">Tu plan de compra</Stamp>
        <div className="mt-2 grid gap-4 md:grid-cols-2">
          {chosen.branches.map((bp) => (
            <BranchPlanCard key={bp.branchId} plan={bp} />
          ))}
        </div>
      </div>

      {/* — Travel — RNF-04: time gets top billing — */}
      <Travel plan={chosen} mode={profile.transport} priority={profile.priority} />

      {/* — Promo explanations (why not) — */}
      {result.rejectedPromos.length > 0 && (
        <Card className="p-4">
          <Stamp className="text-ink-soft">Promos que no aplicaron</Stamp>
          <ul className="mt-2 space-y-1.5 text-sm">
            {result.rejectedPromos.map((r, i) => (
              <li key={i} className="flex gap-2">
                <span className="font-semibold">{r.bankName}:</span>
                <span className="text-ink-soft">{r.reason}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* — Missing products — */}
      {result.missing.length > 0 && (
        <Card className="p-4">
          <Stamp className="text-oferta">Sin precio vigente</Stamp>
          <ul className="mt-2 flex flex-wrap gap-2">
            {result.missing.map((m) => {
              const p = productById(m.productId)
              return (
                <li key={m.productId} className="tag px-2 py-1 text-sm">
                  {p?.emoji} {p?.name}
                  <span className="ml-2 text-ink-soft">
                    {m.reason === 'vencido' ? 'dato vencido' : 'sin datos'}
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="mt-2 text-xs text-ink-soft">
            Quedaron fuera del carrito. Un colaborador puede cargar su precio.
          </p>
        </Card>
      )}

      {/* — Degradation warnings (RNF-03) — */}
      {result.warnings.map((w, i) => (
        <Banner key={i}>{w}</Banner>
      ))}

      {/* — Lifecycle actions — */}
      <div className="flex flex-wrap items-center gap-3">
        {cartState === 'sugerido' && (
          <Button onClick={() => dispatch({ type: 'SET_CART_STATE', state: 'en_ejecucion' })}>
            Estoy yendo a comprar →
          </Button>
        )}
        {cartState === 'en_ejecucion' && (
          <Button variant="ink" onClick={finalize}>
            Finalizar compra ✓
          </Button>
        )}
        {cartState === 'finalizado' && (
          <div className="flex items-center gap-3">
            <Pill tone="verde">Compra finalizada</Pill>
            <Button
              variant="ghost"
              onClick={() => dispatch({ type: 'SET_CART_STATE', state: 'en_preparacion' })}
            >
              Nueva optimización
            </Button>
          </div>
        )}
        <Button
          variant="ghost"
          onClick={() => dispatch({ type: 'SET_CART_STATE', state: 'calculando' })}
        >
          Recalcular
        </Button>
      </div>
    </div>
  )
}

function OptionCard({
  title,
  plan,
  recommended,
  singleStore = false,
}: {
  title: string
  plan: PlanSummary
  recommended: boolean
  singleStore?: boolean
}) {
  const locales = singleStore ? 1 : plan.branches.length
  return (
    <Card
      raised={recommended}
      className={`p-4 ${recommended ? 'border-oferta' : 'opacity-90'}`}
    >
      <div className="flex items-center justify-between">
        <h4 className="font-display text-lg font-bold">{title}</h4>
        {recommended && <Pill tone="oferta">Recomendado</Pill>}
      </div>
      <p className="tabular mt-2 text-3xl font-black">{pesos(plan.totalReal)}</p>
      <p className="font-mono text-xs text-ink-soft">
        {locales} local(es) · {minutesLabel(plan.travel.minutes)}
      </p>
      <div className="mt-3 space-y-1 text-sm">
        <Leader label="Productos">{pesos(plan.productsCost)}</Leader>
        {plan.promoSavings > 0 && (
          <Leader label={<span className="text-verde">Promos bancarias</span>}>
            <span className="text-verde">− {pesos(plan.promoSavings)}</span>
          </Leader>
        )}
        <Leader label="Traslado">
          {plan.travel.cost > 0 ? `+ ${pesos(plan.travel.cost)}` : 'sin costo'}
        </Leader>
      </div>
    </Card>
  )
}

function BranchPlanCard({ plan }: { plan: PlanSummary['branches'][number] }) {
  const branch = branchById(plan.branchId)
  return (
    <Ticket className="p-4" torn>
      <div className="flex items-center justify-between border-b-2 border-dashed border-ink-faint pb-2">
        <div>
          <span className="font-semibold">{branch?.name}</span>
          <p className="font-mono text-xs text-ink-soft">{kmLabel(branch?.distanceKm ?? 0)}</p>
        </div>
      </div>
      <ul className="mt-2 space-y-1 text-sm">
        {plan.assignments.map((a) => {
          const p = productById(a.productId)
          return (
            <li key={a.productId}>
              <Leader
                label={
                  <span>
                    {p?.emoji} {p?.name}
                    {a.qty > 1 && <span className="text-ink-soft"> ×{a.qty}</span>}
                    {a.stale && <span className="ml-1 text-mostaza">⚠</span>}
                  </span>
                }
              >
                {pesos(a.lineTotal)}
              </Leader>
            </li>
          )
        })}
      </ul>
      <div className="mt-2 space-y-1 border-t-2 border-dashed border-ink-faint pt-2 text-sm">
        <Leader label="Subtotal">{pesos(plan.subtotal)}</Leader>
        {plan.appliedPromos.map((promo) => (
          <div key={promo.promotionId}>
            <Leader label={<span className="text-verde">{promo.bankName}</span>}>
              <span className="text-verde">− {pesos(promo.discount)}</span>
            </Leader>
            <p className="text-[11px] text-ink-soft">{promo.label} · {promo.reason}</p>
          </div>
        ))}
        <Leader label={<span className="font-bold">A pagar acá</span>}>
          <span className="font-bold">{pesos(plan.afterPromo)}</span>
        </Leader>
      </div>
    </Ticket>
  )
}

function Travel({
  plan,
  mode,
  priority,
}: {
  plan: PlanSummary
  mode: PlanSummary['travel']['mode']
  priority: 'costo' | 'tiempo'
}) {
  const t = plan.travel
  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Stamp className="text-ink-soft">Traslado · {transportLabel(mode)}</Stamp>
          <div className="mt-1 flex items-end gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase text-ink-soft">Tiempo</p>
              <p className="font-display text-3xl font-black">{minutesLabel(t.minutes)}</p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase text-ink-soft">Distancia</p>
              <p className="tabular text-2xl">{kmLabel(t.distanceKm)}</p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase text-ink-soft">Costo</p>
              <p className="tabular text-2xl">
                {t.cost > 0 ? pesos(t.cost) : '$ 0'}
              </p>
            </div>
          </div>
        </div>
        <Pill tone={priority === 'tiempo' ? 'cielo' : 'oferta'}>
          Priorizás {priority === 'tiempo' ? 'tiempo' : 'costo'}
        </Pill>
      </div>
      {t.approximate && (
        <p className="mt-2 text-xs text-ink-soft">
          * Estimación aproximada (Google Maps no disponible).
        </p>
      )}
    </Card>
  )
}
