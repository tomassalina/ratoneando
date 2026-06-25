import { useApp } from '../../store/AppStore'
import { pesos, percent } from '../../domain/money'
import { Card, EmptyState, Pill, SectionTitle, Stamp } from '../../components/ui'

export function MiAhorro() {
  const { savings } = useApp()
  const total = savings.reduce((s, r) => s + r.savings, 0)
  const spent = savings.reduce((s, r) => s + r.totalReal, 0)
  const avgPct = spent > 0 ? (total / (spent + total)) * 100 : 0

  return (
    <div>
      <SectionTitle kicker="La cuenta" title="Mi ahorro acumulado" />

      {savings.length === 0 ? (
        <EmptyState title="Todavía no finalizaste ninguna compra">
          Cuando optimices y finalices un carrito, vas a ver acá cuánto te ayudó
          a ahorrar Ratoneando.
        </EmptyState>
      ) : (
        <>
          <div className="mb-5 grid gap-3 sm:grid-cols-3">
            <Stat kicker="Ahorro total" value={pesos(total)} tone="verde" />
            <Stat kicker="Carritos finalizados" value={String(savings.length)} />
            <Stat kicker="Ahorro promedio" value={percent(avgPct)} />
          </div>

          <ul className="space-y-2">
            {savings.map((r) => (
              <li key={r.id} className="card flex items-center gap-3 p-3">
                <div className="flex-1">
                  <p className="font-semibold">
                    {new Date(r.generatedAt).toLocaleDateString('es-AR', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                  <p className="text-xs text-ink-soft">{r.itemCount} producto(s)</p>
                </div>
                <Pill tone={r.strategy === 'dividido' ? 'cielo' : 'soft'}>
                  {r.strategy === 'dividido' ? 'Dividido' : 'Un local'}
                </Pill>
                <div className="text-right">
                  <p className="tabular font-bold">{pesos(r.totalReal)}</p>
                  <p className="tabular text-xs font-bold text-verde">
                    − {pesos(r.savings)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function Stat({
  kicker,
  value,
  tone = 'ink',
}: {
  kicker: string
  value: string
  tone?: 'ink' | 'verde'
}) {
  return (
    <Card className="p-4">
      <Stamp className="text-ink-soft">{kicker}</Stamp>
      <p className={`tabular mt-1 text-3xl font-black ${tone === 'verde' ? 'text-verde' : ''}`}>
        {value}
      </p>
    </Card>
  )
}
