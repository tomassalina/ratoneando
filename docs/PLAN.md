# Ratoneando 2.0 — Plan maestro de implementación

> **Documento de ingeniería.** Traduce las 5 etapas de `docs/*.pdf` (tema,
> modelo preliminar, historias de usuario, escenarios/casos de uso y
> especificación de requerimientos) en una aplicación demo **React + TypeScript**,
> **100% en memoria** (sin backend ni base de datos), totalmente funcional de
> punta a punta y con una identidad visual propia: **"Almacén porteño / Ticket"**.

---

## 0. Qué es Ratoneando 2.0 (síntesis del dominio)

En un contexto de alta inflación, el argentino reparte su compra entre varios
supermercados para ahorrar (el **71,4%** visita 2+ locales según la encuesta de
la Etapa 1). El problema: comparar precios, entender promociones bancarias con
letra chica y calcular si **vale la pena** moverse de local es manual, lento y
fragmentado.

**Ratoneando 2.0** arma un **carrito optimizado** que minimiza el **costo total
real = productos + traslado**, aplicando promociones bancarias y decidiendo
automáticamente si conviene **consolidar** la compra en un solo local o
**dividirla** entre varios. No vende, no cobra, no hace delivery: **recomienda**.

### La regla de negocio estrella (Etapa 0 + CU-10)

> Si dividir la compra ahorra **menos del 5%**, recomendar comprar todo en un
> solo lugar (el traslado se come el ahorro). Si el ahorro supera un **umbral
> configurable (~15%)**, presentar la **ruta de compra dividida** por sucursales.
> Entre 5% y 15%, mostrar ambas y explicar el trade-off. Siempre se respeta la
> variable que el usuario prioriza: **tiempo** o **costo**.

---

## 1. Alcance de la demo

La demo cubre **todos los actores** del sistema y **todos los casos de uso del
MVP + V1**, con los flujos críticos de cada rol funcionando sobre datos mockeados
en memoria. Auth queda **fuera** (la Etapa 4 excluye explícitamente
registración/login); se reemplaza por un **selector de rol** en el header para
recorrer el sistema como cualquier actor.

| Versión | Incluido en la demo | Casos de uso |
| --- | --- | --- |
| **MVP** | ✅ Completo | CU-05, CU-08, CU-09, CU-10, CU-18, CU-25, CU-26 |
| **V1** | ✅ Completo | CU-11, CU-12, CU-13, CU-14, CU-21, CU-23, CU-24, CU-27 |
| **V2** | ⚠️ Selectivo (vistas livianas) | CU-15, CU-17, CU-19, CU-20, CU-28 |
| **Auth (CU-01..04, 06, 07)** | ❌ Fuera de alcance (consigna) | — reemplazado por selector de rol |
| **Backlog (CU-29, B-01..06)** | ❌ Fuera | — |

### Actores → vistas

| Actor | Vistas principales |
| --- | --- |
| **Ahorrista** | Inicio · Mi lista · Comparar precios · **Carrito optimizado** · Mi ahorro · Mi perfil |
| **Colaborador** | Cargar precio · Mis aportes · Ranking · Canjear puntos |
| **Administrador** | Cola de validación · Colaboradores · Integraciones externas |
| **Supermercado** | Reporte de posición competitiva |
| **Banco** | Gestionar promociones · Métricas de uso |
| **Estación de servicio** | Métricas de tránsito sugerido (V2, liviano) |

---

## 2. Trazabilidad: requerimientos → implementación

| RF | Descripción | Dónde se implementa |
| --- | --- | --- |
| RF-01 | Crear/editar/eliminar productos de la lista | `features/shopping-list` + store `list` |
| RF-02 | Mostrar precio actual por súper, comparar, indicar antigüedad | `features/price-compare` + `selectors/prices` |
| RF-03 | Generar carrito optimizado (costo total real) | `domain/optimizer.ts` (núcleo) |
| RF-04 | Aplicar promociones bancarias + ahorro estimado | `domain/promotions.ts` |
| RF-05 | Costo y tiempo de traslado según medio | `domain/travel.ts` |
| RF-06 | Distancia/tiempo de ruta multipunto (Google Maps) | `integrations/maps.mock.ts` |
| RF-07 | Resumen de ahorro acumulado | `features/savings` + store `savings` |
| RF-08 | Mantener preferencias (zona, tarjetas, vehículo, consumo) | `features/profile` |
| RF-09 | Colaborador carga precio con evidencia (pendiente) | `features/contribute` |
| RF-10 | Admin aprueba/rechaza precios cargados | `features/admin/validation-queue` |
| RF-11 | Admin da de baja colaboradores | `features/admin/collaborators` |
| RF-12 | Banco carga/edita/baja promociones | `features/bank/promotions` |
| RF-13 | Reporte de posición competitiva al súper | `features/market/report` |
| RF-14 | Métricas de uso de promos al banco | `features/bank/metrics` |
| RF-15 | Admin activa/desactiva/monitorea integraciones | `features/admin/integrations` |

