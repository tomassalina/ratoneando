import { useState } from 'react'
import { catalog, productById } from '../../data/catalog'
import { useApp, useDispatch } from '../../store/AppStore'
import { comparePrices } from '../../store/selectors'
import { pesos } from '../../domain/money'
import { Button, Card, EmptyState, Select, SectionTitle, Stamp } from '../../components/ui'

export function MiLista({ onOptimize }: { onOptimize: () => void }) {
  const { list, prices } = useApp()
  const dispatch = useDispatch()
  const [toAdd, setToAdd] = useState('')

  const inList = new Set(list.map((i) => i.productId))
  const addable = catalog.filter((p) => !inList.has(p.id))

  return (
    <div>
      <SectionTitle kicker="Tu changuito" title="Mi lista de compra">
        {list.length > 0 && (
          <Button variant="ghost" onClick={() => dispatch({ type: 'CLEAR_LIST' })}>
            Vaciar
          </Button>
        )}
      </SectionTitle>

      <Card className="mb-5 p-3">
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-50 flex-1">
            <Select value={toAdd} onChange={(e) => setToAdd(e.target.value)}>
              <option value="">Agregar producto al carrito…</option>
              {addable.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.emoji} {p.name} · {p.brand} {p.size}
                </option>
              ))}
            </Select>
          </div>
          <Button
            variant="ink"
            disabled={!toAdd}
            onClick={() => {
              if (!toAdd) return
              dispatch({ type: 'ADD_LIST_ITEM', productId: toAdd })
              setToAdd('')
            }}
          >
            + Agregar
          </Button>
        </div>
      </Card>

      {list.length === 0 ? (
        <EmptyState title="Tu lista está vacía">
          Agregá productos para que Ratoneando arme el carrito más barato.
        </EmptyState>
      ) : (
        <>
          <ul className="space-y-2">
            {list.map((item) => {
              const product = productById(item.productId)
              if (!product) return null
              const cheapest = comparePrices(item.productId, prices)[0]
              return (
                <li
                  key={item.productId}
                  className="card flex items-center gap-3 p-3"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[3px] border-2 border-ink bg-paper text-2xl">
                    {product.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{product.name}</p>
                    <p className="text-xs text-ink-soft">
                      {product.brand} · {product.size}
                    </p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <Stamp className="text-ink-soft">desde</Stamp>
                    <p className="tabular text-sm">
                      {cheapest ? pesos(cheapest.price) : '—'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Qty
                      value={item.qty}
                      onChange={(qty) =>
                        dispatch({ type: 'SET_LIST_QTY', productId: item.productId, qty })
                      }
                    />
                  </div>
                  <button
                    type="button"
                    aria-label="Quitar"
                    onClick={() =>
                      dispatch({ type: 'REMOVE_LIST_ITEM', productId: item.productId })
                    }
                    className="grid h-8 w-8 place-items-center rounded-[3px] border-2 border-ink bg-surface text-lg leading-none hover:bg-oferta hover:text-paper"
                  >
                    ×
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-sm text-ink-soft">
              {list.length} producto(s) · {list.reduce((s, i) => s + i.qty, 0)} unidades
            </p>
            <Button onClick={onOptimize} className="text-base">
              Optimizar carrito →
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

function Qty({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <span className="inline-flex items-center rounded-[3px] border-2 border-ink bg-surface">
      <button
        type="button"
        aria-label="Menos"
        onClick={() => onChange(value - 1)}
        className="h-8 w-8 text-lg leading-none hover:bg-paper-deep"
      >
        −
      </button>
      <span className="tabular w-7 text-center text-sm">{value}</span>
      <button
        type="button"
        aria-label="Más"
        onClick={() => onChange(value + 1)}
        className="h-8 w-8 text-lg leading-none hover:bg-paper-deep"
      >
        +
      </button>
    </span>
  )
}
