import { AppProvider, useApp } from './store/AppStore'
import { AppShell } from './components/layout/AppShell'
import { AhorristaApp } from './features/ahorrista/AhorristaApp'
import { EmptyState } from './components/ui'

function RoleRouter() {
  const { role } = useApp()
  switch (role) {
    case 'ahorrista':
      return <AhorristaApp />
    default:
      return <EmptyState title="En construcción">Esta vista llega en la próxima etapa.</EmptyState>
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
