import * as React from 'react'
import { CheckCircle2, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Input, Select, Textarea } from '@/components/ui/input'
import { useFactoryStore } from '@/store/useFactoryStore'
import type { SafetyIncident } from '@/types/factory'
import { formatINR, formatRelativeTime } from '@/utils/format'

export function SafetyPage() {
  const safetyIncidents = useFactoryStore((s) => s.safetyIncidents)
  const workers = useFactoryStore((s) => s.workers)
  const machines = useFactoryStore((s) => s.machines)
  const reportSafetyIncident = useFactoryStore((s) => s.reportSafetyIncident)
  const updateSafetyIncidentStatus = useFactoryStore((s) => s.updateSafetyIncidentStatus)

  const [title, setTitle] = React.useState('')
  const [type, setType] = React.useState<SafetyIncident['type']>('near_miss')
  const [severity, setSeverity] = React.useState<SafetyIncident['severity']>('medium')
  const [workerId, setWorkerId] = React.useState(workers[0]?.id ?? '')
  const [machineId, setMachineId] = React.useState(machines[0]?.id ?? '')
  const [description, setDescription] = React.useState('')
  const [submittedBanner, setSubmittedBanner] = React.useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    reportSafetyIncident({
      title: title.trim(),
      type,
      severity,
      workerId: workerId || null,
      machineId: machineId || null,
      description:
        description.trim() || 'Floor hazard logged via FactoryPulse safety reporting console.',
    })
    setTitle('')
    setDescription('')
    setSubmittedBanner(true)
    setTimeout(() => setSubmittedBanner(false), 4000)
  }

  const openCount = safetyIncidents.filter((s) => s.status !== 'resolved').length
  const totalSafetyCost = safetyIncidents
    .filter((s) => s.status !== 'resolved')
    .reduce((acc, s) => acc + s.estimatedCostINR, 0)
  const avgSafetyScore = Math.round(
    workers.reduce((acc, w) => acc + w.safetyScore, 0) / Math.max(1, workers.length)
  )

  const workersWithHistory = [...workers]
    .sort((a, b) => b.incidentsCount - a.incidentsCount || a.safetyScore - b.safetyScore)
    .slice(0, 8)

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-400">Open Safety Incidents</p>
            <p className="mt-2 text-2xl font-bold text-white">{openCount}</p>
            <p className="mt-1 text-xs text-slate-400">
              {safetyIncidents.length} total logged this cycle
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-400">Plant Safety Score</p>
            <p className="mt-2 text-2xl font-bold text-teal-400">{avgSafetyScore} / 100</p>
            <p className="mt-1 text-xs text-slate-400">Averaged across {workers.length} workers</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-400">Estimated Exposure</p>
            <p className="mt-2 text-2xl font-bold text-rose-400">{formatINR(totalSafetyCost)}</p>
            <p className="mt-1 text-xs text-slate-400">Flows into Financial Insights cost</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Incident & Hazard Reporting Form */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Report Incident or Hazard</CardTitle>
            <CardDescription>
              Logging an incident creates a live safety alert & updates worker safety history
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {submittedBanner && (
                <div className="flex items-center gap-2 rounded-xl border border-teal-500/30 bg-teal-500/10 p-3 text-xs font-medium text-teal-200">
                  <CheckCircle2 className="h-4 w-4 text-teal-400" />
                  Safety report logged and broadcast to live alerts.
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">Incident Title</label>
                <Input
                  placeholder="e.g. Unshielded spark near Line 2 Welder"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Category</label>
                  <Select
                    value={type}
                    onChange={(e) => setType(e.target.value as SafetyIncident['type'])}
                  >
                    <option value="near_miss">Near Miss</option>
                    <option value="ppe_violation">PPE Violation</option>
                    <option value="equipment_hazard">Equipment Hazard</option>
                    <option value="minor_injury">Minor Injury</option>
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Severity</label>
                  <Select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as SafetyIncident['severity'])}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </Select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Involved Worker</label>
                  <Select value={workerId} onChange={(e) => setWorkerId(e.target.value)}>
                    <option value="">Not specific</option>
                    {workers.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({w.employeeCode})
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Machine / Zone</label>
                  <Select value={machineId} onChange={(e) => setMachineId(e.target.value)}>
                    <option value="">General Floor</option>
                    {machines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.code} · {m.name}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">Description & Immediate Action</label>
                <Textarea
                  placeholder="Describe hazard location, PPE status, and containment..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <Button type="submit" className="w-full" variant="destructive">
                <ShieldAlert className="h-4 w-4" />
                Log safety incident
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Active Safety Feed + Worker Incident History */}
        <div className="lg:col-span-7 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Safety Alerts & Incident Log</CardTitle>
              <CardDescription>Track containment status and resolution</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {safetyIncidents.length === 0 ? (
                <EmptyState
                  icon={<ShieldCheck className="h-5 w-5" />}
                  title="No incidents reported"
                  description="Your floor currently has a clean safety record."
                />
              ) : (
                safetyIncidents.map((inc) => {
                  const w = workers.find((x) => x.id === inc.workerId)
                  const m = machines.find((x) => x.id === inc.machineId)
                  return (
                    <div
                      key={inc.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              inc.severity === 'critical' || inc.severity === 'high'
                                ? 'fault'
                                : inc.severity === 'medium'
                                ? 'idle'
                                : 'neutral'
                            }
                            dot
                          >
                            {inc.severity}
                          </Badge>
                          <span className="text-xs font-semibold text-slate-100">{inc.title}</span>
                        </div>
                        <span className="text-[11px] text-slate-500">
                          {formatRelativeTime(inc.reportedAt)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{inc.description}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-400">
                        <span>
                          Worker: <strong className="text-slate-200">{w?.name ?? 'N/A'}</strong> · Machine:{' '}
                          <strong className="text-slate-200">{m?.code ?? 'Floor'}</strong> · Cost Est:{' '}
                          <strong className="text-slate-200">{formatINR(inc.estimatedCostINR)}</strong>
                        </span>
                        <Select
                          value={inc.status}
                          onChange={(e) =>
                            updateSafetyIncidentStatus(
                              inc.id,
                              e.target.value as SafetyIncident['status']
                            )
                          }
                          className="h-7 w-32 text-xs"
                        >
                          <option value="open">Open</option>
                          <option value="investigating">Investigating</option>
                          <option value="resolved">Resolved</option>
                        </Select>
                      </div>
                    </div>
                  )
                })
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Worker Incident History & Safety Scores</CardTitle>
              <CardDescription>Operators flagged for safety coaching or compliance review</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="pb-2.5 font-semibold">Worker</th>
                      <th className="pb-2.5 font-semibold">Role</th>
                      <th className="pb-2.5 font-semibold">Incidents</th>
                      <th className="pb-2.5 font-semibold text-right">Safety Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {workersWithHistory.map((w) => (
                      <tr key={w.id}>
                        <td className="py-2.5 font-medium text-slate-100">
                          {w.name}{' '}
                          <span className="text-[11px] text-slate-500">({w.employeeCode})</span>
                        </td>
                        <td className="py-2.5 text-slate-400">{w.role}</td>
                        <td className="py-2.5">
                          <Badge variant={w.incidentsCount > 0 ? 'idle' : 'operating'}>
                            {w.incidentsCount} logged
                          </Badge>
                        </td>
                        <td className="py-2.5 text-right font-semibold tabular-nums text-slate-100">
                          {w.safetyScore}/100
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
