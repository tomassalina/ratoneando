import { catalog, productById } from '../../data/catalog'
import { branches, branchById, supermarketById } from '../../data/branches'
import { useApp } from '../../store/AppStore'
import { RADIUS_KM } from '../../store/selectors'
import { isVigente } from '../../domain/freshness'
import { nowMs } from '../../domain/clock'
import { pesos, percent } from '../../domain/money'
import { Card, ChainBadge, Pill, SectionTitle, Stamp } from '../../components/ui'

// In this demo the logged-in supermarket is fixed.
const CURRENT_SM = 'coto'

interface Row {
  productId: string
  own?: number
  rivalPrice?: number
  rivalChain?: string
  wins: boolean
  gapPct?: number
}

export function SupermercadoApp() {
  const { prices } = useApp()
  const sm = supermarketById(CURRENT_SM)
  const now = nowMs()
  const nearby = new Set(branches.filter((b) => b.distanceKm <= RADIUS_KM).map((b) => b.id))

  const rows: Row[] = catalog.map((product) => {
    let own: number | undefined
    let rivalPrice: number | undefined
    let rivalChain: string | undefined
    for (const p of prices) {
      if (p.productId !== product.id || p.status !== 'approved') continue
      if (!nearby.has(p.branchId) || !isVigente(p.capturedAt, now)) continue
      const chain = branchById(p.branchId)!.supermarketId
      if (chain === CURRENT_SM) {
        if (own == null || p.price < own) own = p.price
      } else if (rivalPrice == null || p.price < rivalPrice) {
        rivalPrice = p.price
        rivalChain = chain
      }
    }
    const wins = own != null && (rivalPrice == null || own <= rivalPrice)
    const gapPct =
      own != null && rivalPrice != null ? ((own - rivalPrice) / rivalPrice) * 100 : undefined
    return { productId: product.id, own, rivalPrice, rivalChain, wins, gapPct }
  })

  const withData = rows.filter((r) => r.own != null)
  const wins = withData.filter((r) => r.wins).length

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <ChainBadge supermarketId={CURRENT_SM} showName />
      </div>
      <SectionTitle kicker="Tu posición competitiva" title="Reporte de productos" />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <Stamp className="text-ink-soft">Ganás en</Stamp>
          <p className="tabular mt-1 text-3xl font-black text-verde">
            {wins}/{withData.length}
          </p>
          <p className="font-mono text-xs text-ink-soft">productos de tu zona</p>
        </Card>
        <Card className="p-4">
          <Stamp className="text-ink-soft">Perdés frente a</Stamp>
          <p className="tabular mt-1 text-3xl font-black text-oferta">
            {withData.length - wins}
          </p>
          <p className="font-mono text-xs text-ink-soft">precios de competidores</p>
        </Card>
        <Card className="p-4">
          <Stamp className="text-ink-soft">Competitividad</Stamp>
          <p className="tabular mt-1 text-3xl font-black">
            {withData.length > 0 ? percent((wins / withData.length) * 100) : '—'}
          </p>
        </Card>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b-2 border-ink text-left font-mono text-xs uppercase text-ink-soft">
              <th className="py-2 pr-2">Producto</th>
              <th className="py-2 pr-2 text-right">{sm?.name}</th>
              <th className="py-2 pr-2 text-right">Mejor competidor</th>
              <th className="py-2 pr-2 text-right">Posición</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const p = productById(r.productId)
              return (
                <tr key={r.productId} className="border-b border-ink-faint">
                  <td className="py-2 pr-2">
                    {p?.emoji} {p?.name}
                  </td>
                  <td className="tabular py-2 pr-2 text-right">
                    {r.own != null ? pesos(r.own) : '—'}
                  </td>
                  <td className="py-2 pr-2 text-right">
                    {r.rivalPrice != null ? (
                      <span className="inline-flex items-center gap-1">
                        {r.rivalChain && <ChainBadge supermarketId={r.rivalChain} />}
                        <span className="tabular">{pesos(r.rivalPrice)}</span>
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="py-2 pr-2 text-right">
                    {r.own == null ? (
                      <Pill tone="soft">Sin dato</Pill>
                    ) : r.wins ? (
                      <Pill tone="verde">Ganás</Pill>
                    ) : (
                      <span className="inline-flex items-center gap-2">
                        <Pill tone="oferta">Perdés</Pill>
                        {r.gapPct != null && (
                          <span className="tabular text-xs text-oferta">+{r.gapPct.toFixed(0)}%</span>
                        )}
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-4 font-mono text-xs text-ink-soft">
        Datos agregados y anonimizados de los carritos generados. Solo precios
        vigentes (≤ 14 días) en sucursales de la zona.
      </p>
    </div>
  )
}
