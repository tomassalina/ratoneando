/* eslint-disable react-refresh/only-export-components -- provider + hooks colocated by design */
import {
  createContext,
  useContext,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react'
import type {
  CartState,
  Collaborator,
  ListItem,
  OptimizationResult,
  PriceEntry,
  Promotion,
  Role,
  SavingsRecord,
  UserProfile,
} from '../domain/types'
import { priceSeed } from '../data/prices'
import { promotions as promoSeed } from '../data/banks'
import { collaborators as collabSeed } from '../data/collaborators'

export interface AppState {
  role: Role
  profile: UserProfile
  list: ListItem[]
  prices: PriceEntry[]
  promotions: Promotion[]
  collaborators: Collaborator[]
  integrations: { maps: boolean; banks: boolean }
  result: OptimizationResult | null
  cartState: CartState
  savings: SavingsRecord[]
}

const defaultProfile: UserProfile = {
  name: 'Vos',
  zona: 'caba-centro',
  transport: 'a_pie',
  fuelType: 'nafta_super',
  consumption: 8.5,
  cardIds: ['galicia-visa', 'macro-debito'],
  priority: 'costo',
  savingsThresholdPct: 15,
}

// A category-diverse cart so no single store wins everything — this is what
// makes splitting genuinely pay off and shows the recommendation logic.
const defaultList: ListItem[] = [
  { productId: 'leche', qty: 2 }, // lácteos → Jumbo
  { productId: 'queso', qty: 1 }, // lácteos → Jumbo
  { productId: 'huevos', qty: 1 }, // frescos → Coto
  { productId: 'gaseosa', qty: 2 }, // bebidas → Carrefour
  { productId: 'detergente', qty: 1 }, // limpieza → ChangoMás/Mayorista
  { productId: 'yerba', qty: 1 }, // almacén → Día/Mayorista
  { productId: 'pan', qty: 1 }, // panadería → Día
  { productId: 'atun', qty: 2 }, // sin precio vigente → queda fuera (demo)
]

function initialState(): AppState {
  return {
    role: 'ahorrista',
    profile: defaultProfile,
    list: defaultList,
    prices: priceSeed,
    promotions: promoSeed,
    collaborators: collabSeed,
    integrations: { maps: true, banks: true },
    result: null,
    cartState: 'en_preparacion',
    savings: [],
  }
}

export type Action =
  | { type: 'SET_ROLE'; role: Role }
  | { type: 'ADD_LIST_ITEM'; productId: string }
  | { type: 'REMOVE_LIST_ITEM'; productId: string }
  | { type: 'SET_LIST_QTY'; productId: string; qty: number }
  | { type: 'CLEAR_LIST' }
  | { type: 'SET_CART_STATE'; state: CartState }
  | { type: 'SET_RESULT'; result: OptimizationResult }
  | { type: 'FINALIZE_CART'; record: SavingsRecord }
  | { type: 'UPDATE_PROFILE'; patch: Partial<UserProfile> }
  | { type: 'ADD_CONTRIBUTION'; entry: PriceEntry }
  | { type: 'APPROVE_PRICE'; id: string; collaboratorId?: string; points: number }
  | { type: 'REJECT_PRICE'; id: string }
  | { type: 'SET_COLLABORATOR_STATUS'; id: string; status: Collaborator['status'] }
  | { type: 'TOGGLE_INTEGRATION'; key: 'maps' | 'banks' }
  | { type: 'SAVE_PROMO'; promo: Promotion }
  | { type: 'REMOVE_PROMO'; id: string }
  | { type: 'TOGGLE_PROMO'; id: string }
  | { type: 'FORGET_ME' }

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_ROLE':
      return { ...state, role: action.role }

    case 'ADD_LIST_ITEM': {
      if (state.list.some((i) => i.productId === action.productId)) return state
      return {
        ...state,
        list: [...state.list, { productId: action.productId, qty: 1 }],
        cartState: 'en_preparacion',
        result: null,
      }
    }

    case 'REMOVE_LIST_ITEM':
      return {
        ...state,
        list: state.list.filter((i) => i.productId !== action.productId),
        cartState: 'en_preparacion',
        result: null,
      }

    case 'SET_LIST_QTY':
      return {
        ...state,
        list: state.list.map((i) =>
          i.productId === action.productId
            ? { ...i, qty: Math.max(1, action.qty) }
            : i,
        ),
        cartState: 'en_preparacion',
        result: null,
      }

    case 'CLEAR_LIST':
      return { ...state, list: [], result: null, cartState: 'en_preparacion' }

    case 'SET_CART_STATE':
      return { ...state, cartState: action.state }

    case 'SET_RESULT':
      return { ...state, result: action.result, cartState: 'sugerido' }

    case 'FINALIZE_CART':
      return {
        ...state,
        cartState: 'finalizado',
        savings: [action.record, ...state.savings],
      }

    case 'UPDATE_PROFILE':
      return {
        ...state,
        profile: { ...state.profile, ...action.patch },
        result: null,
        cartState: 'en_preparacion',
      }

    case 'ADD_CONTRIBUTION':
      return { ...state, prices: [action.entry, ...state.prices] }

    case 'APPROVE_PRICE':
      return {
        ...state,
        prices: state.prices.map((p) =>
          p.id === action.id ? { ...p, status: 'approved' } : p,
        ),
        collaborators: action.collaboratorId
          ? state.collaborators.map((c) =>
              c.id === action.collaboratorId
                ? { ...c, points: c.points + action.points, contributions: c.contributions + 1 }
                : c,
            )
          : state.collaborators,
      }

    case 'REJECT_PRICE':
      return {
        ...state,
        prices: state.prices.map((p) =>
          p.id === action.id ? { ...p, status: 'rejected' } : p,
        ),
      }

    case 'SET_COLLABORATOR_STATUS':
      return {
        ...state,
        collaborators: state.collaborators.map((c) =>
          c.id === action.id ? { ...c, status: action.status } : c,
        ),
      }

    case 'TOGGLE_INTEGRATION':
      return {
        ...state,
        integrations: {
          ...state.integrations,
          [action.key]: !state.integrations[action.key],
        },
      }

    case 'SAVE_PROMO': {
      const exists = state.promotions.some((p) => p.id === action.promo.id)
      return {
        ...state,
        promotions: exists
          ? state.promotions.map((p) => (p.id === action.promo.id ? action.promo : p))
          : [action.promo, ...state.promotions],
      }
    }

    case 'REMOVE_PROMO':
      return { ...state, promotions: state.promotions.filter((p) => p.id !== action.id) }

    case 'TOGGLE_PROMO':
      return {
        ...state,
        promotions: state.promotions.map((p) =>
          p.id === action.id ? { ...p, active: !p.active } : p,
        ),
      }

    case 'FORGET_ME':
      return { ...state, profile: defaultProfile, savings: [], result: null }

    default:
      return state
  }
}

const StateCtx = createContext<AppState | null>(null)
const DispatchCtx = createContext<Dispatch<Action> | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)
  return (
    <StateCtx.Provider value={state}>
      <DispatchCtx.Provider value={dispatch}>{children}</DispatchCtx.Provider>
    </StateCtx.Provider>
  )
}

export function useApp(): AppState {
  const ctx = useContext(StateCtx)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

export function useDispatch(): Dispatch<Action> {
  const ctx = useContext(DispatchCtx)
  if (!ctx) throw new Error('useDispatch must be used within AppProvider')
  return ctx
}
