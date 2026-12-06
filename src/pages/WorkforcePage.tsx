import * as React from 'react'
import {
  CheckCircle2,
  Plus,
  Search,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Input, Select } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { Tabs } from '@/components/ui/tabs'
import { SKILL_CATALOG } from '@/data/seed'
import { useFactoryStore, type PairingSuggestion } from '@/store/useFactoryStore'
import type { AttendanceStatus, ShiftId } from '@/types/factory'
import { formatINR } from '@/utils/format'

export function WorkforcePage() {
  const workers = useFactoryStore((s) => s.workers)
  const shifts = useFactoryStore((s) => s.shifts)
  const machines = useFactoryStore((s) => s.machines)
  const registerWorker = useFactoryStore((s) => s.registerWorker)
  const updateWorkerShift = useFactoryStore((s) => s.updateWorkerShift)
  const updateWorkerAttendance = useFactoryStore((s) => s.updateWorkerAttendance)
  const assignWorkerToMachine = useFactoryStore((s) => s.assignWorkerToMachine)
  const getRecommendedPairings = useFactoryStore((s) => s.getRecommendedPairings)
  const applyRecommendedPairings = useFactoryStore((s) => s.applyRecommendedPairings)

  const [shiftFilter, setShiftFilter] = React.useState<string>('all')
  const [search, setSearch] = React.useState('')
  const [pairingModalOpen, setPairingModalOpen] = React.useState(false)
  const [suggestions, setSuggestions] = React.useState<PairingSuggestion[]>([])
  const [appliedBanner, setAppliedBanner] = React.useState<string | null>(null)

  const [registerOpen, setRegisterOpen] = React.useState(false)
  const [newName, setNewName] = React.useState('')
  const [newRole, setNewRole] = React.useState('CNC Turning Operator')
  const [newSkill, setNewSkill] = React.useState(SKILL_CATALOG[0])
  const [newShift, setNewShift] = React.useState<ShiftId>('shift-a')
  const [newRate, setNewRate] = React.useState('250')

  const filteredWorkers = workers.filter((w) => {
    const matchesShift = shiftFilter === 'all' || w.shiftId === shiftFilter
    const q = search.trim().toLowerCase()
    const matchesSearch =
      !q ||
      w.name.toLowerCase().includes(q) ||
      w.employeeCode.toLowerCase().includes(q) ||
      w.skills.some((sk) => sk.toLowerCase().includes(q))
    return matchesShift && matchesSearch
  })

  const handleOpenPairing = () => {
    const recs = getRecommendedPairings()
    setSuggestions(recs)
    setPairingModalOpen(true)
  }

  const handleApplyPairing = () => {
    const count = applyRecommendedPairings()
    setPairingModalOpen(false)
    setAppliedBanner(
      count > 0
        ? `Assigned ${count} optimal skill-matched worker-to-machine pairing${count > 1 ? 's' : ''}.`
        : 'All non-fault machines already have qualified operators assigned.'
    )
    setTimeout(() => setAppliedBanner(null), 5000)
  }

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    registerWorker({
      name: newName.trim(),
      role: newRole.trim() || `${newSkill} Operator`,
      skills: [newSkill],
      shiftId: newShift,
      hourlyRateINR: Math.max(120, Number(newRate) || 240),
    })
    setNewName('')
    setRegisterOpen(false)
  }

  const presentTotal = workers.filter((w) => w.attendance === 'present' || w.attendance === 'late').length
  const unassignedPresent = workers.filter(
    (w) => (w.attendance === 'present' || w.attendance === 'late') && !w.assignedMachineId
  ).length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Workforce, Shifts & Skill Allocation</h2>
          <p className="text-xs text-slate-400">
            {workers.length} total operators · {presentTotal} present · {unassignedPresent} available for assignment
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" onClick={handleOpenPairing}>
            <Sparkles className="h-4 w-4 text-teal-400" />
            Recommend best pairing
          </Button>
          <Button onClick={() => setRegisterOpen(true)}>
            <Plus className="h-4 w-4" />
            Register worker
          </Button>
        </div>
      </div>

      {appliedBanner && (
        <div className="flex items-center justify-between rounded-xl border border-teal-500/30 bg-teal-500/10 px-4 py-3 text-sm text-teal-200">
          <span className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 text-teal-400" />
            {appliedBanner}
          </span>
          <button
            type="button"
            onClick={() => setAppliedBanner(null)}
            className="text-xs font-semibold text-teal-300 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Shift Planner Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {shifts.map((shift) => {
          const shiftWorkers = workers.filter((w) => w.shiftId === shift.id)
          const present = shiftWorkers.filter(
            (w) => w.attendance === 'present' || w.attendance === 'late'
          ).length
          const shortage = present < shift.targetHeadcount
          return (
            <Card key={shift.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">{shift.name}</CardTitle>
                  <Badge variant={shortage ? 'idle' : 'operating'} dot>
                    {present}/{shift.targetHeadcount} present
                  </Badge>
                </div>
                <CardDescription>
                  {shift.timeWindow} · Sup: {shift.supervisor}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Assigned to machines</span>
                  <span className="font-semibold text-slate-100">
                    {shiftWorkers.filter((w) => w.assignedMachineId).length} operators
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full ${shortage ? 'bg-amber-500' : 'bg-teal-500'}`}
                    style={{
                      width: `${Math.min(100, Math.round((present / shift.targetHeadcount) * 100))}%`,
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
          <Tabs
            value={shiftFilter}
            onChange={setShiftFilter}
            items={[
              { id: 'all', label: 'All Shifts', count: workers.length },
              ...shifts.map((sh) => ({
                id: sh.id,
                label: sh.name.split(' ')[0] + ' ' + sh.name.split(' ')[1],
                count: workers.filter((w) => w.shiftId === sh.id).length,
              })),
            ]}
          />
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, ID, skill..."
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {/* Worker Table */}
      <Card>
        <CardHeader>
          <CardTitle>Operator Roster & Machine Assignment</CardTitle>
          <CardDescription>
            Adjust shift, live attendance, or assign directly to an available machine
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredWorkers.length === 0 ? (
            <EmptyState
              icon={<Users className="h-5 w-5" />}
              title="No matching workers"
              description="Clear the search filter or switch shifts to view registered operators."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-3 font-semibold">Worker</th>
                    <th className="pb-3 font-semibold">Skills</th>
                    <th className="pb-3 font-semibold">Shift</th>
                    <th className="pb-3 font-semibold">Attendance</th>
                    <th className="pb-3 font-semibold">Assigned Machine</th>
                    <th className="pb-3 font-semibold">Efficiency</th>
                    <th className="pb-3 font-semibold text-right">Rate / hr</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredWorkers.map((w) => (
                    <tr key={w.id} className="hover:bg-slate-800/35">
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-slate-100">{w.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {w.employeeCode} · {w.role}
                        </div>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="flex flex-wrap gap-1">
                          {w.skills.map((sk) => (
                            <span
                              key={sk}
                              className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300"
                            >
                              {sk}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 pr-3">
                        <Select
                          value={w.shiftId}
                          onChange={(e) => updateWorkerShift(w.id, e.target.value as ShiftId)}
                          className="h-8 w-32 text-xs"
                        >
                          {shifts.map((sh) => (
                            <option key={sh.id} value={sh.id}>
                              {sh.name.split(' ')[0]} {sh.name.split(' ')[1]}
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td className="py-3 pr-3">
                        <Select
                          value={w.attendance}
                          onChange={(e) =>
                            updateWorkerAttendance(w.id, e.target.value as AttendanceStatus)
                          }
                          className="h-8 w-28 text-xs"
                        >
                          <option value="present">Present</option>
                          <option value="late">Late</option>
                          <option value="absent">Absent</option>
                          <option value="on_leave">On Leave</option>
                        </Select>
                      </td>
                      <td className="py-3 pr-3">
                        <Select
                          value={w.assignedMachineId ?? ''}
                          disabled={w.attendance === 'absent' || w.attendance === 'on_leave'}
                          onChange={(e) =>
                            assignWorkerToMachine(w.id, e.target.value ? e.target.value : null)
                          }
                          className="h-8 w-44 text-xs"
                        >
                          <option value="">Unassigned</option>
                          {machines.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.code} · {m.name}
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold tabular-nums text-slate-200">
                            {w.efficiencyPct}%
                          </span>
                          <span className="text-[11px] text-slate-500">L{w.skillLevel}</span>
                        </div>
                      </td>
                      <td className="py-3 text-right font-medium tabular-nums text-slate-300">
                        {formatINR(w.hourlyRateINR)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recommend Best Pairing Modal */}
      <Modal
        open={pairingModalOpen}
        onClose={() => setPairingModalOpen(false)}
        title="Skill-Based Worker Pairing Recommendations"
        description="Matches idle or unassigned machines with available operators by certified skill, level, and efficiency."
        maxWidth="max-w-xl"
      >
        {suggestions.length === 0 ? (
          <EmptyState
            icon={<UserCheck className="h-5 w-5" />}
            title="All eligible machines are already staffed"
            description="Every non-fault machine currently has an operator assigned, or no unassigned workers are present."
          />
        ) : (
          <div className="space-y-4">
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {suggestions.map((sug) => (
                <div
                  key={sug.machineId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {sug.workerName} → {sug.machineCode} ({sug.machineName})
                    </p>
                    <p className="text-xs text-slate-400">{sug.reason}</p>
                  </div>
                  <Badge variant="teal">{sug.matchScore}% match</Badge>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setPairingModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleApplyPairing}>
                <Sparkles className="h-4 w-4" />
                Apply {suggestions.length} pairing{suggestions.length > 1 ? 's' : ''}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Register Worker Modal */}
      <Modal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        title="Register New Worker"
        description="Add a certified operator to the plant roster."
      >
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Full Name</label>
            <Input
              placeholder="e.g. Sameer Deshpande"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Primary Skill</label>
              <Select value={newSkill} onChange={(e) => setNewSkill(e.target.value)}>
                {SKILL_CATALOG.map((sk) => (
                  <option key={sk} value={sk}>
                    {sk}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Assigned Shift</label>
              <Select value={newShift} onChange={(e) => setNewShift(e.target.value as ShiftId)}>
                {shifts.map((sh) => (
                  <option key={sh.id} value={sh.id}>
                    {sh.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Role Title</label>
              <Input value={newRole} onChange={(e) => setNewRole(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Hourly Wage (₹)</label>
              <Input
                type="number"
                min={100}
                value={newRate}
                onChange={(e) => setNewRate(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setRegisterOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Register worker</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
