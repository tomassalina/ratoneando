import { useState } from 'react'
import { catalog, productById } from '../../data/catalog'
import { useApp, useDispatch } from '../../store/AppStore'
import { EmptyState } from '../../components/ui'

export function MiLista({ onGenerate }: { onGenerate: () => void }) {
  const { list } = useApp()
  const dispatch = useDispatch()
  const [done, setDone] = useState<Set<string>>(new Set())

  const inList = new Set(list.map((i) => i.productId))
  const addable = catalog.filter((p) => !inList.has(p.id))

  const toggleDone = (id: string) =>
    setDone((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <div className="card animate-rise p-5 sm:p-6">
      <h2 className="mb-5 text-center text-2xl text-green-deep">Mi lista</h2>

      {/* add item */}
      <div className="relative mb-5">
        <span className="pointer-events-none absolute left-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full border border-green text-green">
          +
        </span>
        <select
          value=""
          onChange={(e) => {
            if (e.target.value) dispatch({ type: 'ADD_LIST_ITEM', productId: e.target.value })
          }}
          className="w-full cursor-pointer rounded-full border border-ink-faint bg-surface py-2.5 pl-11 pr-4 text-sm font-medium outline-none focus:border-green"
        >
          <option value="">Agregar nuevo artículo…</option>
          {addable.map((p) => (
            <option key={p.id} value={p.id}>
              {p.emoji} {p.name} · {p.brand} {p.size}
            </option>
          ))}
        </select>
      </div>

      {list.length === 0 ? (
        <EmptyState title="Tu lista está vacía">Agregá productos para armar tu carrito.</EmptyState>
      ) : (
        <ul className="divide-y divide-ink-faint">
          {list.map((item) => {
            const p = productById(item.productId)
            if (!p) return null
            const isDone = done.has(item.productId)
            return (
              <li key={item.productId} className="flex items-center gap-3 py-3">
                <span className={`text-2xl ${isDone ? 'opacity-40' : ''}`}>{p.emoji}</span>
                <span className={`flex-1 font-semibold ${isDone ? 'text-ink-soft line-through' : ''}`}>
                  {p.name}
                </span>

                {/* stepper */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Menos"
                    onClick={() =>
                      item.qty > 1
                        ? dispatch({ type: 'SET_LIST_QTY', productId: item.productId, qty: item.qty - 1 })
                        : dispatch({ type: 'REMOVE_LIST_ITEM', productId: item.productId })
                    }
                    className="grid h-7 w-7 place-items-center rounded-full border border-green text-green transition hover:bg-green-soft"
                  >
                    −
                  </button>
                  <span className="tabular w-5 text-center text-sm font-semibold">{item.qty}</span>
                  <button
                    type="button"
                    aria-label="Más"
                    onClick={() => dispatch({ type: 'SET_LIST_QTY', productId: item.productId, qty: item.qty + 1 })}
                    className="grid h-7 w-7 place-items-center rounded-full border border-green text-green transition hover:bg-green-soft"
                  >
                    +
                  </button>
                </div>

                {/* done toggle */}
                <button
                  type="button"
                  aria-label="Marcar"
                  onClick={() => toggleDone(item.productId)}
                  className={`ml-1 h-5 w-5 rounded-full border-2 transition ${
                    isDone ? 'border-green bg-green' : 'border-ink-faint'
                  }`}
                />
              </li>
            )
          })}
        </ul>
      )}

      <button
        type="button"
        onClick={onGenerate}
        disabled={list.length === 0}
        className="btn btn-primary mt-6 w-full py-3.5 text-base disabled:opacity-40"
      >
        Generar carrito
      </button>
    </div>
  )
}
