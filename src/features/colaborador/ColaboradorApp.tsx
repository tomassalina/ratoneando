import { useState } from 'react'
import type { PriceEntry } from '../../domain/types'
import { catalog, productById } from '../../data/catalog'
import { branches, branchById } from '../../data/branches'
import { collaboratorById } from '../../data/collaborators'
import { useApp, useDispatch } from '../../store/AppStore'
import { freshnessLabel } from '../../domain/freshness'
import { nowMs, uid } from '../../domain/clock'
import { pesos } from '../../domain/money'
import { Tabs } from '../../components/layout/AppShell'
import {
  Banner,
  Button,
  EmptyState,
  Field,
  Input,
  Pill,
  SectionTitle,
  Select,
  Stamp,
} from '../../components/ui'

// In this demo the logged-in collaborator is a fixed identity.
const CURRENT = 'col-1'

type View = 'cargar' | 'aportes' | 'ranking' | 'canjear'

export function ColaboradorApp() {
  const { prices } = useApp()
  const [view, setView] = useState<View>('cargar')
  const mine = prices.filter((p) => p.contributorId === CURRENT)
  const pendingMine = mine.filter((p) => p.status === 'pending').length

  return (
    <div>
      <Tabs
        active={view}
        onChange={(k) => setView(k as View)}
        items={[
          { key: 'cargar', label: 'Cargar precio' },
          { key: 'aportes', label: 'Mis aportes', badge: pendingMine },
          { key: 'ranking', label: 'Ranking' },
          { key: 'canjear', label: 'Canjear puntos' },
        ]}
      />
      {view === 'cargar' && <CargarPrecio />}
      {view === 'aportes' && <MisAportes entries={mine} />}
      {view === 'ranking' && <Ranking />}
      {view === 'canjear' && <Canjear />}
    </div>
  )
}

