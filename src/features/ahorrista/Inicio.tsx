import { useApp } from '../../store/AppStore'
import { branches } from '../../data/branches'
import { fetchPromotions } from '../../integrations/banks.mock'
import { RADIUS_KM } from '../../store/selectors'
import { nowMs } from '../../domain/clock'
import { Button, Card, Stamp, Ticket } from '../../components/ui'

const STEPS = [
  { n: '01', t: 'Armá tu lista', d: 'Cargá los productos que querés comprar.' },
  { n: '02', t: 'Ratoneamos', d: 'Comparamos góndolas, promos y traslado.' },
  { n: '03', t: 'Comprás vivo', d: 'Te decimos dónde pagar menos en total.' },
]

export function Inicio({ onOptimize }: { onOptimize: () => void }) {
  const { list, profile, promotions, integrations } = useApp()
  const localesCerca = branches.filter((b) => b.distanceKm <= RADIUS_KM).length
  const promosActivas = fetchPromotions(promotions, integrations.banks, nowMs()).filter(
    (p) => profile.cardIds.includes(p.cardId),
  ).length

  return (
    <div className="space-y-8">
      {/* — Editorial hero — */}
      <section className="grid grid-cols-1 items-center gap-6 md:grid-cols-[1.3fr_1fr]">
        <div className="min-w-0">
          <Stamp className="text-oferta">El ahorro es una changa que hacemos por vos</Stamp>
          <h1 className="mt-3 text-[2.6rem] leading-[0.95] sm:text-6xl lg:text-7xl">
            Comprá vivo,
            <br />
            <span className="italic text-oferta">pagá menos.</span>
          </h1>
          <p className="mt-4 max-w-md text-ink-soft">
            En plena inflación, dividir la compra entre supermercados ahorra plata
            — pero a veces el viaje se la come. Ratoneando calcula el{' '}
            <strong>costo total real</strong> y te dice dónde conviene comprar.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={onOptimize} className="text-base">
              Optimizar mi carrito →
            </Button>
            <span className="self-center font-mono text-sm text-ink-soft">
              {list.length} producto(s) en tu lista
            </span>
          </div>
        </div>

        {/* a little receipt mock */}
        <Ticket className="min-w-0 rotate-1 p-5" torn>
          <p className="text-center font-mono text-xs tracking-widest text-ink-soft">
            ★ RATONEANDO 2.0 ★
          </p>
          <div className="my-3 border-t-2 border-dashed border-ink-faint" />
          <div className="space-y-1 font-mono text-sm">
            <Row a="Carrito Coto" b="$ 9.110" />
            <Row a="Carrito Día" b="$ 8.420" />
            <Row a="Dividido" b="$ 7.640" highlight />
            <Row a="Traslado" b="+ $ 380" />
          </div>
          <div className="my-3 border-t-2 border-dashed border-ink-faint" />
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-bold">Ahorrás</span>
            <span className="tabular text-2xl font-black text-verde">15,4%</span>
          </div>
        </Ticket>
      </section>

      {/* — Stats — */}
      <section className="grid gap-3 sm:grid-cols-3">
        <Stat value={String(localesCerca)} label="Locales en tu zona" />
        <Stat value={String(promosActivas)} label="Promos para tus tarjetas" />
        <Stat value="24" label="Productos en el catálogo" />
      </section>

      {/* — How it works — */}
      <section>
        <Stamp className="text-ink-soft">Cómo funciona</Stamp>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          {STEPS.map((s) => (
            <Card key={s.n} className="p-5">
              <p className="font-display text-4xl font-black text-oferta">{s.n}</p>
              <h3 className="mt-2 text-xl">{s.t}</h3>
              <p className="mt-1 text-sm text-ink-soft">{s.d}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* — The rule — */}
      <section>
        <Card className="border-l-[6px] border-l-oferta p-5">
          <Stamp className="text-oferta">La regla de oro</Stamp>
          <p className="mt-2 max-w-2xl">
            Si dividir la compra ahorra <strong>menos del 5%</strong>, te
            recomendamos comprar todo junto: el traslado no lo justifica. Si el
            ahorro supera tu <strong>umbral</strong> (15% por defecto), te armamos
            la ruta dividida por sucursales. Vos elegís priorizar tiempo o costo.
          </p>
        </Card>
      </section>
    </div>
  )
}

function Row({ a, b, highlight }: { a: string; b: string; highlight?: boolean }) {
  return (
    <div className={`flex items-baseline ${highlight ? 'font-bold text-oferta' : ''}`}>
      <span>{a}</span>
      <span className="leader" />
      <span className="tabular">{b}</span>
    </div>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <Card className="p-4">
      <p className="tabular text-4xl font-black">{value}</p>
      <p className="font-mono text-xs uppercase tracking-wide text-ink-soft">{label}</p>
    </Card>
  )
}
