import { useState } from 'react'
import type { PriceEntry } from '../../domain/types'
import { productById } from '../../data/catalog'
import { branchById } from '../../data/branches'
import { collaboratorById } from '../../data/collaborators'
import { useApp, useDispatch } from '../../store/AppStore'
import { freshnessLabel } from '../../domain/freshness'
import { nowMs } from '../../domain/clock'
import { pesos } from '../../domain/money'
import { Tabs } from '../../components/layout/AppShell'
import {
  Banner,
  Button,
  Card,
  EmptyState,
  Pill,
  SectionTitle,
  Stamp,
  Toggle,
} from '../../components/ui'

const APPROVE_POINTS = 50

type View = 'cola' | 'colaboradores' | 'integraciones'

export function AdminApp() {
  const { prices } = useApp()
  const [view, setView] = useState<View>('cola')
  const pending = prices.filter((p) => p.status === 'pending')

  return (
    <div>
      <Tabs
        active={view}
        onChange={(k) => setView(k as View)}
        items={[
          { key: 'cola', label: 'Cola de validación', badge: pending.length },
          { key: 'colaboradores', label: 'Colaboradores' },
          { key: 'integraciones', label: 'Integraciones' },
        ]}
      />
      {view === 'cola' && <ColaValidacion pending={pending} />}
      {view === 'colaboradores' && <Colaboradores />}
      {view === 'integraciones' && <Integraciones />}
    </div>
  )
}

