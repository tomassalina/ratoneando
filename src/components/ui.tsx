import type { ReactNode, SelectHTMLAttributes, InputHTMLAttributes } from 'react'
import { supermarketById, branchById } from '../data/branches'
import { pesos } from '../domain/money'

// — Stamp: small uppercase mono label, like an ink stamp —
export function Stamp({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return <span className={`stamp ${className}`}>{children}</span>
}

// — Card: hard-shadow paper card —
export function Card({
  children,
  className = '',
  raised = true,
}: {
  children: ReactNode
  className?: string
  raised?: boolean
}) {
  return (
    <div className={`card ${raised ? 'card--raise' : ''} ${className}`}>{children}</div>
  )
}

// — Ticket: receipt card, optionally with a torn bottom edge —
export function Ticket({
  children,
  className = '',
  torn = false,
}: {
  children: ReactNode
  className?: string
  torn?: boolean
}) {
  return (
    <div className={`ticket ${torn ? 'ticket--torn' : ''} ${className}`}>{children}</div>
  )
}

type BtnVariant = 'primary' | 'ink' | 'ghost'

export function Button({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  ...rest
}: {
  children: ReactNode
  variant?: BtnVariant
  className?: string
} & InputHTMLAttributes<HTMLButtonElement>) {
  const v = { primary: 'btn-primary', ink: 'btn-ink', ghost: 'btn-ghost' }[variant]
  return (
    <button type={type as 'button'} className={`btn ${v} px-4 py-2 text-sm ${className}`} {...rest}>
      {children}
    </button>
  )
}

// — Price: monospace, tabular figure —
export function Price({
  value,
  className = '',
}: {
  value: number
  className?: string
}) {
  return <span className={`tabular ${className}`}>{pesos(value)}</span>
}

// — Dotted leader row: "Leche entera ........ $1.090" —
export function Leader({
  label,
  children,
}: {
  label: ReactNode
  children: ReactNode
}) {
  return (
    <div className="flex items-baseline">
      <span>{label}</span>
      <span className="leader" />
      <span className="tabular shrink-0">{children}</span>
    </div>
  )
}

// — Chain badge: colored square + short code —
export function ChainBadge({
  supermarketId,
  showName = false,
}: {
  supermarketId: string
  showName?: boolean
}) {
  const sm = supermarketById(supermarketId)
  if (!sm) return null
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className="grid h-6 w-6 shrink-0 place-items-center rounded-[3px] border-2 border-ink text-[10px] font-bold text-paper"
        style={{ background: sm.color }}
      >
        {sm.short}
      </span>
      {showName && <span className="font-semibold">{sm.name}</span>}
    </span>
  )
}

export function BranchBadge({ branchId }: { branchId: string }) {
  const branch = branchById(branchId)
  if (!branch) return null
  return (
    <span className="inline-flex items-center gap-2">
      <ChainBadge supermarketId={branch.supermarketId} />
      <span className="font-semibold">{branch.name}</span>
    </span>
  )
}

// — Pill: small rounded label for status/category —
export function Pill({
  children,
  tone = 'ink',
}: {
  children: ReactNode
  tone?: 'ink' | 'oferta' | 'verde' | 'mostaza' | 'cielo' | 'soft'
}) {
  const tones: Record<string, string> = {
    ink: 'bg-ink text-paper',
    oferta: 'bg-oferta text-paper',
    verde: 'bg-verde text-paper',
    mostaza: 'bg-mostaza text-ink',
    cielo: 'bg-cielo text-paper',
    soft: 'bg-paper-deep text-ink-soft border-2 border-ink',
  }
  return (
    <span
      className={`inline-flex items-center rounded-[3px] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${tones[tone]}`}
    >
      {children}
    </span>
  )
}

// — Field: labeled control wrapper —
export function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-ink-soft">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
    </label>
  )
}

const controlClass =
  'w-full rounded-[3px] border-2 border-ink bg-surface px-3 py-2 text-sm outline-none focus:bg-paper focus:shadow-[2px_2px_0_0_var(--color-ink)]'

export function Select({
  className = '',
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={`${controlClass} ${className}`} {...rest} />
}

export function Input({
  className = '',
  ...rest
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${controlClass} ${className}`} {...rest} />
}

// — Toggle switch —
export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: () => void
  label?: string
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className="inline-flex items-center gap-2"
      aria-pressed={checked}
    >
      <span
        className={`relative h-6 w-11 rounded-full border-2 border-ink transition-colors ${
          checked ? 'bg-verde' : 'bg-paper-deep'
        }`}
      >
        <span
          className={`absolute top-[2px] h-[18px] w-[18px] rounded-full border-2 border-ink bg-surface transition-all ${
            checked ? 'left-[22px]' : 'left-[2px]'
          }`}
        />
      </span>
      {label && <span className="text-sm font-semibold">{label}</span>}
    </button>
  )
}

// — Empty state —
export function EmptyState({
  title,
  children,
}: {
  title: string
  children?: ReactNode
}) {
  return (
    <div className="grid place-items-center rounded-[3px] border-2 border-dashed border-ink-faint p-10 text-center">
      <p className="font-display text-xl">{title}</p>
      {children && <p className="mt-1 text-sm text-ink-soft">{children}</p>}
    </div>
  )
}

// — Banner: inline notice (warnings, degradation) —
export function Banner({
  children,
  tone = 'mostaza',
}: {
  children: ReactNode
  tone?: 'mostaza' | 'oferta' | 'cielo'
}) {
  const tones = {
    mostaza: 'bg-mostaza/25 border-mostaza',
    oferta: 'bg-oferta/15 border-oferta',
    cielo: 'bg-cielo/15 border-cielo',
  }
  return (
    <div className={`rounded-[3px] border-2 border-l-[6px] px-3 py-2 text-sm ${tones[tone]}`}>
      {children}
    </div>
  )
}

// — Section heading —
export function SectionTitle({
  kicker,
  title,
  children,
}: {
  kicker?: string
  title: string
  children?: ReactNode
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        {kicker && <Stamp className="text-oferta">{kicker}</Stamp>}
        <h2 className="mt-1 text-3xl">{title}</h2>
      </div>
      {children}
    </div>
  )
}
