import type { ReactNode, SelectHTMLAttributes, InputHTMLAttributes } from 'react'
import { supermarketById, branchById } from '../data/branches'
import { pesos } from '../domain/money'

// — Small uppercase label —
export function Stamp({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`kicker ${className}`}>{children}</span>
}

// — Card —
export function Card({
  children,
  className = '',
  raised = false,
}: {
  children: ReactNode
  className?: string
  raised?: boolean
}) {
  return <div className={`card ${raised ? 'card--raise' : ''} ${className}`}>{children}</div>
}

// — Ticket (legacy alias → card) —
export function Ticket({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
  torn?: boolean
}) {
  return <div className={`card ${className}`}>{children}</div>
}

type BtnVariant = 'primary' | 'green' | 'ink' | 'ghost'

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
  const v = {
    primary: 'btn-primary',
    green: 'btn-green',
    ink: 'btn-ink',
    ghost: 'btn-ghost',
  }[variant]
  return (
    <button
      type={type as 'button'}
      className={`btn ${v} px-5 py-2.5 text-sm disabled:opacity-40 ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Price({ value, className = '' }: { value: number; className?: string }) {
  return <span className={`tabular font-bold ${className}`}>{pesos(value)}</span>
}

// — Dotted leader row —
export function Leader({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-baseline">
      <span>{label}</span>
      <span className="leader" />
      <span className="tabular shrink-0 font-semibold">{children}</span>
    </div>
  )
}

// — Store badge: colored circle with the chain's short code —
export function ChainBadge({
  supermarketId,
  showName = false,
  size = 28,
}: {
  supermarketId: string
  showName?: boolean
  size?: number
}) {
  const sm = supermarketById(supermarketId)
  if (!sm) return null
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className="grid shrink-0 place-items-center rounded-full font-bold text-white"
        style={{ background: sm.color, width: size, height: size, fontSize: size * 0.34 }}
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

type Tone = 'ink' | 'green' | 'verde' | 'oferta' | 'coral' | 'mostaza' | 'amber' | 'cielo' | 'gray' | 'alert' | 'soft'

const TONES: Record<Tone, string> = {
  ink: 'bg-ink text-white',
  green: 'bg-green text-white',
  verde: 'bg-green text-white',
  oferta: 'bg-coral text-white',
  coral: 'bg-coral text-white',
  mostaza: 'bg-amber text-white',
  amber: 'bg-amber text-white',
  cielo: 'bg-cielo text-white',
  gray: 'bg-gray-accent text-white',
  alert: 'bg-alert text-white',
  soft: 'bg-green-soft text-green-deep',
}

export function Pill({ children, tone = 'soft' }: { children: ReactNode; tone?: Tone }) {
  return <span className={`pill ${TONES[tone]}`}>{children}</span>
}

// — Field wrapper —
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
      <span className="mb-1.5 block text-xs font-semibold text-ink-soft">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
    </label>
  )
}

export function Select({ className = '', ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={`field cursor-pointer ${className}`} {...rest} />
}

export function Input({ className = '', ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`field ${className}`} {...rest} />
}

// — Toggle —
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
    <button type="button" onClick={onChange} className="inline-flex items-center gap-2" aria-pressed={checked}>
      <span
        className={`relative h-6 w-11 rounded-full transition-colors ${checked ? 'bg-green' : 'bg-paper-deep'}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`}
        />
      </span>
      {label && <span className="text-sm font-medium">{label}</span>}
    </button>
  )
}

// — Empty state —
export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="grid place-items-center rounded-[22px] border border-dashed border-ink-faint bg-surface/60 p-10 text-center">
      <p className="text-lg font-semibold">{title}</p>
      {children && <p className="mt-1 text-sm text-ink-soft">{children}</p>}
    </div>
  )
}

// — Banner —
export function Banner({ children, tone = 'mostaza' }: { children: ReactNode; tone?: 'mostaza' | 'oferta' | 'cielo' }) {
  const map = {
    mostaza: 'bg-amber/12 text-ink',
    oferta: 'bg-coral/12 text-ink',
    cielo: 'bg-cielo/10 text-ink',
  }
  return <div className={`rounded-2xl px-4 py-3 text-sm ${map[tone]}`}>{children}</div>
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
        {kicker && <Stamp className="text-green">{kicker}</Stamp>}
        <h2 className="mt-1 text-2xl">{title}</h2>
      </div>
      {children}
    </div>
  )
}
