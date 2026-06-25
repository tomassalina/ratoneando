import { useState } from 'react'
import { useApp, useDispatch } from '../../store/AppStore'
import { Tabs } from '../../components/layout/AppShell'
import { Inicio } from './Inicio'
import { MiLista } from './MiLista'
import { CompararPrecios } from './CompararPrecios'
import { CarritoOptimizado } from './CarritoOptimizado'
import { MiAhorro } from './MiAhorro'
import { MiPerfil } from './MiPerfil'

type View = 'inicio' | 'lista' | 'comparar' | 'carrito' | 'ahorro' | 'perfil'

export function AhorristaApp() {
  const { list } = useApp()
  const dispatch = useDispatch()
  const [view, setView] = useState<View>('inicio')

  const goOptimize = () => {
    setView('carrito')
    if (list.length > 0) dispatch({ type: 'SET_CART_STATE', state: 'calculando' })
  }

  return (
    <div>
      <Tabs
        active={view}
        onChange={(k) => setView(k as View)}
        items={[
          { key: 'inicio', label: 'Inicio' },
          { key: 'lista', label: 'Mi lista', badge: list.length },
          { key: 'comparar', label: 'Comparar' },
          { key: 'carrito', label: 'Carrito' },
          { key: 'ahorro', label: 'Mi ahorro' },
          { key: 'perfil', label: 'Perfil' },
        ]}
      />

      {view === 'inicio' && <Inicio onOptimize={goOptimize} />}
      {view === 'lista' && <MiLista onOptimize={goOptimize} />}
      {view === 'comparar' && <CompararPrecios />}
      {view === 'carrito' && <CarritoOptimizado />}
      {view === 'ahorro' && <MiAhorro />}
      {view === 'perfil' && <MiPerfil />}
    </div>
  )
}
