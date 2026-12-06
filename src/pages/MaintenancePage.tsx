import * as React from 'react'
import { ArrowRight, CheckCircle2, Plus, Wrench } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { useFactoryStore } from '@/store/useFactoryStore'
import type { MaintenanceTask } from '@/types/factory'
import { formatINR } from '@/utils/format'
import { computeMachineRisk } from '@/utils/maintenanceRisk'

export function MaintenancePage() {
  const machines = useFactoryStore((s) => s.machines)
  const maintenanceTasks = useFactoryStore((s) => s.maintenanceTasks)
  const scheduleMaintenance = useFactoryStore((s) => s.scheduleMaintenance)
  const completeMaintenanceTask = useFactoryStore((s) => s.completeMaintenanceTask)

  const [modalOpen, setModalOpen] = React.useState(false)
  const [machineId, setMachineId] = React.useState(machines[0]?.id ?? 'm-01')
  const [title, setTitle] = React.useState('')
  const [type, setType] = React.useState<MaintenanceTask['type']>('predictive')
  const [scheduledDate, setScheduledDate] = React.useState('2026-12-08')
  const [technicianName, setTechnicianName] = React.useState('Arvind Sawant')
  const [estimatedCost, setEstimatedCost] = React.useState('14500')
  const [notes, setNotes] = React.useState('')

  const machineRisks = React.useMemo(
    () =>
      machines
        .map((m) => ({ machine: m, risk: computeMachineRisk(m) }))
        .sort((a, b) => b.risk.score - a.risk.score),
    [machines]
  )

  const openScheduleFor = (mId: string, defaultTitle: string, defaultType: MaintenanceTask['type']) => {
    setMachineId(mId)
    setTitle(defaultTitle)
    setType(defaultType)
    setModalOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    scheduleMaintenance({
      machineId,
      title: title.trim(),
      type,
      scheduledDate,
      technicianName: technicianName.trim() || 'Arvind Sawant',
      estimatedCostINR: Math.max(1000, Number(estimatedCost) || 14500),
      notes: notes.trim() || 'Scheduled via Predictive Maintenance Risk Engine.',
    })
    setTitle('')
    setNotes('')
    setModalOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Predictive Maintenance & Service</h2>
          <p className="text-xs text-slate-400">
            Live sensor risk scoring, upcoming maintenance alerts, and service history
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Schedule maintenance
        </Button>
      </div>

      {/* Pipeline Explanation Strip */}
      <Card className="border-teal-500/30 bg-teal-500/10">
        <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 font-medium text-slate-200">
            <span className="rounded-lg bg-slate-900 px-2.5 py-1 ring-1 ring-slate-700">
              1. Machine Data (hrs, °C, mm/s)
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-teal-400" />
            <span className="rounded-lg bg-slate-900 px-2.5 py-1 ring-1 ring-slate-700">
              2. Telemetry Analysis
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-teal-400" />
            <span className="rounded-lg bg-slate-900 px-2.5 py-1 ring-1 ring-slate-700">
              3. Predictive Risk Score (0–100)
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-teal-400" />
            <span className="rounded-lg bg-teal-600 px-2.5 py-1 text-white font-semibold">
              4. Preventive Maintenance
            </span>
          </div>
          <span className="text-[11px] font-semibold text-teal-300">
            {machineRisks.filter((r) => r.risk.score >= 60).length} high-risk machines flagged
          </span>
        </CardContent>
      </Card>

      {/* Predictive Risk Scores Grid */}
      <Card>
        <CardHeader>
          <CardTitle>Predictive Failure Risk Score by Machine</CardTitle>
          <CardDescription>
            Sorted highest risk first — schedule service before unplanned downtime hits revenue
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {machineRisks.map(({ machine, risk }) => (
              <div
                key={machine.id}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{machine.code}</span>
                      <span className="text-xs font-medium text-slate-300 truncate max-w-[170px]">
                        {machine.name}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      {Math.round(machine.usageHours)}/{machine.serviceIntervalHours}h ·{' '}
                      {machine.temperatureC}°C · {machine.vibrationMmS} mm/s
                    </p>
                  </div>
                  <Badge
                    variant={
                      risk.tier === 'critical'
                        ? 'fault'
                        : risk.tier === 'high' || risk.tier === 'moderate'
                        ? 'idle'
                        : 'operating'
                    }
                    dot
                  >
                    Risk {risk.score}
                  </Badge>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full ${
                      risk.score >= 80
                        ? 'bg-rose-500'
                        : risk.score >= 60
                        ? 'bg-amber-500'
                        : 'bg-teal-500'
                    }`}
                    style={{ width: `${risk.score}%` }}
                  />
                </div>

                <p className="text-[11px] text-slate-400">{risk.drivers[0]}</p>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] font-medium text-slate-500">
                    Next: {machine.nextServiceDate}
                  </span>
                  <Button
                    size="sm"
                    variant={risk.score >= 60 ? 'default' : 'outline'}
                    onClick={() =>
                      openScheduleFor(
                        machine.id,
                        `${risk.tier === 'critical' ? 'Emergency' : 'Predictive'} service for ${machine.code}`,
                        risk.tier === 'critical' ? 'corrective' : 'predictive'
                      )
                    }
                  >
                    <Wrench className="h-3 w-3" />
                    Schedule
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Schedule & Service History */}
      <Card>
        <CardHeader>
          <CardTitle>Maintenance Schedule & Service History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-3 font-semibold">Machine</th>
                  <th className="pb-3 font-semibold">Task</th>
                  <th className="pb-3 font-semibold">Type</th>
                  <th className="pb-3 font-semibold">Scheduled Date</th>
                  <th className="pb-3 font-semibold">Technician</th>
                  <th className="pb-3 font-semibold">Est. Cost</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {maintenanceTasks.map((t) => {
                  const m = machines.find((x) => x.id === t.machineId)
                  return (
                    <tr key={t.id} className="hover:bg-slate-800/35">
                      <td className="py-3 font-semibold text-white">{m?.code ?? t.machineId}</td>
                      <td className="py-3 pr-3">
                        <div className="font-medium text-slate-100">{t.title}</div>
                        <div className="text-[11px] text-slate-400">{t.notes}</div>
                      </td>
                      <td className="py-3 capitalize text-slate-400">{t.type}</td>
                      <td className="py-3 text-slate-300">{t.scheduledDate}</td>
                      <td className="py-3 text-slate-300">{t.technicianName}</td>
                      <td className="py-3 font-medium tabular-nums text-slate-200">
                        {formatINR(t.estimatedCostINR)}
                      </td>
                      <td className="py-3">
                        <Badge
                          variant={
                            t.status === 'completed'
                              ? 'operating'
                              : t.status === 'overdue'
                              ? 'fault'
                              : 'idle'
                          }
                          dot
                        >
                          {t.status}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">
                        {t.status !== 'completed' ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => completeMaintenanceTask(t.id)}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                            Complete
                          </Button>
                        ) : (
                          <span className="text-[11px] text-slate-500">Logged</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Schedule Maintenance Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Maintenance Work Order"
        description="Assign technician and window; completing it clears machine faults."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Machine</label>
              <Select value={machineId} onChange={(e) => setMachineId(e.target.value)}>
                {machines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.code} · {m.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Service Type</label>
              <Select
                value={type}
                onChange={(e) => setType(e.target.value as MaintenanceTask['type'])}
              >
                <option value="predictive">Predictive</option>
                <option value="preventive">Preventive</option>
                <option value="corrective">Corrective</option>
              </Select>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-300">Work Order Title</label>
            <Input
              placeholder="e.g. Hydraulic seal replacement & pressure test"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Date</label>
              <Input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Technician</label>
              <Input value={technicianName} onChange={(e) => setTechnicianName(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Cost Est. (₹)</label>
              <Input
                type="number"
                value={estimatedCost}
                onChange={(e) => setEstimatedCost(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-300">Technician Notes</label>
            <Textarea
              placeholder="Parts required, lockout instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create work order</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
