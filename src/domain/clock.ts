// Single clock seam. Keeps timestamps out of render-purity lint and makes the
// "current time" trivial to stub in tests.
export const nowMs = (): number => Date.now()

export const uid = (prefix: string): string =>
  `${prefix}-${Date.now().toString(36)}`
