import { gasStations } from '../../data/collaborators'
import { pesos } from '../../domain/money'
import { Card, Pill, SectionTitle, Stamp } from '../../components/ui'

// In this demo the logged-in station is fixed.
const CURRENT = 'ypf-centro'

export function EstacionApp() {
  const station = gasStations.find((s) => s.id === CURRENT)!
  // Deterministic, plausible visibility metrics.
  const included = 3120
  const ranking = 2

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <span className="grid h-6 w-6 place-items-center rounded-xl border border-ink-faint bg-cielo text-[10px] font-bold text-paper">
          ⛽
        </span>
        <span className="font-display text-lg font-bold">{station.name}</span>
      </div>
      <SectionTitle kicker="Tránsito sugerido" title="Tus métricas de visibilidad" />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <Stamp className="text-ink-soft">Incluida en rutas</Stamp>
          <p className="tabular mt-1 text-3xl font-black">{included.toLocaleString('es-AR')}</p>
          <p className="font-mono text-xs text-ink-soft">trayectos este mes</p>
        </Card>
        <Card className="p-4">
          <Stamp className="text-ink-soft">Ranking de zona</Stamp>
          <p className="tabular mt-1 text-3xl font-black">#{ranking}</p>
          <p className="font-mono text-xs text-ink-soft">de {gasStations.length} estaciones</p>
        </Card>
        <Card className="p-4">
          <Stamp className="text-ink-soft">Cuota de tránsito</Stamp>
          <p className="tabular mt-1 text-3xl font-black text-verde">38%</p>
        </Card>
      </div>

      <Card className="p-4">
        <Stamp className="text-ink-soft">Precios que aportás al cálculo de traslado</Stamp>
        <ul className="mt-2 space-y-1.5">
          <li className="flex items-baseline">
            <span>Nafta súper</span>
            <span className="leader" />
            <span className="tabular">{pesos(station.prices.nafta_super)}</span>
          </li>
          <li className="flex items-baseline">
            <span>Nafta premium</span>
            <span className="leader" />
            <span className="tabular">{pesos(station.prices.nafta_premium)}</span>
          </li>
        </ul>
        <p className="mt-3 font-mono text-xs text-ink-soft">
          Estos precios alimentan el costo de traslado en auto del Ahorrista (CU-12).
        </p>
      </Card>

      <div className="mt-4">
        <Pill tone="soft">Versión 2 · vista ilustrativa</Pill>
      </div>
    </div>
  )
}
