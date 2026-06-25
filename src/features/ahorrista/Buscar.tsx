import { useState } from 'react'
import { catalog, productById } from '../../data/catalog'
import { branchById, supermarketById } from '../../data/branches'
import { useApp, useDispatch } from '../../store/AppStore'
import { comparePrices } from '../../store/selectors'
import { freshnessLabel } from '../../domain/freshness'
import { nowMs } from '../../domain/clock'
import { pesos } from '../../domain/money'

export function Buscar() {
  const { prices, list } = useApp()
  const dispatch = useDispatch()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string | null>(null)

  const q = query.trim().toLowerCase()
  const results = q
    ? catalog.filter((p) => `${p.name} ${p.brand}`.toLowerCase().includes(q))
    : catalog

  const inList = (id: string) => list.some((i) => i.productId === id)

  return (
    <div className="animate-rise">
      {/* green search header */}
      <div className="rounded-[26px] bg-green-deep p-4 sm:p-5">
        <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5">
          <span className="text-ink-soft">🔍</span>
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelected(null)
            }}
            placeholder="Buscar producto…"
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
      </div>

      {selected ? (
        <ProductDetail
          productId={selected}
          prices={prices}
          inList={inList(selected)}
          onAdd={() => dispatch({ type: 'ADD_LIST_ITEM', productId: selected })}
          onBack={() => setSelected(null)}
        />
      ) : (
        <ul className="mt-4 space-y-2">
          {results.map((p) => {
            const best = comparePrices(p.id, prices)[0]
            return (
              <li key={p.id} className="card flex items-center gap-3 p-3">
                <button
                  type="button"
                  onClick={() => setSelected(p.id)}
                  className="flex flex-1 items-center gap-3 text-left"
                >
                  <span className="text-2xl">{p.emoji}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{p.name}</span>
                    <span className="block text-xs text-ink-soft">
                      {p.size} · {best ? `desde ${pesos(best.price)}` : 'sin datos'}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="Agregar a la lista"
                  disabled={inList(p.id)}
                  onClick={() => dispatch({ type: 'ADD_LIST_ITEM', productId: p.id })}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-green text-lg font-bold text-white disabled:opacity-40"
                >
                  +
                </button>
              </li>
            )
          })}
          {results.length === 0 && (
            <li className="py-10 text-center text-sm text-ink-soft">Sin resultados para “{query}”.</li>
          )}
        </ul>
      )}
    </div>
  )
}

function ProductDetail({
  productId,
  prices,
  inList,
  onAdd,
  onBack,
}: {
  productId: string
  prices: ReturnType<typeof useApp>['prices']
  inList: boolean
  onAdd: () => void
  onBack: () => void
}) {
  const p = productById(productId)
  const rows = comparePrices(productId, prices)
  const now = nowMs()
  if (!p) return null

  return (
    <div className="mt-4">
      <button type="button" onClick={onBack} className="mb-3 text-sm font-semibold text-green">
        ← Volver
      </button>

      {/* product hero */}
      <div className="card flex items-center gap-4 p-5">
        <span className="text-5xl">{p.emoji}</span>
        <div className="flex-1">
          <h3 className="text-xl text-green-deep">{p.name}</h3>
          <p className="text-sm text-ink-soft">
            {p.brand} · {p.size}
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          disabled={inList}
          className="btn btn-primary px-4 py-2 text-sm disabled:opacity-40"
        >
          {inList ? 'En tu lista' : '+ Agregar'}
        </button>
      </div>

      {/* store ranking */}
      <ul className="mt-3 space-y-2">
        {rows.map((row, i) => {
          const branch = branchById(row.branchId)
          const sm = branch ? supermarketById(branch.supermarketId) : undefined
          const cheapest = i === 0 && row.vigente
          return (
            <li
              key={row.branchId}
              className={`flex items-center gap-3 rounded-2xl bg-surface p-3 ${
                cheapest ? 'border-2 border-green' : 'border border-ink-faint'
              }`}
            >
              <span
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold text-white"
                style={{ background: sm?.color }}
              >
                {sm?.short}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{sm?.name}</p>
                <p className="text-xs text-ink-soft">{branch?.name}</p>
              </div>
              {cheapest && <span className="pill bg-green text-white">más barato</span>}
              <div className="text-right">
                <p className="tabular font-bold text-green-deep">{pesos(row.price)}</p>
                <p className="text-[11px] text-ink-soft">{freshnessLabel(row.capturedAt, now)}</p>
              </div>
            </li>
          )
        })}
        {rows.length === 0 && (
          <li className="py-8 text-center text-sm text-ink-soft">Sin precios cargados en tu zona.</li>
        )}
      </ul>
    </div>
  )
}
