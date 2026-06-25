import { useState } from 'react'
import type { Promotion, Weekday } from '../../domain/types'
import { banks, cards } from '../../data/banks'
import { useApp, useDispatch } from '../../store/AppStore'
import { pesos } from '../../domain/money'
import { nowMs, uid } from '../../domain/clock'
import { Tabs } from '../../components/layout/AppShell'
import {
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Pill,
  SectionTitle,
  Select,
  Stamp,
  Toggle,
} from '../../components/ui'

// In this demo the logged-in bank is fixed.
const CURRENT_BANK = 'galicia'
const DAY_LABELS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

type View = 'promos' | 'metricas'

export function BancoApp() {
  const { promotions } = useApp()
  const [view, setView] = useState<View>('promos')
  const mine = promotions.filter((p) => p.bankId === CURRENT_BANK)
  const bank = banks.find((b) => b.id === CURRENT_BANK)

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <span className="h-4 w-4 rounded-full border border-ink-faint" style={{ background: bank?.color }} />
        <span className="font-display text-lg font-bold">{bank?.name}</span>
      </div>
      <Tabs
        active={view}
        onChange={(k) => setView(k as View)}
        items={[
          { key: 'promos', label: 'Mis promociones', badge: mine.length },
          { key: 'metricas', label: 'Métricas de uso' },
        ]}
      />
      {view === 'promos' && <Promos mine={mine} />}
      {view === 'metricas' && <Metricas mine={mine} />}
    </div>
  )
}

function Promos({ mine }: { mine: Promotion[] }) {
  const dispatch = useDispatch()
  const myCards = cards.filter((c) => c.bankId === CURRENT_BANK)
  const [form, setForm] = useState(blankForm(myCards[0]?.id ?? ''))

  function addPromo() {
    if (!form.label || !form.cardId || form.days.length === 0) return
    const promo: Promotion = {
      id: uid('promo'),
      bankId: CURRENT_BANK,
      cardId: form.cardId,
      label: form.label,
      discountPct: Number(form.discountPct) || 0,
      days: form.days,
      minAmount: Number(form.minAmount) || 0,
      cap: Number(form.cap) || 0,
      validUntil: nowMs() + 30 * 24 * 60 * 60 * 1000,
      exclusiveGroup: 'supermercado',
      active: true,
    }
    dispatch({ type: 'SAVE_PROMO', promo })
    setForm(blankForm(myCards[0]?.id ?? ''))
  }

  return (
    <div>
      <SectionTitle kicker="Tus campañas" title="Gestionar promociones" />

      {mine.length === 0 ? (
        <EmptyState title="No tenés promociones cargadas">
          Creá tu primera promo abajo.
        </EmptyState>
      ) : (
        <ul className="space-y-2">
          {mine.map((p) => {
            const card = cards.find((c) => c.id === p.cardId)
            return (
              <li key={p.id} className="card flex flex-wrap items-center gap-3 p-3">
                <div className="flex-1">
                  <p className="font-semibold">{p.label}</p>
                  <p className="font-mono text-xs text-ink-soft">
                    {card?.name} · {p.discountPct}% · tope {pesos(p.cap)} · mín {pesos(p.minAmount)} ·{' '}
                    {p.days.map((d) => DAY_LABELS[d]).join(' ')}
                  </p>
                </div>
                <Toggle checked={p.active} onChange={() => dispatch({ type: 'TOGGLE_PROMO', id: p.id })} />
                <Button variant="ghost" onClick={() => dispatch({ type: 'REMOVE_PROMO', id: p.id })}>
                  Eliminar
                </Button>
              </li>
            )
          })}
        </ul>
      )}

      <Card className="mt-5 p-4">
        <Stamp className="text-oferta">Nueva promoción</Stamp>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Field label="Nombre de la promo">
            <Input
              placeholder="20% en supermercados los martes"
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
            />
          </Field>
          <Field label="Tarjeta">
            <Select value={form.cardId} onChange={(e) => setForm({ ...form, cardId: e.target.value })}>
              {myCards.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.kind})
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Descuento %">
            <Input type="number" value={form.discountPct} onChange={(e) => setForm({ ...form, discountPct: e.target.value })} />
          </Field>
          <Field label="Tope ($)">
            <Input type="number" value={form.cap} onChange={(e) => setForm({ ...form, cap: e.target.value })} />
          </Field>
          <Field label="Monto mínimo ($)">
            <Input type="number" value={form.minAmount} onChange={(e) => setForm({ ...form, minAmount: e.target.value })} />
          </Field>
          <div>
            <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-ink-soft">Días</span>
            <div className="flex flex-wrap gap-1">
              {DAY_LABELS.map((d, i) => {
                const on = form.days.includes(i as Weekday)
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        days: on
                          ? form.days.filter((x) => x !== i)
                          : [...form.days, i as Weekday],
                      })
                    }
                    className={`h-9 w-9 rounded-xl border border-ink-faint text-xs font-bold ${on ? 'bg-ink text-paper' : 'bg-surface'}`}
                  >
                    {d}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
        <Button onClick={addPromo} className="mt-4">
          + Crear promoción
        </Button>
      </Card>
    </div>
  )
}

function blankForm(cardId: string) {
  return {
    label: '',
    cardId,
    discountPct: '20',
    cap: '5000',
    minAmount: '0',
    days: [] as Weekday[],
  }
}

function Metricas({ mine }: { mine: Promotion[] }) {
  // Deterministic, plausible usage metrics derived from each promo id.
  function metricsFor(id: string) {
    let h = 0
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0
    const apps = 200 + (h % 1800)
    const savings = apps * (120 + (h % 260))
    const segment = ['25-34', '35-44', '18-24', '45-54'][h % 4]
    return { apps, savings, segment }
  }

  const totals = mine.reduce(
    (acc, p) => {
      const m = metricsFor(p.id)
      acc.apps += m.apps
      acc.savings += m.savings
      return acc
    },
    { apps: 0, savings: 0 },
  )

  return (
    <div>
      <SectionTitle kicker="ROI de campañas" title="Métricas de uso" />
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <Card className="p-4">
          <Stamp className="text-ink-soft">Aplicaciones totales</Stamp>
          <p className="tabular mt-1 text-3xl font-black">{totals.apps.toLocaleString('es-AR')}</p>
        </Card>
        <Card className="p-4">
          <Stamp className="text-ink-soft">Ahorro derivado a clientes</Stamp>
          <p className="tabular mt-1 text-3xl font-black text-verde">{pesos(totals.savings)}</p>
        </Card>
      </div>
      <ul className="space-y-2">
        {mine.map((p) => {
          const m = metricsFor(p.id)
          return (
            <li key={p.id} className="card flex flex-wrap items-center gap-3 p-3">
              <div className="flex-1">
                <p className="font-semibold">{p.label}</p>
                <p className="font-mono text-xs text-ink-soft">
                  Segmento más activo: {m.segment} años
                </p>
              </div>
              <div className="text-right">
                <p className="tabular font-bold">{m.apps.toLocaleString('es-AR')} usos</p>
                <p className="tabular text-xs text-verde">{pesos(m.savings)} ahorrados</p>
              </div>
              {!p.active && <Pill tone="soft">Inactiva</Pill>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
