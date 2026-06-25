import type { Product } from '../domain/types'

// Normalized catalog (Actor C — Soporte de Catálogo): the same "Leche 1L"
// is a single entity comparable across every chain. `base` is the reference
// price in AR$ used by the price seed to derive per-branch prices.
export interface SeedProduct extends Product {
  base: number
}

export const catalog: SeedProduct[] = [
  { id: 'leche', name: 'Leche entera', brand: 'La Serenísima', size: '1 L', unit: 'sachet', category: 'lacteos', emoji: '🥛', base: 1180 },
  { id: 'pan', name: 'Pan lactal', brand: 'Bimbo', size: '460 g', unit: 'paquete', category: 'panaderia', emoji: '🍞', base: 2350 },
  { id: 'aceite', name: 'Aceite de girasol', brand: 'Natura', size: '1,5 L', unit: 'botella', category: 'almacen', emoji: '🫒', base: 3990 },
  { id: 'fideos', name: 'Fideos tirabuzón', brand: 'Lucchetti', size: '500 g', unit: 'paquete', category: 'almacen', emoji: '🍝', base: 1290 },
  { id: 'arroz', name: 'Arroz largo fino', brand: 'Gallo', size: '1 kg', unit: 'paquete', category: 'almacen', emoji: '🍚', base: 1850 },
  { id: 'azucar', name: 'Azúcar', brand: 'Ledesma', size: '1 kg', unit: 'paquete', category: 'almacen', emoji: '🧂', base: 1490 },
  { id: 'yerba', name: 'Yerba mate', brand: 'Playadito', size: '1 kg', unit: 'paquete', category: 'almacen', emoji: '🧉', base: 4250 },
  { id: 'cafe', name: 'Café molido', brand: 'La Virginia', size: '250 g', unit: 'paquete', category: 'almacen', emoji: '☕', base: 3680 },
  { id: 'harina', name: 'Harina 0000', brand: 'Pureza', size: '1 kg', unit: 'paquete', category: 'almacen', emoji: '🌾', base: 990 },
  { id: 'huevos', name: 'Huevos blancos', brand: 'Granja', size: 'docena', unit: 'maple', category: 'frescos', emoji: '🥚', base: 3200 },
  { id: 'manteca', name: 'Manteca', brand: 'La Serenísima', size: '200 g', unit: 'pan', category: 'lacteos', emoji: '🧈', base: 1750 },
  { id: 'queso', name: 'Queso cremoso', brand: 'La Paulina', size: '500 g', unit: 'horma', category: 'lacteos', emoji: '🧀', base: 4800 },
  { id: 'yogur', name: 'Yogur bebible', brand: 'Ser', size: '1 L', unit: 'botella', category: 'lacteos', emoji: '🥤', base: 2100 },
  { id: 'gaseosa', name: 'Gaseosa cola', brand: 'Coca-Cola', size: '2,25 L', unit: 'botella', category: 'bebidas', emoji: '🥤', base: 3450 },
  { id: 'agua', name: 'Agua mineral', brand: 'Villavicencio', size: '2 L', unit: 'botella', category: 'bebidas', emoji: '💧', base: 1280 },
  { id: 'cerveza', name: 'Cerveza rubia', brand: 'Quilmes', size: '1 L', unit: 'porrón', category: 'bebidas', emoji: '🍺', base: 2250 },
  { id: 'detergente', name: 'Detergente', brand: 'Magistral', size: '750 ml', unit: 'botella', category: 'limpieza', emoji: '🧴', base: 2890 },
  { id: 'lavandina', name: 'Lavandina', brand: 'Ayudín', size: '1 L', unit: 'botella', category: 'limpieza', emoji: '🧪', base: 1190 },
  { id: 'papel', name: 'Papel higiénico', brand: 'Higienol', size: '4 rollos', unit: 'paquete', category: 'limpieza', emoji: '🧻', base: 2650 },
  { id: 'jabon', name: 'Jabón en polvo', brand: 'Skip', size: '800 g', unit: 'paquete', category: 'limpieza', emoji: '🧼', base: 4100 },
  { id: 'tomate', name: 'Tomate triturado', brand: 'Arcor', size: '520 g', unit: 'tetra', category: 'almacen', emoji: '🍅', base: 1090 },
  { id: 'atun', name: 'Atún al natural', brand: 'La Campagnola', size: '170 g', unit: 'lata', category: 'almacen', emoji: '🐟', base: 2480 },
  { id: 'galletitas', name: 'Galletitas dulces', brand: 'Oreo', size: '118 g', unit: 'paquete', category: 'almacen', emoji: '🍪', base: 1320 },
  { id: 'mermelada', name: 'Mermelada de durazno', brand: 'BC', size: '454 g', unit: 'frasco', category: 'almacen', emoji: '🍑', base: 1980 },
]

export const productById = (id: string): SeedProduct | undefined =>
  catalog.find((p) => p.id === id)