| RNF | Cómo se honra en la demo |
| --- | --- |
| RNF-01 Rendimiento | Optimizador síncrono y O(productos×sucursales); micro-delay simulado <1s con feedback "Calculando…" |
| RNF-02 Actualidad del dato | `freshnessDays`; precios > 14 días se **excluyen** del cálculo; > 7 días muestran **advertencia visual** |
| RNF-03 Tolerancia a fallos | Toggles de integración (Maps/bancos). Si están OFF → degradación informada (estimación lineal / sin promos) |
| RNF-04 Usabilidad | Tiempo de traslado con **igual o mayor protagonismo** que el ahorro $; selector de variable a priorizar; **explicación de por qué** aplica/no aplica cada promo |
| RNF-05 Seguridad/privacidad | Solo se guarda **tipo** de tarjeta (nunca números); "derecho al olvido" = reset de perfil |
| RNF-06 Escalabilidad/mantenibilidad | Integraciones detrás de **adaptadores** (`integrations/*`) intercambiables sin tocar el optimizador |

---

## 3. Arquitectura

Carpeta `src/` organizada por **dominio + features** (screaming architecture
liviana, sin sobre-ingeniería para una demo):

```
src/
  domain/            # lógica pura, sin React, testeable
    types.ts         # entidades del modelo
    optimizer.ts     # RF-03: el algoritmo de carrito óptimo
    promotions.ts    # RF-04: aplicación de promos bancarias
    travel.ts        # RF-05: costo/tiempo de traslado por medio
    money.ts         # formato AR$ y helpers de moneda
    freshness.ts     # RNF-02: antigüedad y vigencia de precios
  integrations/      # adaptadores externos mockeados (RNF-06)
    maps.mock.ts     # RF-06: ruta multipunto, distancia, tiempo
    banks.mock.ts    # promociones vigentes
    fuel.mock.ts     # precio de nafta por estación
  data/              # datos seed mockeados (catálogo, súper, precios…)
    catalog.ts  branches.ts  prices.ts  banks.ts  collaborators.ts
  store/             # estado en memoria (React context + reducer)
    AppStore.tsx     # provider, estado global, acciones
    selectors.ts     # consultas derivadas memoizadas
  features/          # una carpeta por área funcional / rol
    ahorrista/  colaborador/  admin/  banco/  supermercado/  estacion/
  components/        # UI compartida del design system
    ui/              # Tag, Ticket, Button, Field, Stamp, PriceLeader…
    layout/          # AppShell, Header, RoleSwitcher, Nav
  App.tsx  main.tsx  index.css
```

### Estado en memoria

Un único **store** (Context + `useReducer`) mantiene todo el estado: usuario,
listas, carritos, aportes pendientes, promociones, colaboradores, toggles de
integración y resumen de ahorro. **Nada persiste** (recarga = estado seed). Las
acciones (`ADD_LIST_ITEM`, `OPTIMIZE_CART`, `APPROVE_PRICE`, `SAVE_PROMO`…)
mutan el estado y disparan recálculos. El "tiempo real" de los precios se simula
con timestamps relativos a `Date.now()` al cargar el seed.

---

## 4. El optimizador (RF-03 — corazón del sistema)

Entrada: lista de compra `[{productId, qty}]`, perfil del usuario (zona,
tarjetas, medio de transporte, vehículo, variable priorizada), umbral de ahorro.

Algoritmo:

1. **Recuperar precios vigentes** (CU-09 «include»): por producto, precios
   `approved` con antigüedad ≤ 14 días en sucursales de la zona. Producto sin
   datos → marcado `sin datos`, excluido, informado (flujo 2a).
2. **Baseline "todo en un local"**: para cada sucursal, costo de cubrir la lista
   ahí. El mejor single-store es la referencia de ahorro.
3. **Óptimo por producto**: asignar cada producto a su sucursal más barata
   (puede abarcar N locales). Desempate: **menor cantidad de locales** (flujo 3a).
4. **Promociones** (CU-11 «extend»): por subtotal de cada sucursal, aplicar
   promos según tarjetas del usuario, día y monto mínimo, hasta el tope. No se
   combinan promos mutuamente excluyentes (RN-07): se elige la de mayor ahorro.
5. **Traslado** (CU-12/13 «extend»): si el óptimo abarca >1 local, calcular ruta
   multipunto (Maps mock) y costo según medio:
   - **Auto**: `distanciaKm × (consumo L/100km ÷ 100) × precioNafta`
   - **Transporte público**: `boleto × tramos`
   - **A pie / bici**: costo $0, pero **tiempo** ponderado
