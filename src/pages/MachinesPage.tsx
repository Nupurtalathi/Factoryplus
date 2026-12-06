import * as React from 'react'
import { AlertTriangle, CheckCircle2, Cpu, Plus, Search, Wrench } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Input, Select, Textarea } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { Tabs } from '@/components/ui/tabs'
import { SKILL_CATALOG } from '@/data/seed'
import { useFactoryStore } from '@/store/useFactoryStore'

export function MachinesPage() {
  const machines = useFactoryStore((s) => s.machines)
  const workers = useFactoryStore((s) => s.workers)
  const registerMachine = useFactoryStore((s) => s.registerMachine)
  const reportMachineFault = useFactoryStore((s) => s.reportMachineFault)
  const resolveMachineFault = useFactoryStore((s) => s.resolveMachineFault)
  const setMachineStatus = useFactoryStore((s) => s.setMachineStatus)

  const [statusFilter, setStatusFilter] = React.useState('all')
  const [search, setSearch] = React.useState('')

  const [registerOpen, setRegisterOpen] = React.useState(false)
  const [code, setCode] = React.useState(`M-${machines.length + 1}`)
  const [name, setName] = React.useState('')
  const [line, setLine] = React.useState('Line 1 · Shafts')
  const [requiredSkill, setRequiredSkill] = React.useState(SKILL_CATALOG[0])
  const [serviceInterval, setServiceInterval] = React.useState('1600')

  const [faultTargetId, setFaultTargetId] = React.useState<string | null>(null)
  const [faultReason, setFaultReason] = React.useState('')

  const filtered = machines.filter((m) => {
    const matchesStatus = statusFilter === 'all' || m.status === statusFilter
    const q = search.trim().toLowerCase()
    const matchesQ =
      !q ||
      m.code.toLowerCase().includes(q) ||
      m.name.toLowerCase().includes(q) ||
      m.line.toLowerCase().includes(q)
    return matchesStatus && matchesQ
  })

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    registerMachine({
      code: code.trim() || `M-${machines.length + 1}`,
      name: name.trim(),
      line,
      requiredSkill,
      serviceIntervalHours: Math.max(400, Number(serviceInterval) || 1500),
    })
    setName('')
    setCode(`M-${machines.length + 2}`)
    setRegisterOpen(false)
  }

  const handleSubmitFault = (e: React.FormEvent) => {
    e.preventDefault()
    if (!faultTargetId) return
    reportMachineFault(
      faultTargetId,
      faultReason.trim() || 'Operator-reported abnormal vibration & thermal alarm'
    )
    setFaultReason('')
    setFaultTargetId(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Machine Registry & Telemetry</h2>
          <p className="text-xs text-slate-400">
            {machines.filter((m) => m.status === 'operating').length} operating ·{' '}
            {machines.filter((m) => m.status === 'idle').length} idle ·{' '}
            {machines.filter((m) => m.status === 'fault').length} fault
          </p>
        </div>
        <Button onClick={() => setRegisterOpen(true)}>
          <Plus className="h-4 w-4" />
          Register machine
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
          <Tabs
            value={statusFilter}
            onChange={setStatusFilter}
            items={[
              { id: 'all', label: 'All', count: machines.length },
              {
                id: 'operating',
                label: 'Operating',
                count: machines.filter((m) => m.status === 'operating').length,
              },
              {
                id: 'idle',
                label: 'Idle',
                count: machines.filter((m) => m.status === 'idle').length,
              },
              {
                id: 'fault',
                label: 'Fault',
                count: machines.filter((m) => m.status === 'fault').length,
              },
            ]}
          />
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search machine code or line..."
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Cpu className="h-5 w-5" />}
          title="No machines match this filter"
          description="Try resetting your status tab or search term."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((m) => {
            const worker = workers.find((w) => w.id === m.assignedWorkerId)
            const usagePct = Math.min(100, Math.round((m.usageHours / m.serviceIntervalHours) * 100))
            return (
              <Card
                key={m.id}
                className={m.status === 'fault' ? 'border-rose-500/40 ring-1 ring-rose-500/20' : ''}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs font-bold text-teal-300 ring-1 ring-slate-700">
                          {m.code}
                        </span>
                        <CardTitle className="text-sm">{m.name}</CardTitle>
                      </div>
                      <CardDescription className="mt-1">
                        {m.line} · Requires: {m.requiredSkill}
                      </CardDescription>
                    </div>
                    <Badge
                      variant={
                        m.status === 'operating'
                          ? 'operating'
                          : m.status === 'idle'
                          ? 'idle'
                          : 'fault'
                      }
                      dot
                    >
                      {m.status}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 text-xs">
                  {m.status === 'fault' && m.faultReason && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-2.5 text-rose-200">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                      <span>{m.faultReason}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-800/80 bg-slate-950/60 p-2.5 text-center">
                    <div>
                      <p className="text-[10px] text-slate-400">Temp</p>
                      <p className="font-semibold text-white">{m.temperatureC}°C</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">Vibration</p>
                      <p className="font-semibold text-white">{m.vibrationMmS} mm/s</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">Uptime</p>
                      <p className="font-semibold text-white">{m.uptimePct}%</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Usage hours</span>
                      <span className="font-semibold tabular-nums text-slate-200">
                        {Math.round(m.usageHours)} / {m.serviceIntervalHours}h ({usagePct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full ${
                          usagePct >= 90 ? 'bg-rose-500' : usagePct >= 75 ? 'bg-amber-500' : 'bg-teal-500'
                        }`}
                        style={{ width: `${usagePct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-800 pt-2.5">
                    <span className="text-slate-400">
                      Operator:{' '}
                      <strong className="text-slate-100">
                        {worker ? worker.name : 'Unassigned'}
                      </strong>
                    </span>

                    <div className="flex items-center gap-1.5">
                      {m.status === 'fault' ? (
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => resolveMachineFault(m.id)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Clear fault
                        </Button>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setMachineStatus(m.id, m.status === 'operating' ? 'idle' : 'operating')
                            }
                          >
                            {m.status === 'operating' ? 'Set idle' : 'Start'}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => setFaultTargetId(m.id)}
                          >
                            <Wrench className="h-3.5 w-3.5" />
                            Fault
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Register Machine Modal */}
      <Modal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        title="Register New Machine"
        description="Add equipment to the shop-floor telemetry registry."
      >
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Machine Code</label>
              <Input value={code} onChange={(e) => setCode(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Production Line</label>
              <Select value={line} onChange={(e) => setLine(e.target.value)}>
                <option value="Line 1 · Shafts">Line 1 · Shafts</option>
                <option value="Line 2 · Chassis">Line 2 · Chassis</option>
                <option value="Line 3 · Housings">Line 3 · Housings</option>
                <option value="Line 4 · QA & Pack">Line 4 · QA & Pack</option>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Machine Name</label>
            <Input
              placeholder="e.g. Precision CNC Broaching Unit"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Required Operator Skill</label>
              <Select value={requiredSkill} onChange={(e) => setRequiredSkill(e.target.value)}>
                {SKILL_CATALOG.map((sk) => (
                  <option key={sk} value={sk}>
                    {sk}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Service Interval (hrs)</label>
              <Input
                type="number"
                min={400}
                value={serviceInterval}
                onChange={(e) => setServiceInterval(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setRegisterOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Register machine</Button>
          </div>
        </form>
      </Modal>

      {/* Report Fault Modal */}
      <Modal
        open={Boolean(faultTargetId)}
        onClose={() => setFaultTargetId(null)}
        title="Report Machine Fault"
        description="Log a breakdown or sensor trip. Alerts and financial downtime losses update automatically."
      >
        <form onSubmit={handleSubmitFault} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Fault Description</label>
            <Textarea
              placeholder="Describe the alarm code, overheat, or mechanical failure..."
              value={faultReason}
              onChange={(e) => setFaultReason(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setFaultTargetId(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive">
              Submit fault report
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
