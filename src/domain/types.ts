// ============================================================
// Ratoneando 2.0 — Domain model
// Pure types shared across the optimizer, store and UI.
// ============================================================

export type Role =
  | 'ahorrista'
  | 'colaborador'
  | 'admin'
  | 'banco'
  | 'supermercado'
  | 'estacion'

export type Zona = 'caba-centro' | 'caba-norte' | 'gba-norte'

export type ChainType = 'cadena' | 'barrio' | 'mayorista'

export type TransportMode = 'a_pie' | 'auto' | 'transporte_publico' | 'bici'

export type FuelType = 'nafta_super' | 'nafta_premium'

export type PriceStatus = 'approved' | 'pending' | 'rejected'

export type PriceSource = 'institucional' | 'colaborador'

export type CardKind = 'credito' | 'debito'

/** 0 = Sunday … 6 = Saturday (matches Date.getDay) */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

/** Lifecycle of the Carrito Optimizado (Etapa 0). */
export type CartState =
  | 'en_preparacion'
  | 'calculando'
  | 'sugerido'
  | 'en_ejecucion'
  | 'finalizado'

/** What the user wants the optimizer to prioritise (RNF-04). */
export type Priority = 'costo' | 'tiempo'

export interface Supermarket {
  id: string
  name: string
  short: string
  type: ChainType
  /** brand-ish accent used sparingly as a chip color */
  color: string
}

export interface Branch {
  id: string
  supermarketId: string
  name: string
  address: string
  zona: Zona
  /** mock distance from the user's home, in km */
  distanceKm: number
}

export type Category =
  | 'almacen'
  | 'lacteos'
  | 'bebidas'
  | 'limpieza'
  | 'frescos'
  | 'panaderia'

export interface Product {
  id: string
  name: string
  brand: string
  /** normalized size so the same entity is comparable across chains (Actor C) */
  size: string
  unit: string
  category: Category
  emoji: string
}

export interface PriceEntry {
  id: string
  productId: string
  branchId: string
  price: number
  /** epoch ms; freshness is derived from now - capturedAt (RNF-02) */
  capturedAt: number
  status: PriceStatus
  source: PriceSource
  contributorId?: string
  /** mock filename of the attached ticket/góndola photo */
  evidence?: string
}

export interface Bank {
  id: string
  name: string
  color: string
}

export interface Card {
  id: string
  bankId: string
  name: string
  kind: CardKind
}

export interface Promotion {
  id: string
  bankId: string
  cardId: string
  label: string
  discountPct: number
  /** weekdays the promo is valid on */
  days: Weekday[]
  minAmount: number
  /** maximum discount in pesos (tope) */
  cap: number
  validUntil: number
  /** promos sharing a group are mutually exclusive (RN-07) */
  exclusiveGroup?: string
  active: boolean
}

export interface Collaborator {
  id: string
  name: string
  points: number
  badges: string[]
  status: 'activo' | 'baneado'
  contributions: number
}

export interface GasStation {
  id: string
  name: string
  zona: Zona
  prices: Record<FuelType, number>
}

export interface ListItem {
  productId: string
  qty: number
}

export interface UserProfile {
  name: string
  zona: Zona
  transport: TransportMode
  fuelType: FuelType
  /** vehicle consumption in L/100km (only used when transport = auto) */
  consumption: number
  cardIds: string[]
  priority: Priority
  /** savings % above which dividing the cart is recommended (default 15) */
  savingsThresholdPct: number
}

// ---- Optimization result ----------------------------------

export interface Assignment {
  productId: string
  qty: number
  branchId: string
  unitPrice: number
  lineTotal: number
  capturedAt: number
  /** price older than 7 days → show a visual warning (RNF-02 / 4a) */
  stale: boolean
}

export interface MissingProduct {
  productId: string
  reason: 'sin_precio' | 'vencido'
}

export interface AppliedPromo {
  promotionId: string
  branchId: string
  bankName: string
  label: string
  discount: number
  capped: boolean
  /** human explanation of why it applied (RNF-04) */
  reason: string
}

/** A promo that was close but did not apply — shown to explain "why not". */
export interface RejectedPromo {
  promotionId: string
  bankName: string
  label: string
  reason: string
}

export interface BranchPlan {
  branchId: string
  assignments: Assignment[]
  subtotal: number
  promoDiscount: number
  afterPromo: number
  appliedPromos: AppliedPromo[]
}

export interface TravelEstimate {
  mode: TransportMode
  distanceKm: number
  minutes: number
  cost: number
  /** true when Google Maps was unavailable and we used a linear estimate */
  approximate: boolean
  legs: number
}

export interface PlanSummary {
  branches: BranchPlan[]
  productsCost: number
  promoSavings: number
  travel: TravelEstimate
  totalReal: number
}

export interface OptimizationResult {
  /** the plan we recommend the user follow */
  recommended: 'consolidado' | 'dividido'
  /** everything-in-one-store option */
  consolidated: PlanSummary
  /** cheapest split across branches */
  split: PlanSummary
  /** the recommended plan, for convenience */
  chosen: PlanSummary
  savings: number
  savingsPct: number
  priority: Priority
  missing: MissingProduct[]
  rejectedPromos: RejectedPromo[]
  warnings: string[]
  generatedAt: number
}

export interface SavingsRecord {
  id: string
  generatedAt: number
  itemCount: number
  totalReal: number
  savings: number
  strategy: 'consolidado' | 'dividido'
}
