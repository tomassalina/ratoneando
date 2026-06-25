import type { Bank, Card, Promotion } from '../domain/types'

const DAY = 24 * 60 * 60 * 1000
const future = (days: number) => Date.now() + days * DAY

export const banks: Bank[] = [
  { id: 'galicia', name: 'Banco Galicia', color: '#ff7a00' },
  { id: 'santander', name: 'Santander', color: '#ec0000' },
  { id: 'bbva', name: 'BBVA', color: '#1464a5' },
  { id: 'macro', name: 'Banco Macro', color: '#0a2e6b' },
]

export const cards: Card[] = [
  { id: 'galicia-visa', bankId: 'galicia', name: 'Galicia Visa', kind: 'credito' },
  { id: 'galicia-eminent', bankId: 'galicia', name: 'Galicia Éminent', kind: 'credito' },
  { id: 'santander-master', bankId: 'santander', name: 'Santander Mastercard', kind: 'credito' },
  { id: 'bbva-visa', bankId: 'bbva', name: 'BBVA Visa', kind: 'credito' },
  { id: 'macro-debito', bankId: 'macro', name: 'Macro Débito', kind: 'debito' },
]

// Weekday convention: 0=Dom 1=Lun 2=Mar 3=Mié 4=Jue 5=Vie 6=Sáb
export const promotions: Promotion[] = [
  {
    id: 'gal-mie',
    bankId: 'galicia',
    cardId: 'galicia-visa',
    label: '25% en supermercados los miércoles',
    discountPct: 25,
    days: [3],
    minAmount: 0,
    cap: 6000,
    validUntil: future(40),
    exclusiveGroup: 'supermercado',
    active: true,
  },
  {
    id: 'gal-todos',
    bankId: 'galicia',
    cardId: 'galicia-eminent',
    label: '15% todos los días (Éminent)',
    discountPct: 15,
    days: [0, 1, 2, 3, 4, 5, 6],
    minAmount: 0,
    cap: 4000,
    validUntil: future(60),
    exclusiveGroup: 'supermercado',
    active: true,
  },
  {
    id: 'san-jusa',
    bankId: 'santander',
    cardId: 'santander-master',
    label: '30% jueves y sábados',
    discountPct: 30,
    days: [4, 6],
    minAmount: 8000,
    cap: 8000,
    validUntil: future(25),
    exclusiveGroup: 'supermercado',
    active: true,
  },
  {
    id: 'bbva-fds',
    bankId: 'bbva',
    cardId: 'bbva-visa',
    label: '20% fines de semana',
    discountPct: 20,
    days: [0, 6],
    minAmount: 5000,
    cap: 5000,
    validUntil: future(50),
    exclusiveGroup: 'supermercado',
    active: true,
  },
  {
    id: 'macro-deb',
    bankId: 'macro',
    cardId: 'macro-debito',
    label: '10% con débito todos los días',
    discountPct: 10,
    days: [0, 1, 2, 3, 4, 5, 6],
    minAmount: 0,
    cap: 3000,
    validUntil: future(90),
    exclusiveGroup: 'supermercado',
    active: true,
  },
]

export const bankById = (id: string): Bank | undefined =>
  banks.find((b) => b.id === id)

export const cardById = (id: string): Card | undefined =>
  cards.find((c) => c.id === id)