6. **Decisión (regla estrella)**: `ahorroPct = (single − split) / single`.
   - `< 5%` → **Consolidar** (el traslado anula el ahorro).
   - `≥ umbral (15% por defecto)` → **Dividir** y mostrar ruta.
   - intermedio → mostrar ambas, recomendación blanda a consolidar.
   - Si el usuario prioriza **tiempo**, penalizar rutas largas aunque ahorren.
7. **Resultado**: asignación producto→súper, costo productos, costo y tiempo de
   traslado, total real, ahorro $ y %, promos aplicadas con su explicación,
   advertencias (datos viejos, sin conexión, sin promos).

Estados del carrito (Etapa 0): `en_preparacion → calculando → sugerido →
en_ejecucion → finalizado`. Al finalizar, suma al **resumen de ahorro** (CU-14).

Degradación (RNF-03 / flujos 2a, 7a): Maps OFF → estimación por distancia lineal
("cálculo aproximado"); bancos OFF → sin promos, informado; sin precios →
resultado parcial informado.

---

## 5. Sistema de diseño — "Almacén porteño / Ticket"

Objetivo declarado por el usuario: **único, no-template, que no parezca AI**.

- **Paleta**: papel crema (`paper #f3ead7`), tinta cálida casi negra
  (`ink #211a12`), **rojo oferta** (`oferta #d23b22`), mostaza
  (`mostaza #e3a72c`), verde ahorro (`verde #2f6b43`), cielo info (`cielo`).
- **Tipografía**: **Fraunces** (display serif con carácter) para titulares ·
  **Archivo** (grotesca) para cuerpo · **Space Mono** para **precios y tickets**.
- **Motivos**: etiqueta de góndola (`.tag`), **ticket de caja con borde rasgado**
  (`.ticket--torn`), sombra dura sin blur (`.card--raise`, estilo sello),
  líneas punteadas tipo recibo (`.leader`), sellos de oferta (`.stamp`).
- **Grilla papel**: fondo con grano sutil + retícula tipo planilla contable.
- **Anti-patrones evitados**: nada de gradientes violeta SaaS, ni glassmorphism,
  ni sombras difusas, ni Inter por todos lados, ni hero centrado genérico.

Tokens y componentes base ya viven en `src/index.css` (`@theme` de Tailwind v4).

---

## 6. Datos mockeados (seed)

- **Cadenas**: Coto, Carrefour, Día, Jumbo/Disco/Vea, ChangoMás + un
  **almacén/chino de barrio** (hallazgo clave de la encuesta) y un mayorista.
- **Sucursales**: 2–3 por cadena en zonas (CABA centro/norte, GBA norte) con
  distancias mock al usuario.
- **Catálogo**: ~24 productos de góndola normalizados (Actor C: misma "Leche 1L"
  = misma entidad comparable entre cadenas), con categoría y unidad.
- **Precios**: múltiples entries por producto×sucursal con timestamps variados
  (frescos, > 7 días con advertencia, > 14 días excluidos) y estado
  approved/pending para alimentar la cola de validación.
- **Bancos y promos**: Galicia, Santander, BBVA, Macro con promos reales-ish
  (día, tarjeta, %, tope, monto mínimo).
- **Colaboradores**: con puntos, badges, aportes pendientes y un caso "malicioso"
  para la baja del admin.
- **Estaciones / nafta**: precios por estación para el cálculo de traslado.

---

## 7. Fases de build (cada una = un commit)

1. ✅ **Setup Tailwind v4** + design system base. *(hecho)*
2. ✅ **Plan maestro** (este documento). *(hecho)*
3. **Dominio + datos**: `types`, `money`, `freshness`, `optimizer`,
   `promotions`, `travel`, integraciones mock, seed completo. Lógica pura.
4. **Store + UI kit + AppShell**: context/reducer, selectores, componentes del
   design system, header con **selector de rol** y navegación.
5. **Ahorrista (la estrella)**: Inicio, Mi lista, Comparar precios, **Carrito
   optimizado** (con animación de "Calculando" y la regla estrella), Mi ahorro,
   Mi perfil.
6. **Colaborador + Administrador**: cargar precio con evidencia, cola de
   validación, gestión de colaboradores, integraciones con toggles + logs.
7. **Banco + Supermercado + Estación**: promociones, métricas de uso, reporte de
   posición competitiva, tránsito sugerido.
8. **Pulido**: estados vacíos, responsive, microinteracciones, accesibilidad,
   verificación de build y revisión final.

---

## 8. Fuera de alcance (explícito)

No hay pagos, ni delivery, ni stock en tiempo real, ni autenticación real, ni
backend, ni persistencia, ni llamadas reales a Google Maps / bancos / estaciones
(todo mockeado tras adaptadores). Productos fuera del rubro supermercado quedan
afuera. Estos límites provienen directamente de las Etapas 0, 1 y 4.
