import type { Collaborator, GasStation } from '../domain/types'

export const collaborators: Collaborator[] = [
  { id: 'col-1', name: 'Sofía Ramírez', points: 1840, badges: ['Cazadora de góndola', 'Racha 30 días'], status: 'activo', contributions: 92 },
  { id: 'col-2', name: 'Martín Acuña', points: 1320, badges: ['Cubre zonas frías'], status: 'activo', contributions: 64 },
  { id: 'col-3', name: 'Lucía Fernández', points: 980, badges: ['Primer aporte'], status: 'activo', contributions: 47 },
  { id: 'col-4', name: 'Diego Sosa', points: 410, badges: [], status: 'activo', contributions: 19 },
  { id: 'col-5', name: 'usuario_promos_x', points: 0, badges: [], status: 'baneado', contributions: 8 },
]

export const collaboratorById = (id: string): Collaborator | undefined =>
  collaborators.find((c) => c.id === id)

// Estaciones de servicio — provide the fuel price for the travel cost (CU-12).
export const gasStations: GasStation[] = [
  { id: 'ypf-centro', name: 'YPF Corrientes', zona: 'caba-centro', prices: { nafta_super: 1180, nafta_premium: 1390 } },
  { id: 'shell-norte', name: 'Shell Cabildo', zona: 'caba-norte', prices: { nafta_super: 1210, nafta_premium: 1420 } },
  { id: 'axion-gba', name: 'Axion Panamericana', zona: 'gba-norte', prices: { nafta_super: 1165, nafta_premium: 1375 } },
]
