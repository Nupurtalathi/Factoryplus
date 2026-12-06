import * as React from 'react'
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Cpu,
  Factory,
  HeartPulse,
  ShieldAlert,
  Users,
  Wrench,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { useFactoryStore } from '@/store/useFactoryStore'
import { formatNumber, formatRelativeTime } from '@/utils/format'
import { computeMachineRisk } from '@/utils/maintenanceRisk'

export function DashboardPage() {
  const workers = useFactoryStore((s) => s.workers)
  const machines = useFactoryStore((s) => s.machines)
  const batches = useFactoryStore((s) => s.batches)
  const hourlySeries = useFactoryStore((s) => s.hourlySeries)
  const safetyIncidents = useFactoryStore((s) => s.safetyIncidents)
  const alerts = useFactoryStore((s) => s.alerts)
  const profile = useFactoryStore((s) => s.profile)
  const shifts = useFactoryStore((s) => s.shifts)
  const setActivePage = useFactoryStore((s) => s.setActivePage)
  const acknowledgeAlert = useFactoryStore((s) => s.acknowledgeAlert)

  const presentWorkers = workers.filter((w) => w.attendance === 'present' || w.attendance === 'late')
  const activeShiftWorkers = presentWorkers.filter((w) => w.shiftId === profile.activeShiftId)
  const activeShift = shifts.find((sh) => sh.id === profile.activeShiftId)

  const operatingMachines = machines.filter((m) => m.status === 'operating')
  const idleMachines = machines.filter((m) => m.status === 'idle')
  const faultMachines = machines.filter((m) => m.status === 'fault')

  const totalProduced = batches.reduce((sum, b) => sum + b.producedUnits, 0)
  const totalTarget = batches.reduce((sum, b) => sum + b.targetUnits, 0)
  const prodPct = totalTarget > 0 ? Math.round((totalProduced / totalTarget) * 100) : 0

  const openSafety = safetyIncidents.filter((s) => s.status !== 'resolved')

  const machineRisks = React.useMemo(
    () =>
      machines
        .map((m) => ({ machine: m, risk: computeMachineRisk(m) }))
        .sort((a, b) => b.risk.score - a.risk.score),
    [machines]
  )
  const topMaintenanceNeeds = machineRisks.filter((r) => r.risk.score >= 55)

  const avgUptime =
    machines.length > 0
      ? machines.reduce((s, m) => s + m.uptimePct, 0) / machines.length
      : 90
  const healthScore = Math.max(
    40,
    Math.min(
      99,
      Math.round(
        avgUptime * 0.42 +
          Math.min(100, prodPct) * 0.35 +
          Math.max(0, 100 - openSafety.length * 10) * 0.13 +
          Math.max(0, 100 - faultMachines.length * 15) * 0.1
      )
    )
  )

  const activeAlerts = alerts.filter((a) => !a.acknowledged)

  return (
    <div className="space-y-6">
      {/* Top Row: KPI Cards + Factory Health Score */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {/* Factory Health Score Card */}
        <Card className="bg-gradient-to-br from-slate-900 via-[#0d192b] to-teal-950/60 border-teal-500/30 xl:col-span-1">
          <CardContent className="p-5 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">Factory Health Score</span>
              <HeartPulse className="h-4 w-4 text-teal-400" />
            </div>
            <div className="my-3 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold tracking-tight text-white">
                {healthScore}
              </span>
              <span className="text-xs font-semibold text-teal-400">/ 100</span>
            </div>
            <div className="space-y-1.5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-teal-400 transition-all duration-500"
                  style={{ width: `${healthScore}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-300">
                {healthScore >= 85
                  ? 'Optimal operating posture'
                  : healthScore >= 70
                  ? 'Watchlist: resolve active faults'
                  : 'Action required: high downtime risk'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* KPI 1 */}
        <Card
          className="cursor-pointer transition-colors hover:border-slate-700"
          onClick={() => setActivePage('workforce')}
        >
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">1. Who is working?</span>
              <Users className="h-4 w-4 text-teal-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {activeShiftWorkers.length}{' '}
              <span className="text-sm font-medium text-slate-500">
                / {activeShift?.targetHeadcount ?? 15} on {activeShift?.name.split(' ')[1]}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {presentWorkers.length} present plant-wide ·{' '}
              <span className="font-medium text-teal-400">
                {presentWorkers.filter((w) => !w.assignedMachineId).length} unassigned
              </span>
            </p>
          </CardContent>
        </Card>

        {/* KPI 2 */}
        <Card
          className="cursor-pointer transition-colors hover:border-slate-700"
          onClick={() => setActivePage('machines')}
        >
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">2. Machines running?</span>
              <Cpu className="h-4 w-4 text-teal-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {operatingMachines.length}{' '}
              <span className="text-sm font-medium text-slate-500">/ {machines.length}</span>
            </p>
            <div className="mt-1 flex items-center gap-2 text-xs">
              <span className="font-medium text-amber-400">{idleMachines.length} idle</span>
              <span className="text-slate-600">·</span>
              <span className="font-medium text-rose-400">{faultMachines.length} fault</span>
            </div>
          </CardContent>
        </Card>

        {/* KPI 3 & 4 */}
        <Card
          className="cursor-pointer transition-colors hover:border-slate-700"
          onClick={() => setActivePage('production')}
        >
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">3–4. Output & batches</span>
              <Factory className="h-4 w-4 text-teal-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {formatNumber(totalProduced)}{' '}
              <span className="text-sm font-medium text-slate-500">
                / {formatNumber(totalTarget)} units
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-400">
              <span className="font-semibold text-teal-400">{prodPct}%</span> of active target ·{' '}
              {batches.length} batches
            </p>
          </CardContent>
        </Card>

        {/* KPI 5 & 6 */}
        <Card
          className="cursor-pointer transition-colors hover:border-slate-700"
          onClick={() => setActivePage(openSafety.length > 0 ? 'safety' : 'maintenance')}
        >
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">5–6. Safety & service</span>
              <ShieldAlert className="h-4 w-4 text-rose-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {openSafety.length}{' '}
              <span className="text-sm font-medium text-slate-500">open safety</span>
            </p>
            <p className="mt-1 text-xs text-slate-400">
              <span className="font-semibold text-amber-400">
                {topMaintenanceNeeds.length} machines
              </span>{' '}
              need maintenance
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 6-Question Command Matrix */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Q1 · Who is working right now?</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setActivePage('workforce')}>
                Manage <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {activeShiftWorkers.slice(0, 8).map((w) => (
                <span
                  key={w.id}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/70 px-2 py-1 text-xs text-slate-200"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {w.name.split(' ')[0]}
                  {w.assignedMachineId && (
                    <span className="text-[10px] font-semibold text-teal-400">
                      ({machines.find((m) => m.id === w.assignedMachineId)?.code})
                    </span>
                  )}
                </span>
              ))}
              {activeShiftWorkers.length > 8 && (
                <span className="rounded-lg bg-slate-800 px-2 py-1 text-xs font-medium text-slate-300">
                  +{activeShiftWorkers.length - 8} more
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Q3–4 · What & how much is produced?</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setActivePage('production')}>
                Details <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {batches.slice(0, 3).map((b) => {
              const pct = Math.min(100, Math.round((b.producedUnits / b.targetUnits) * 100))
              return (
                <div key={b.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="truncate font-medium text-slate-200">{b.productName}</span>
                    <span className="font-semibold tabular-nums text-slate-300">
                      {b.producedUnits}/{b.targetUnits}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        b.status === 'delayed' ? 'bg-rose-500' : 'bg-teal-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Q5–6 · Safety & Maintenance Watch</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setActivePage('maintenance')}>
                Inspect <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {openSafety.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Zero open safety incidents on floor.
              </div>
            ) : (
              <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div>
                  <p className="font-semibold">{openSafety[0].title}</p>
                  <p className="text-[11px] text-amber-300/80">
                    {openSafety.length} active safety item{openSafety.length > 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            )}

            {machineRisks.slice(0, 2).map(({ machine, risk }) => (
              <div
                key={machine.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs"
              >
                <span className="flex items-center gap-2 font-medium text-slate-200">
                  <Wrench className="h-3.5 w-3.5 text-slate-400" />
                  {machine.code} · {machine.name}
                </span>
                <Badge
                  variant={
                    risk.tier === 'critical'
                      ? 'fault'
                      : risk.tier === 'high'
                      ? 'idle'
                      : 'operating'
                  }
                >
                  Risk {risk.score}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Main Analytics Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>Production vs Target (Live Hourly Trend)</CardTitle>
                <CardDescription>
                  Cumulative shift output updated automatically every few seconds
                </CardDescription>
              </div>
              <Badge variant="teal" dot>
                Target {formatNumber(profile.dailyTargetUnits)} units/day
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={hourlySeries} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="hour" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      backgroundColor: '#0f172a',
                      border: '1px solid #1e293b',
                      color: '#f1f5f9',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="target"
                    name="Hourly Target"
                    stroke="#64748b"
                    strokeDasharray="4 4"
                    fill="transparent"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="actual"
                    name="Actual Output"
                    stroke="#14b8a6"
                    fill="url(#actualGrad)"
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Live Alerts Feed */}
        <Card className="lg:col-span-5 flex flex-col">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Live Alerts Feed</CardTitle>
                <CardDescription>Real-time faults, delays, safety & maintenance signals</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setActivePage('alerts')}>
                View all ({alerts.length})
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 space-y-2.5 overflow-y-auto max-h-[300px]">
            {activeAlerts.length === 0 ? (
              <EmptyState
                icon={<Bell className="h-5 w-5" />}
                title="All alerts acknowledged"
                description="Live operations are running smoothly with no unacknowledged notices."
              />
            ) : (
              activeAlerts.slice(0, 6).map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          alert.severity === 'critical'
                            ? 'fault'
                            : alert.severity === 'warning'
                            ? 'idle'
                            : 'teal'
                        }
                        dot
                      >
                        {alert.category}
                      </Badge>
                      <span className="text-[11px] text-slate-500">
                        {formatRelativeTime(alert.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-100">{alert.title}</p>
                    <p className="text-[11px] leading-snug text-slate-400">{alert.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="shrink-0 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                  >
                    Ack
                  </button>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Machine Status Grid */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Q2 · Live Machine Status Grid (15 Connected Units)</CardTitle>
              <CardDescription>
                Green = Operating · Amber = Idle · Red = Fault — click any machine to inspect
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => setActivePage('machines')}>
              Open Machine Registry
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {machines.map((m) => {
              const assigned = workers.find((w) => w.id === m.assignedWorkerId)
              const badgeVariant =
                m.status === 'operating' ? 'operating' : m.status === 'idle' ? 'idle' : 'fault'
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActivePage('machines')}
                  className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                    m.status === 'fault'
                      ? 'border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/15'
                      : m.status === 'idle'
                      ? 'border-amber-500/30 bg-amber-500/8 hover:bg-amber-500/12'
                      : 'border-slate-800 bg-slate-950/60 hover:border-teal-500/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{m.code}</span>
                    <Badge variant={badgeVariant} dot>
                      {m.status}
                    </Badge>
                  </div>
                  <p className="mt-1.5 truncate text-xs font-medium text-slate-200">{m.name}</p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">
                    {assigned ? `Op: ${assigned.name}` : 'Unassigned'}
                  </p>
                  <div className="mt-2 flex items-center justify-between border-t border-slate-800/80 pt-2 text-[10px] text-slate-400">
                    <span>{m.temperatureC}°C</span>
                    <span>{m.vibrationMmS} mm/s</span>
                    <span>{m.uptimePct}% up</span>
                  </div>
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
