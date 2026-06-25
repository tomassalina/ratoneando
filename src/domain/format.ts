/** "45 min" · "1 h 10 min" */
export function minutesLabel(total: number): string {
  if (total < 60) return `${total} min`
  const h = Math.floor(total / 60)
  const m = total % 60
  return m === 0 ? `${h} h` : `${h} h ${m} min`
}

/** "1,2 km" */
export function kmLabel(km: number): string {
  return `${km.toLocaleString('es-AR', { maximumFractionDigits: 1 })} km`
}
