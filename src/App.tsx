import * as React from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { AlertsPage } from '@/pages/AlertsPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { FinancialPage } from '@/pages/FinancialPage'
import { LandingPage } from '@/pages/LandingPage'
import { MachinesPage } from '@/pages/MachinesPage'
import { MaintenancePage } from '@/pages/MaintenancePage'
import { ProductionPage } from '@/pages/ProductionPage'
import { SafetyPage } from '@/pages/SafetyPage'
import { WorkforcePage } from '@/pages/WorkforcePage'
import { useFactoryStore } from '@/store/useFactoryStore'

export default function App() {
  const view = useFactoryStore((s) => s.view)
  const activePage = useFactoryStore((s) => s.activePage)
  const simulationTick = useFactoryStore((s) => s.simulationTick)

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      simulationTick()
    }, 3500)
    return () => window.clearInterval(timer)
  }, [simulationTick])

  if (view === 'landing') {
    return <LandingPage />
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />
      case 'workforce':
        return <WorkforcePage />
      case 'machines':
        return <MachinesPage />
      case 'production':
        return <ProductionPage />
      case 'safety':
        return <SafetyPage />
      case 'maintenance':
        return <MaintenancePage />
      case 'alerts':
        return <AlertsPage />
      case 'financial':
        return <FinancialPage />
    }
  }

  return <AppShell>{renderPage()}</AppShell>
}
