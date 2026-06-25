import type { FuelType, Priority, TransportMode, Zona } from '../../domain/types'
import { useApp, useDispatch } from '../../store/AppStore'
import { banks, cards } from '../../data/banks'
import { transportLabel } from '../../domain/travel'
import { Button, Card, Field, Pill, SectionTitle, Select, Input, Stamp } from '../../components/ui'

const ZONAS: { id: Zona; label: string }[] = [
  { id: 'caba-centro', label: 'CABA Centro' },
  { id: 'caba-norte', label: 'CABA Norte' },
  { id: 'gba-norte', label: 'GBA Norte' },
]

const TRANSPORTS: TransportMode[] = ['auto', 'transporte_publico', 'a_pie', 'bici']

export function MiPerfil() {
  const { profile } = useApp()
  const dispatch = useDispatch()
  const set = (patch: Partial<typeof profile>) =>
    dispatch({ type: 'UPDATE_PROFILE', patch })

  const toggleCard = (id: string) => {
    const has = profile.cardIds.includes(id)
    set({
      cardIds: has
        ? profile.cardIds.filter((c) => c !== id)
        : [...profile.cardIds, id],
    })
  }

  return (
    <div>
      <SectionTitle kicker="Tus datos" title="Mi perfil de compra" />
      <p className="mb-5 max-w-xl text-sm text-ink-soft">
        Estos datos alimentan la precisión de tus recomendaciones. Solo guardamos
        el <strong>tipo</strong> de tarjeta para identificar promos — nunca números.
      </p>

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="space-y-4 p-4">
          <Field label="Zona de compra">
            <Select value={profile.zona} onChange={(e) => set({ zona: e.target.value as Zona })}>
              {ZONAS.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Medio de transporte">
            <Select
              value={profile.transport}
              onChange={(e) => set({ transport: e.target.value as TransportMode })}
            >
              {TRANSPORTS.map((t) => (
                <option key={t} value={t}>
                  {transportLabel(t)}
                </option>
              ))}
            </Select>
          </Field>

          {profile.transport === 'auto' && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Nafta">
                <Select
                  value={profile.fuelType}
                  onChange={(e) => set({ fuelType: e.target.value as FuelType })}
                >
                  <option value="nafta_super">Súper</option>
                  <option value="nafta_premium">Premium</option>
                </Select>
              </Field>
              <Field label="Consumo (L/100km)">
                <Input
                  type="number"
                  step="0.5"
                  min="3"
                  value={profile.consumption}
                  onChange={(e) => set({ consumption: Number(e.target.value) })}
                />
              </Field>
            </div>
          )}
        </Card>

        <Card className="space-y-4 p-4">
          <div>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink-soft">
              Priorizar al optimizar
            </span>
            <div className="flex gap-2">
              {(['costo', 'tiempo'] as Priority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => set({ priority: p })}
                  className={`flex-1 rounded-xl border border-ink-faint px-3 py-2 text-sm font-semibold capitalize ${
                    profile.priority === p ? 'bg-ink text-paper' : 'bg-surface'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <p className="mt-1 text-xs text-ink-soft">
              {profile.priority === 'tiempo'
                ? 'Evitamos rutas largas aunque ahorren algo de plata.'
                : 'Buscamos el menor costo total, aunque sume un viaje más.'}
            </p>
          </div>

          <div>
            <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-ink-soft">
              Umbral para dividir la compra: {profile.savingsThresholdPct}%
            </span>
            <input
              type="range"
              min="5"
              max="30"
              value={profile.savingsThresholdPct}
              onChange={(e) => set({ savingsThresholdPct: Number(e.target.value) })}
              className="w-full accent-[var(--color-oferta)]"
            />
            <p className="mt-1 text-xs text-ink-soft">
              Dividimos solo si el ahorro supera este porcentaje.
            </p>
          </div>
        </Card>
      </div>

      <Card className="mt-5 p-4">
        <Stamp className="text-ink-soft">Tus tarjetas (para las promos)</Stamp>
        <div className="mt-3 flex flex-wrap gap-2">
          {cards.map((c) => {
            const bank = banks.find((b) => b.id === c.bankId)
            const on = profile.cardIds.includes(c.id)
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleCard(c.id)}
                className={`inline-flex items-center gap-2 rounded-xl border border-ink-faint px-3 py-1.5 text-sm font-semibold ${
                  on ? 'bg-ink text-paper' : 'bg-surface'
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border border-ink"
                  style={{ background: bank?.color }}
                />
                {c.name}
                <span className="text-xs opacity-70">({c.kind})</span>
              </button>
            )
          })}
        </div>
      </Card>

      <div className="mt-6 flex items-center gap-3">
        <Pill tone="soft">Derecho al olvido</Pill>
        <Button
          variant="ghost"
          onClick={() => {
            if (confirm('¿Borrar tu perfil y tu historial de ahorro?')) {
              dispatch({ type: 'FORGET_ME' })
            }
          }}
        >
          Olvidar mis datos
        </Button>
      </div>
    </div>
  )
}
