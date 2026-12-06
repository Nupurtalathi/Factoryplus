import * as React from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Bell,
  Cpu,
  Factory,
  IndianRupee,
  LayoutDashboard,
  Menu,
  Pause,
  Play,
  Settings2,
  ShieldAlert,
  Users,
  Wrench,
  X,
  Zap,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { useFactoryStore } from '@/store/useFactoryStore'
import type { AppPage, ShiftId } from '@/types/factory'
import { cn } from '@/utils/cn'

interface NavItem {
  id: AppPage
  label: string
  icon: React.ComponentType<{ className?: string }>
  accent?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'workforce', label: 'Workforce & Shifts', icon: Users },
  { id: 'machines', label: 'Machines', icon: Cpu },
  { id: 'production', label: 'Production', icon: Factory },
  { id: 'safety', label: 'Safety', icon: ShieldAlert },
  { id: 'maintenance', label: 'Maintenance', icon: Wrench },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'financial', label: 'Financial Insights', icon: IndianRupee, accent: true },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [setupOpen, setSetupOpen] = React.useState(false)

  const activePage = useFactoryStore((s) => s.activePage)
  const setActivePage = useFactoryStore((s) => s.setActivePage)
  const backToLanding = useFactoryStore((s) => s.backToLanding)
  const profile = useFactoryStore((s) => s.profile)
  const shifts = useFactoryStore((s) => s.shifts)
  const updateProfile = useFactoryStore((s) => s.updateProfile)
  const simulationRunning = useFactoryStore((s) => s.simulationRunning)
  const toggleSimulation = useFactoryStore((s) => s.toggleSimulation)
  const simulateFault = useFactoryStore((s) => s.simulateFault)
  const alerts = useFactoryStore((s) => s.alerts)
  const machines = useFactoryStore((s) => s.machines)

  const unreadAlerts = alerts.filter((a) => !a.acknowledged).length
  const faultCount = machines.filter((m) => m.status === 'fault').length

  const [companyDraft, setCompanyDraft] = React.useState(profile.companyName)
  const [plantDraft, setPlantDraft] = React.useState(profile.plantName)
  const [targetDraft, setTargetDraft] = React.useState(String(profile.dailyTargetUnits))

  const openSetupModal = () => {
    setCompanyDraft(profile.companyName)
    setPlantDraft(profile.plantName)
    setTargetDraft(String(profile.dailyTargetUnits))
    setSetupOpen(true)
  }

  const handleSaveSetup = (e: React.FormEvent) => {
    e.preventDefault()
    updateProfile({
      companyName: companyDraft.trim() || profile.companyName,
      plantName: plantDraft.trim() || profile.plantName,
      dailyTargetUnits: Math.max(200, Number(targetDraft) || profile.dailyTargetUnits),
    })
    setSetupOpen(false)
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0a1220] text-slate-200 border-r border-slate-800/80">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400 ring-1 ring-teal-400/30">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-white">FactoryPulse</div>
            <div className="text-[11px] text-slate-400">Smart Industrial OS</div>
          </div>
        </div>
        <button
          type="button"
          className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = activePage === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActivePage(item.id)
                setMobileOpen(false)
              }}
              className={cn(
                'flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all cursor-pointer',
                active
                  ? 'bg-teal-600 text-white shadow-sm'
                  : item.accent
                  ? 'bg-white/5 text-teal-300 hover:bg-white/10 hover:text-white'
                  : 'text-slate-300 hover:bg-white/8 hover:text-white'
              )}
            >
              <span className="flex items-center gap-3">
                <Icon className={cn('h-4 w-4', active ? 'text-white' : item.accent ? 'text-teal-400' : 'text-slate-400')} />
                <span>{item.label}</span>
              </span>
              {item.id === 'alerts' && unreadAlerts > 0 && (
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[11px] font-bold',
                    active ? 'bg-white/20 text-white' : 'bg-rose-500 text-white'
                  )}
                >
                  {unreadAlerts}
                </span>
              )}
              {item.id === 'financial' && !active && (
                <span className="rounded-md bg-teal-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-teal-300">
                  AI
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Bottom plant card */}
      <div className="border-t border-white/10 p-4 space-y-2.5">
        <div className="rounded-xl bg-white/5 p-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-400">Active Plant</span>
            <button
              type="button"
              onClick={openSetupModal}
              className="text-[11px] font-medium text-teal-400 hover:text-teal-300 cursor-pointer"
            >
              Edit setup
            </button>
          </div>
          <p className="mt-1 truncate text-xs font-semibold text-white">{profile.plantName}</p>
          <p className="truncate text-[11px] text-slate-400">{profile.location}</p>
        </div>

        <button
          type="button"
          onClick={backToLanding}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to landing page
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-[#060b14] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/75" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 w-68 max-w-[85vw] h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Control Bar */}
        <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#0a1220]/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 lg:hidden cursor-pointer"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
                    {NAV_ITEMS.find((n) => n.id === activePage)?.label}
                  </h1>
                  <Badge variant={simulationRunning ? 'operating' : 'idle'} dot>
                    {simulationRunning ? 'Live Simulation' : 'Paused'}
                  </Badge>
                  {faultCount > 0 && (
                    <Badge variant="fault" dot className="hidden sm:inline-flex">
                      {faultCount} Machine Fault{faultCount > 1 ? 's' : ''}
                    </Badge>
                  )}
                </div>
                <p className="hidden text-xs text-slate-400 sm:block">
                  {profile.companyName} · {profile.plantName}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={profile.activeShiftId}
                onChange={(e) => updateProfile({ activeShiftId: e.target.value as ShiftId })}
                className="h-8 w-auto text-xs font-medium"
                aria-label="Active shift"
              >
                {shifts.map((sh) => (
                  <option key={sh.id} value={sh.id}>
                    {sh.name}
                  </option>
                ))}
              </Select>

              <Button
                variant="outline"
                size="sm"
                onClick={toggleSimulation}
                title={simulationRunning ? 'Pause live telemetry loop' : 'Resume live telemetry loop'}
              >
                {simulationRunning ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-slate-300" />
                    <span className="hidden sm:inline">Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-teal-400" />
                    <span className="hidden sm:inline">Resume</span>
                  </>
                )}
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={openSetupModal}
                className="hidden md:inline-flex"
              >
                <Settings2 className="h-3.5 w-3.5" />
                Setup
              </Button>

              <Button
                variant="destructive"
                size="sm"
                onClick={simulateFault}
                className="shadow-xs"
              >
                <Zap className="h-3.5 w-3.5" />
                Simulate fault
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl space-y-6">{children}</div>
        </main>
      </div>

      {/* Factory Setup Modal */}
      <Modal
        open={setupOpen}
        onClose={() => setSetupOpen(false)}
        title="Factory Setup"
        description="Configure your plant identity and daily output benchmark."
      >
        <form onSubmit={handleSaveSetup} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Company Name</label>
            <Input value={companyDraft} onChange={(e) => setCompanyDraft(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Plant / Facility Name</label>
            <Input value={plantDraft} onChange={(e) => setPlantDraft(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Daily Target Units</label>
            <Input
              type="number"
              min={200}
              max={10000}
              value={targetDraft}
              onChange={(e) => setTargetDraft(e.target.value)}
              required
            />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
              Changes immediately flow into Dashboard & Financial Insights.
            </span>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setSetupOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save factory setup</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