function ColaValidacion({ pending }: { pending: PriceEntry[] }) {
  const { prices } = useApp()
  const dispatch = useDispatch()
  const now = nowMs()

  function reference(e: PriceEntry): number | undefined {
    const approved = prices
      .filter((p) => p.productId === e.productId && p.branchId === e.branchId && p.status === 'approved')
      .sort((a, b) => b.capturedAt - a.capturedAt)
    return approved[0]?.price
  }

  return (
    <div>
      <SectionTitle kicker="Calidad del dato" title="Cola de validación" />
      {pending.length === 0 ? (
        <EmptyState title="No hay aportes pendientes">
          Cuando un colaborador cargue un precio, aparece acá para revisar.
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {pending.map((e) => {
            const p = productById(e.productId)
            const b = branchById(e.branchId)
            const col = e.contributorId ? collaboratorById(e.contributorId) : undefined
            const ref = reference(e)
            const diff = ref ? ((e.price - ref) / ref) * 100 : undefined
            return (
              <li key={e.id} className="card p-4">
                <div className="flex flex-wrap items-center gap-4">
                  {/* mock evidence */}
                  <div className="grid h-20 w-20 shrink-0 place-items-center rounded-xl border border-ink-faint bg-paper-deep text-center">
                    <span className="text-3xl">{p?.emoji}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {p?.name} · {p?.brand} {p?.size}
                    </p>
                    <p className="text-sm text-ink-soft">{b?.name}</p>
                    <p className="mt-1 font-mono text-xs text-ink-soft">
                      📎 {e.evidence} · por {col?.name ?? 'anónimo'} ·{' '}
                      {freshnessLabel(e.capturedAt, now)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="tabular text-2xl font-black">{pesos(e.price)}</p>
                    {ref != null ? (
                      <p className="font-mono text-xs text-ink-soft">
                        ref. {pesos(ref)}{' '}
                        {diff != null && (
                          <span className={diff <= 0 ? 'text-verde' : 'text-oferta'}>
                            ({diff > 0 ? '+' : ''}
                            {diff.toFixed(0)}%)
                          </span>
                        )}
                      </p>
                    ) : (
                      <p className="font-mono text-xs text-ink-soft">sin referencia</p>
                    )}
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button
                    variant="ink"
                    onClick={() =>
                      dispatch({
                        type: 'APPROVE_PRICE',
                        id: e.id,
                        collaboratorId: e.contributorId,
                        points: APPROVE_POINTS,
                      })
                    }
                  >
                    Aprobar ✓
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => dispatch({ type: 'REJECT_PRICE', id: e.id })}
                  >
                    Rechazar ✕
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <p className="mt-4 font-mono text-xs text-ink-soft">
        Solo los precios aprobados entran a la optimización (RN-12). Aprobar suma{' '}
        {APPROVE_POINTS} puntos al colaborador.
      </p>
    </div>
  )
}

function Colaboradores() {
  const { collaborators } = useApp()
  const dispatch = useDispatch()
  return (
    <div>
      <SectionTitle kicker="Gestión" title="Colaboradores" />
      <ul className="space-y-2">
        {collaborators.map((c) => (
          <li key={c.id} className="card flex flex-wrap items-center gap-3 p-3">
            <div className="flex-1">
              <p className="font-semibold">
                {c.name}{' '}
                {c.status === 'baneado' && <Pill tone="oferta">Dado de baja</Pill>}
              </p>
              <p className="font-mono text-xs text-ink-soft">
                {c.contributions} aportes · {c.points} puntos
              </p>
            </div>
            {c.status === 'activo' ? (
              <Button
                variant="ghost"
                onClick={() => {
                  if (confirm(`¿Dar de baja a ${c.name} por datos maliciosos?`))
                    dispatch({ type: 'SET_COLLABORATOR_STATUS', id: c.id, status: 'baneado' })
                }}
              >
                Dar de baja
              </Button>
            ) : (
              <Button
                variant="ghost"
                onClick={() => dispatch({ type: 'SET_COLLABORATOR_STATUS', id: c.id, status: 'activo' })}
              >
                Reactivar
              </Button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

const LOGS: Record<'maps' | 'banks', string[]> = {
  maps: [
    'OK · ruta multipunto resuelta en 240 ms',
    'OK · 1.204 consultas en las últimas 24 h',
    'WARN · pico de latencia 1,8 s a las 13:02',
  ],
  banks: [
    'OK · 5 promos vigentes sincronizadas',
    'WARN · Santander respondió en 2,1 s',
    'OK · última sincronización hace 4 min',
  ],
}

function Integraciones() {
  const { integrations } = useApp()
  const dispatch = useDispatch()
  return (
    <div>
      <SectionTitle kicker="Servicios externos" title="Integraciones" />
      <Banner tone="cielo">
        Al desactivar una integración, el carrito del Ahorrista se degrada de
        forma controlada (RNF-03): sin Maps usa una estimación de traslado; sin
        bancos no aplica promociones.
      </Banner>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <IntegrationCard
          name="Google Maps"
          desc="Rutas, distancias y tiempos de traslado."
          on={integrations.maps}
          logs={LOGS.maps}
          onToggle={() => dispatch({ type: 'TOGGLE_INTEGRATION', key: 'maps' })}
        />
        <IntegrationCard
          name="Promociones bancarias"
          desc="Promos vigentes por tarjeta, día y tope."
          on={integrations.banks}
          logs={LOGS.banks}
          onToggle={() => dispatch({ type: 'TOGGLE_INTEGRATION', key: 'banks' })}
        />
      </div>
    </div>
  )
}

function IntegrationCard({
  name,
  desc,
  on,
  logs,
  onToggle,
}: {
  name: string
  desc: string
  on: boolean
  logs: string[]
  onToggle: () => void
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl">{name}</h3>
          <p className="text-sm text-ink-soft">{desc}</p>
        </div>
        <Toggle checked={on} onChange={onToggle} />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <Pill tone={on ? 'verde' : 'oferta'}>{on ? 'Activa' : 'Desactivada'}</Pill>
      </div>
      <div className="mt-3">
        <Stamp className="text-ink-soft">Logs recientes</Stamp>
        <ul className="mt-1 space-y-1 font-mono text-xs text-ink-soft">
          {(on ? logs : ['ERROR · integración desactivada por el administrador']).map((l, i) => (
            <li key={i} className={l.startsWith('ERROR') ? 'text-oferta' : l.startsWith('WARN') ? 'text-mostaza' : ''}>
              {l}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}
