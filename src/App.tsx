import { AppProvider, useApp } from './store/AppStore'
import { AppShell } from './components/layout/AppShell'
import { AhorristaApp } from './features/ahorrista/AhorristaApp'
import { ColaboradorApp } from './features/colaborador/ColaboradorApp'
import { AdminApp } from './features/admin/AdminApp'
import { BancoApp } from './features/banco/BancoApp'
import { SupermercadoApp } from './features/supermercado/SupermercadoApp'
import { EstacionApp } from './features/estacion/EstacionApp'

function RoleRouter() {
  const { role } = useApp()
  switch (role) {
    case 'ahorrista':
      return <AhorristaApp />
    case 'colaborador':
      return <ColaboradorApp />
    case 'admin':
      return <AdminApp />
    case 'banco':
      return <BancoApp />
    case 'supermercado':
      return <SupermercadoApp />
    case 'estacion':
      return <EstacionApp />
  }
}

function App() {
  return (
    <AppProvider>
      <AppShell>
        <RoleRouter />
      </AppShell>
    </AppProvider>
  )
}

export default App
