import { useState } from 'react'
import { useApp, useDispatch } from '../../store/AppStore'
import { Tabs } from '../../components/layout/AppShell'
import { MiLista } from './MiLista'
import { Buscar } from './Buscar'
import { CarritoOptimo } from './CarritoOptimo'
import { MiAhorro } from './MiAhorro'
import { MiPerfil } from './MiPerfil'

type View = 'lista' | 'buscar' | 'carrito' | 'ahorro' | 'perfil'

export function AhorristaApp() {
  const { list } = useApp()
  const dispatch = useDispatch()
  const [view, setView] = useState<View>('lista')

  const generate = () => {
    setView('carrito')
    if (list.length > 0) dispatch({ type: 'SET_CART_STATE', state: 'calculando' })
  }

  return (
    <div>
      <Tabs
        active={view}
        onChange={(k) => setView(k as View)}
        items={[
          { key: 'lista', label: 'Mi lista', badge: list.length },
          { key: 'buscar', label: 'Buscar' },
          { key: 'carrito', label: 'Carrito óptimo' },
          { key: 'ahorro', label: 'Mi ahorro' },
          { key: 'perfil', label: 'Perfil' },
        ]}
      />
      {view === 'lista' && <MiLista onGenerate={generate} />}
      {view === 'buscar' && <Buscar />}
      {view === 'carrito' && <CarritoOptimo onBackToList={() => setView('lista')} />}
      {view === 'ahorro' && <MiAhorro />}
      {view === 'perfil' && <MiPerfil />}
    </div>
  )
}
