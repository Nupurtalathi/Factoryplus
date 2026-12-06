import * as React from 'react'
import { Clock, Factory, Plus, TrendingUp } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Select } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { useFactoryStore } from '@/store/useFactoryStore'
import type { ShiftId } from '@/types/factory'
import { formatNumber } from '@/utils/format'

export function ProductionPage() {
  const batches = useFactoryStore((s) => s.batches)
  const machines = useFactoryStore((s) => s.machines)
  const shifts = useFactoryStore((s) => s.shifts)
  const createProductionBatch = useFactoryStore((s) => s.createProductionBatch)

  const [modalOpen, setModalOpen] = React.useState(false)
  const [productName, setProductName] = React.useState('')
  const [sku, setSku] = React.useState('BP-NEW-901')
  const [machineId, setMachineId] = React.useState(machines[0]?.id ?? 'm-01')
  const [targetUnits, setTargetUnits] = React.useState('280')
  const [shiftId, setShiftId] = React.useState<ShiftId>('shift-a')

  const totalProduced = batches.reduce((s, b) => s + b.producedUnits, 0)
  const totalTarget = batches.reduce((s, b) => s + b.targetUnits, 0)
  const totalDefects = batches.reduce((s, b) => s + b.defectUnits, 0)
  const totalDowntimeMin = batches.reduce((s, b) => s + b.downtimeMinutes, 0)

  const attainmentPct = totalTarget > 0 ? (totalProduced / totalTarget) * 100 : 0
  const qualityRatePct = totalProduced > 0 ? ((totalProduced - totalDefects) / totalProduced) * 100 : 100

  const chartData = batches.map((b) => ({
    name: b.sku,
    produced: b.producedUnits,
    target: b.targetUnits,
  }))

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!productName.trim()) return
    const selectedMachine = machines.find((m) => m.id === machineId)
    createProductionBatch({
      productName: productName.trim(),
      sku: sku.trim() || 'BP-NEW-901',
      line: selectedMachine?.line ?? 'Line 1 · Shafts',
      machineId,
      targetUnits: Math.max(50, Number(targetUnits) || 250),
      shiftId,
    })
    setProductName('')
    setModalOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Production Batches & Targets</h2>
          <p className="text-xs text-slate-400">
            Live actual vs target output, quality yield, and downtime tracking
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Start production batch
        </Button>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Units Produced</span>
              <Factory className="h-4 w-4 text-teal-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {formatNumber(totalProduced)}{' '}
              <span className="text-sm font-medium text-slate-500">/ {formatNumber(totalTarget)}</span>
            </p>
            <p className="mt-1 text-xs font-medium text-teal-400">
              {attainmentPct.toFixed(1)}% target attainment
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>First-Pass Quality</span>
              <TrendingUp className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">{qualityRatePct.toFixed(1)}%</p>
            <p className="mt-1 text-xs text-slate-400">{totalDefects} rework/defect units</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Total Line Downtime</span>
              <Clock className="h-4 w-4 text-rose-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {(totalDowntimeMin / 60).toFixed(1)} hrs
            </p>
            <p className="mt-1 text-xs text-rose-400">{totalDowntimeMin} mins across batches</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Active Orders</span>
              <Factory className="h-4 w-4 text-slate-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">{batches.length}</p>
            <p className="mt-1 text-xs text-amber-400">
              {batches.filter((b) => b.status === 'delayed').length} delayed by faults
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Actual vs Target Units by Batch SKU</CardTitle>
          <CardDescription>Live comparison updated as operating machines complete cycles</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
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
                <Bar dataKey="target" name="Target Units" fill="#334155" radius={[6, 6, 0, 0]} />
                <Bar dataKey="produced" name="Produced Units" fill="#14b8a6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Batch Table */}
      <Card>
        <CardHeader>
          <CardTitle>Production Task Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-3 font-semibold">Batch / Product</th>
                  <th className="pb-3 font-semibold">Line & Machine</th>
                  <th className="pb-3 font-semibold">Progress</th>
                  <th className="pb-3 font-semibold">Defects</th>
                  <th className="pb-3 font-semibold">Downtime</th>
                  <th className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {batches.map((b) => {
                  const machine = machines.find((m) => m.id === b.machineId)
                  const pct = Math.min(100, Math.round((b.producedUnits / b.targetUnits) * 100))
                  return (
                    <tr key={b.id} className="hover:bg-slate-800/35">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-slate-100">{b.productName}</p>
                        <p className="text-[11px] text-slate-400">
                          {b.sku} · Started {b.startedAt}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 text-slate-300">
                        <div>{b.line}</div>
                        <div className="text-[11px] text-slate-500">{machine?.code ?? b.machineId}</div>
                      </td>
                      <td className="py-3.5 pr-4 w-56">
                        <div className="flex justify-between mb-1 font-medium text-slate-200">
                          <span>
                            {b.producedUnits} / {b.targetUnits}
                          </span>
                          <span className="text-teal-400">{pct}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              b.status === 'delayed' ? 'bg-rose-500' : 'bg-teal-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 font-medium text-slate-300">{b.defectUnits}</td>
                      <td className="py-3.5 pr-4 font-medium text-slate-300">
                        {b.downtimeMinutes} min
                      </td>
                      <td className="py-3.5">
                        <Badge
                          variant={
                            b.status === 'completed' || b.status === 'in_progress'
                              ? 'operating'
                              : b.status === 'delayed'
                              ? 'fault'
                              : 'idle'
                          }
                          dot
                        >
                          {b.status.replace('_', ' ')}
                        </Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Start Production Batch"
        description="Launch a new manufacturing order linked to a shop-floor machine."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Product Name</label>
            <Input
              placeholder="e.g. Precision Stator Core"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">SKU Code</label>
              <Input value={sku} onChange={(e) => setSku(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Target Units</label>
              <Input
                type="number"
                min={50}
                value={targetUnits}
                onChange={(e) => setTargetUnits(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Primary Machine</label>
              <Select value={machineId} onChange={(e) => setMachineId(e.target.value)}>
                {machines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.code} · {m.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Shift</label>
              <Select value={shiftId} onChange={(e) => setShiftId(e.target.value as ShiftId)}>
                {shifts.map((sh) => (
                  <option key={sh.id} value={sh.id}>
                    {sh.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Start batch</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
