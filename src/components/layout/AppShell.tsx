import type { ReactNode } from 'react'
import type { Role } from '../../domain/types'
import { useApp, useDispatch } from '../../store/AppStore'

const ROLE_LABELS: Record<Role, string> = {
  ahorrista: 'Ahorrista',
  colaborador: 'Colaborador',
  admin: 'Administrador',
  banco: 'Banco',
  supermercado: 'Supermercado',
  estacion: 'Estación de servicio',
}

const ROLE_ORDER: Role[] = ['ahorrista', 'colaborador', 'admin', 'banco', 'supermercado', 'estacion']

// — Brand mark: a price tag with a little mouse silhouette punched into it —
function Logo() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
      <path
        d="M4 9 H26 L36 19 L26 29 H4 Z"
        fill="var(--color-oferta)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="29.5" cy="19" r="2.2" fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="2" />
      {/* mouse */}
      <circle cx="12" cy="15" r="3" fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="1.6" />
      <circle cx="18" cy="15" r="3" fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="1.6" />
      <circle cx="15" cy="20" r="5" fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="1.6" />
      <circle cx="15" cy="20" r="1" fill="var(--color-ink)" />
      <path d="M20 22 q6 1 8 6" fill="none" stroke="var(--color-ink)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function RoleSwitcher() {
  const { role } = useApp()
  const dispatch = useDispatch()
  return (
    <label className="tag gap-2 px-3 py-1.5">
      <span className="stamp text-ink-soft">Entrá como</span>
      <select
        value={role}
        onChange={(e) => dispatch({ type: 'SET_ROLE', role: e.target.value as Role })}
        className="cursor-pointer bg-transparent font-display text-base font-semibold outline-none"
      >
        {ROLE_ORDER.map((r) => (
          <option key={r} value={r}>
            {ROLE_LABELS[r]}
          </option>
        ))}
      </select>
    </label>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-svh overflow-x-clip">
      <header className="sticky top-0 z-20 border-b-2 border-ink bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Logo />
            <div className="leading-none">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-2xl font-black tracking-tight">Ratoneando</span>
                <span className="tag px-1.5 py-0 font-mono text-[10px] font-bold">2.0</span>
              </div>
              <p className="mt-0.5 font-mono text-xs italic text-ink-soft">
                Comprá vivo, pagá menos.
              </p>
            </div>
          </div>
          <RoleSwitcher />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      <footer className="mx-auto max-w-6xl px-4 py-8 text-center font-mono text-xs text-ink-soft">
        Ratoneando 2.0 · demo en memoria · proyecto académico · datos mockeados
      </footer>
    </div>
  )
}

// — Tab navigation used inside each role app —
export interface TabItem {
  key: string
  label: string
  badge?: number
}

export function Tabs({
  items,
  active,
  onChange,
}: {
  items: TabItem[]
  active: string
  onChange: (key: string) => void
}) {
  return (
    <nav className="mb-6 flex flex-wrap gap-2">
      {items.map((item) => {
        const on = item.key === active
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onChange(item.key)}
            className={`tag gap-2 px-3 py-1.5 text-sm font-semibold transition-transform active:translate-y-px ${
              on ? 'bg-ink text-paper' : 'bg-surface text-ink hover:-translate-y-px'
            }`}
          >
            {item.label}
            {item.badge != null && item.badge > 0 && (
              <span
                className={`grid h-5 min-w-5 place-items-center rounded-full px-1 font-mono text-[11px] ${
                  on ? 'bg-paper text-ink' : 'bg-oferta text-paper'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}
