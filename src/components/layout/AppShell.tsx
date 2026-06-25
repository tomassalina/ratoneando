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

// Friendly gray mouse head, matching the presentation mascot.
export function MouseLogo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <circle cx="13" cy="14" r="8.5" fill="#cdd3d6" stroke="#4b5560" strokeWidth="2" />
      <circle cx="13" cy="14" r="4" fill="#f0c9c2" />
      <circle cx="35" cy="14" r="8.5" fill="#cdd3d6" stroke="#4b5560" strokeWidth="2" />
      <circle cx="35" cy="14" r="4" fill="#f0c9c2" />
      <ellipse cx="24" cy="29" rx="13" ry="12" fill="#cdd3d6" stroke="#4b5560" strokeWidth="2" />
      <circle cx="19" cy="27" r="1.7" fill="#2b2f33" />
      <circle cx="29" cy="27" r="1.7" fill="#2b2f33" />
      <ellipse cx="24" cy="33" rx="2.4" ry="1.8" fill="#e8857a" />
      <path d="M24 35 v3" stroke="#4b5560" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M26 33 q7 0 10 -2 M26 35 q7 1 10 0" stroke="#4b5560" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <path d="M22 33 q-7 0 -10 -2 M22 35 q-7 1 -10 0" stroke="#4b5560" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function RoleSwitcher() {
  const { role } = useApp()
  const dispatch = useDispatch()
  return (
    <label className="inline-flex items-center gap-2 rounded-full border border-ink-faint bg-surface px-3 py-1.5">
      <span className="text-xs font-medium text-ink-soft">Ver como</span>
      <select
        value={role}
        onChange={(e) => dispatch({ type: 'SET_ROLE', role: e.target.value as Role })}
        className="cursor-pointer bg-transparent text-sm font-semibold text-green-deep outline-none"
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
      <header className="sticky top-0 z-20 border-b border-ink-faint bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <MouseLogo />
            <span className="text-lg font-bold text-green-deep">Ratoneando</span>
          </div>
          <RoleSwitcher />
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6">{children}</main>
      <footer className="mx-auto max-w-3xl px-4 py-8 text-center text-xs text-ink-soft">
        Ratoneando 2.0 · demo en memoria · proyecto académico · datos mockeados
      </footer>
    </div>
  )
}

// — Tab navigation (pills) —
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
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
              on ? 'bg-green text-white' : 'bg-surface text-ink-soft border border-ink-faint hover:text-ink'
            }`}
          >
            {item.label}
            {item.badge != null && item.badge > 0 && (
              <span
                className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold ${
                  on ? 'bg-white/25 text-white' : 'bg-coral text-white'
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
