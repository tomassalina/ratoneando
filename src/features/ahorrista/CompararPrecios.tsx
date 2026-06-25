import { useState } from 'react'
import { catalog, productById } from '../../data/catalog'
import { useApp } from '../../store/AppStore'
import { comparePrices } from '../../store/selectors'
import { freshnessLabel } from '../../domain/freshness'
import { nowMs } from '../../domain/clock'
import { pesos } from '../../domain/money'
import {
  BranchBadge,
  Card,
  EmptyState,
  Pill,
  Select,
  SectionTitle,
  Stamp,
} from '../../components/ui'

export function CompararPrecios() {
  const { prices, list } = useApp()
  const [productId, setProductId] = useState(list[0]?.productId ?? catalog[0].id)
  const product = productById(productId)
  const rows = comparePrices(productId, prices)
  const now = nowMs()

  return (
    <div>
      <SectionTitle kicker="Precio a precio" title="Comparar precios" />

      <Card className="mb-5 p-3">
        <Select value={productId} onChange={(e) => setProductId(e.target.value)}>
          {catalog.map((p) => (
            <option key={p.id} value={p.id}>
              {p.emoji} {p.name} · {p.brand} {p.size}
            </option>
          ))}
        </Select>
      </Card>

      {product && (
        <div className="mb-4 flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-[3px] border-2 border-ink bg-paper text-3xl">
            {product.emoji}
          </span>
          <div>
            <h3 className="text-xl">{product.name}</h3>
            <p className="text-sm text-ink-soft">
              {product.brand} · {product.size}
            </p>
          </div>
        </div>
      )}

      {rows.length === 0 ? (
        <EmptyState title="Sin datos disponibles">
          No hay precios cargados para este producto en tu zona.
        </EmptyState>
      ) : (
        <ul className="space-y-2">
          {rows.map((row, i) => (
            <li
              key={row.branchId}
              className={`card flex items-center gap-3 p-3 ${
                !row.vigente ? 'opacity-60' : ''
              }`}
            >
              <span className="tabular w-6 shrink-0 text-center text-sm text-ink-soft">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <BranchBadge branchId={row.branchId} />
              </div>
              <div className="flex items-center gap-2">
                {i === 0 && row.vigente && <Pill tone="verde">Más barato</Pill>}
                {!row.vigente && <Pill tone="soft">No vigente</Pill>}
                {row.vigente && row.stale && <Pill tone="mostaza">Dato viejo</Pill>}
              </div>
              <div className="text-right">
                <p className="tabular text-lg font-bold">{pesos(row.price)}</p>
                <Stamp className="text-ink-soft">{freshnessLabel(row.capturedAt, now)}</Stamp>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-4 font-mono text-xs text-ink-soft">
        Los precios de más de 7 días se marcan como “dato viejo”. Los de más de 14
        días no se usan al optimizar (no vigentes).
      </p>
    </div>
  )
}