function CargarPrecio() {
  const { prices } = useApp()
  const dispatch = useDispatch()
  const [productId, setProductId] = useState('')
  const [branchId, setBranchId] = useState('')
  const [price, setPrice] = useState('')
  const [evidence, setEvidence] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  const priceNum = Number(price)
  const duplicate =
    productId &&
    branchId &&
    prices.some(
      (p) =>
        p.productId === productId &&
        p.branchId === branchId &&
        p.status === 'pending' &&
        p.contributorId === CURRENT,
    )

  function submit() {
    setError('')
    if (!productId || !branchId) return setError('Elegí producto y sucursal.')
    if (!priceNum || priceNum <= 0) return setError('Ingresá un precio válido.')
    if (!evidence) return setError('Adjuntá una foto del ticket o la góndola (flujo 2a).')
    if (duplicate) return setError('Ya cargaste un aporte pendiente para este producto y sucursal (flujo 3a).')

    const entry: PriceEntry = {
      id: uid('new'),
      productId,
      branchId,
      price: priceNum,
      capturedAt: nowMs(),
      status: 'pending',
      source: 'colaborador',
      contributorId: CURRENT,
      evidence,
    }
    dispatch({ type: 'ADD_CONTRIBUTION', entry })
    setDone(true)
    setProductId('')
    setBranchId('')
    setPrice('')
    setEvidence(null)
  }

  return (
    <div className="card animate-rise p-5 sm:p-6">
      <h2 className="mb-5 text-center text-2xl text-green-deep">Aportar precio</h2>

      {done ? (
        <Banner tone="cielo">
          ¡Aporte recibido! Queda <strong>pendiente de validación</strong>. Cuando
          un administrador lo apruebe, sumás puntos.
        </Banner>
      ) : null}

      {/* camera viewfinder mock */}
      <button
        type="button"
        onClick={() => setEvidence(uid('foto') + '.jpg')}
        className="relative grid h-44 w-full place-items-center overflow-hidden rounded-[20px] bg-green-deep text-white"
      >
        <span className="pointer-events-none absolute left-3 top-3 h-5 w-5 rounded-tl-lg border-l-2 border-t-2 border-white/70" />
        <span className="pointer-events-none absolute right-3 top-3 h-5 w-5 rounded-tr-lg border-r-2 border-t-2 border-white/70" />
        <span className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 rounded-bl-lg border-b-2 border-l-2 border-white/70" />
        <span className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 rounded-br-lg border-b-2 border-r-2 border-white/70" />
        {evidence ? (
          <span className="text-sm font-semibold">📸 Foto capturada ✓</span>
        ) : (
          <>
            <span className="rounded-md bg-white px-3 py-1 text-sm font-bold text-ink">
              {price ? `$${price}` : '$0.00'}
            </span>
            <span className="mt-3 grid h-12 w-12 place-items-center rounded-full bg-white text-green text-xl">
              📷
            </span>
          </>
        )}
      </button>

      <div className="mt-5 space-y-3">
        <Field label="Producto">
          <Select value={productId} onChange={(e) => { setProductId(e.target.value); setDone(false) }}>
            <option value="">Elegí un producto…</option>
            {catalog.map((p) => (
              <option key={p.id} value={p.id}>
                {p.emoji} {p.name} · {p.brand} {p.size}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Sucursal">
          <Select value={branchId} onChange={(e) => setBranchId(e.target.value)}>
            <option value="">Elegí una sucursal…</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Precio visto en góndola" hint="En pesos, sin centavos.">
          <Input
            type="number"
            inputMode="numeric"
            placeholder="1090"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </Field>
      </div>

      {error && <p className="mt-3 text-center text-sm font-semibold text-coral">{error}</p>}

      <div className="mt-5 flex justify-center">
        <span className="pill bg-green-soft text-green-deep gap-1">
          <span className="text-amber">★</span> +10 puntos al validarse
        </span>
      </div>

      <button type="button" onClick={submit} className="btn btn-primary mt-4 w-full py-3.5 text-base">
        Confirmar
      </button>
    </div>
  )
}

function MisAportes({ entries }: { entries: PriceEntry[] }) {
  const me = collaboratorById(CURRENT)
  const now = nowMs()
  return (
    <div>
      <SectionTitle kicker="Tu historial" title="Mis aportes">
        <div className="text-right">
          <Stamp className="text-ink-soft">Puntos</Stamp>
          <p className="tabular text-2xl font-black text-mostaza">{me?.points ?? 0}</p>
        </div>
      </SectionTitle>

      {entries.length === 0 ? (
        <EmptyState title="Todavía no cargaste precios">
          Cargá tu primer aporte y empezá a sumar puntos.
        </EmptyState>
      ) : (
        <ul className="space-y-2">
          {entries.map((e) => {
            const p = productById(e.productId)
            const b = branchById(e.branchId)
            return (
              <li key={e.id} className="card flex items-center gap-3 p-3">
                <span className="text-2xl">{p?.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{p?.name}</p>
                  <p className="text-xs text-ink-soft">
                    {b?.name} · {freshnessLabel(e.capturedAt, now)}
                  </p>
                </div>
                <p className="tabular font-bold">{pesos(e.price)}</p>
                <StatusPill status={e.status} />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function StatusPill({ status }: { status: PriceEntry['status'] }) {
  if (status === 'approved') return <Pill tone="verde">Aprobado</Pill>
  if (status === 'rejected') return <Pill tone="oferta">Rechazado</Pill>
  return <Pill tone="mostaza">Pendiente</Pill>
}

function Ranking() {
  const { collaborators } = useApp()
  const ranked = [...collaborators]
    .filter((c) => c.status === 'activo')
    .sort((a, b) => b.points - a.points)
  return (
    <div>
      <SectionTitle kicker="La comunidad" title="Ranking de colaboradores" />
      <ul className="space-y-2">
        {ranked.map((c, i) => (
          <li
            key={c.id}
            className={`card flex items-center gap-3 p-3 ${c.id === CURRENT ? 'border-oferta' : ''}`}
          >
            <span className="font-display text-2xl font-black w-8 text-center">{i + 1}</span>
            <div className="flex-1">
              <p className="font-semibold">
                {c.name} {c.id === CURRENT && <span className="text-oferta">(vos)</span>}
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {c.badges.map((b) => (
                  <Pill key={b} tone="soft">{b}</Pill>
                ))}
              </div>
            </div>
            <p className="tabular text-xl font-black text-mostaza">{c.points}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

const REWARDS = [
  { id: 'r1', name: '1 mes de Ratoneando Premium', cost: 1500 },
  { id: 'r2', name: 'Sorteo mensual de gift card', cost: 800 },
  { id: 'r3', name: 'Badge dorado “Cazador experto”', cost: 500 },
]

function Canjear() {
  const me = collaboratorById(CURRENT)
  const [redeemed, setRedeemed] = useState<string[]>([])
  const points = me?.points ?? 0
  return (
    <div>
      <SectionTitle kicker="Tus beneficios" title="Canjear puntos">
        <div className="text-right">
          <Stamp className="text-ink-soft">Disponibles</Stamp>
          <p className="tabular text-2xl font-black text-mostaza">{points}</p>
        </div>
      </SectionTitle>
      <ul className="space-y-2">
        {REWARDS.map((r) => {
          const can = points >= r.cost && !redeemed.includes(r.id)
          return (
            <li key={r.id} className="card flex items-center gap-3 p-4">
              <div className="flex-1">
                <p className="font-semibold">{r.name}</p>
                <p className="tabular text-sm text-ink-soft">{r.cost} puntos</p>
              </div>
              {redeemed.includes(r.id) ? (
                <Pill tone="verde">Canjeado</Pill>
              ) : (
                <Button
                  variant={can ? 'ink' : 'ghost'}
                  disabled={!can}
                  onClick={() => setRedeemed((x) => [...x, r.id])}
                >
                  Canjear
                </Button>
              )}
            </li>
          )
        })}
      </ul>
      <p className="mt-3 font-mono text-xs text-ink-soft">
        Demo: el canje es ilustrativo y no descuenta puntos del ranking.
      </p>
    </div>
  )
}
