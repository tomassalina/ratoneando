// Argentine peso formatting. Prices read like receipt figures.

const arsInteger = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
})

const arsDecimal = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** "$ 1.090" — rounded, the default on tickets and tags. */
export function pesos(value: number): string {
  return arsInteger.format(Math.round(value))
}

/** "$ 1.090,50" — used where cents matter (e.g. unit prices). */
export function pesosExact(value: number): string {
  return arsDecimal.format(value)
}

const pctFormat = new Intl.NumberFormat('es-AR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

/** "15,4%" */
export function percent(value: number): string {
  return `${pctFormat.format(value)}%`
}
