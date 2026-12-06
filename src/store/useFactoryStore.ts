import { create } from 'zustand'
import {
  DEFAULT_FINANCIAL_SETTINGS,
  INITIAL_ALERTS,
  INITIAL_BATCHES,
  INITIAL_HOURLY_SERIES,
  INITIAL_MACHINES,
  INITIAL_MAINTENANCE_TASKS,
  INITIAL_PROFILE,
  INITIAL_SAFETY_INCIDENTS,
  INITIAL_SHIFTS,
  INITIAL_WORKERS,
} from '@/data/seed'
import type {
  AlertItem,
  AppPage,
  AttendanceStatus,
  FactoryProfile,
  FinancialSettings,
  HourlyProductionPoint,
  Machine,
  MachineStatus,
  MaintenanceTask,
  ProductionBatch,
  SafetyIncident,
  Shift,
  ShiftId,
  WhatIfParams,
  Worker,
} from '@/types/factory'

const DEFAULT_WHAT_IF: WhatIfParams = {
  productivityDeltaPct: 0,
  downtimeDeltaPct: 0,
  headcountDelta: 0,
  wageDeltaPct: 0,
  priceDeltaPct: 0,
}

export interface PairingSuggestion {
  workerId: string
  workerName: string
  machineId: string
  machineCode: string
  machineName: string
  matchScore: number
  reason: string
}

interface FactoryState {
  view: 'landing' | 'app'
  activePage: AppPage
  simulationRunning: boolean
  tickCount: number
  lastTickAt: string

  profile: FactoryProfile
  shifts: Shift[]
  workers: Worker[]
  machines: Machine[]
  batches: ProductionBatch[]
  hourlySeries: HourlyProductionPoint[]
  safetyIncidents: SafetyIncident[]
  maintenanceTasks: MaintenanceTask[]
  alerts: AlertItem[]
  financialSettings: FinancialSettings
  whatIf: WhatIfParams
  claudeApiKey: string

  // Navigation & mode
  launchDemo: (page?: AppPage) => void
  backToLanding: () => void
  setActivePage: (page: AppPage) => void
  toggleSimulation: () => void
  updateProfile: (patch: Partial<FactoryProfile>) => void

  // Workforce & Shifts
  registerWorker: (input: {
    name: string
    role: string
    skills: string[]
    shiftId: ShiftId
    hourlyRateINR: number
  }) => void
  updateWorkerShift: (workerId: string, shiftId: ShiftId) => void
  updateWorkerAttendance: (workerId: string, attendance: AttendanceStatus) => void
  assignWorkerToMachine: (workerId: string, machineId: string | null) => void
  getRecommendedPairings: () => PairingSuggestion[]
  applyRecommendedPairings: () => number

  // Machines
  registerMachine: (input: {
    code: string
    name: string
    line: string
    requiredSkill: string
    serviceIntervalHours: number
  }) => void
  reportMachineFault: (machineId: string, reason: string) => void
  resolveMachineFault: (machineId: string) => void
  setMachineStatus: (machineId: string, status: MachineStatus) => void

  // Production
  createProductionBatch: (input: {
    productName: string
    sku: string
    line: string
    machineId: string
    targetUnits: number
    shiftId: ShiftId
  }) => void

  // Safety
  reportSafetyIncident: (input: {
    title: string
    type: SafetyIncident['type']
    severity: SafetyIncident['severity']
    workerId: string | null
    machineId: string | null
    description: string
  }) => void
  updateSafetyIncidentStatus: (incidentId: string, status: SafetyIncident['status']) => void

  // Maintenance
  scheduleMaintenance: (input: {
    machineId: string
    title: string
    type: MaintenanceTask['type']
    scheduledDate: string
    technicianName: string
    estimatedCostINR: number
    notes: string
  }) => void
  completeMaintenanceTask: (taskId: string) => void

  // Alerts
  acknowledgeAlert: (alertId: string) => void
  acknowledgeAllAlerts: () => void

  // Demo simulation triggers
  simulateFault: () => void
  simulationTick: () => void

  // Financial Insights
  updateFinancialSettings: (patch: Partial<FinancialSettings>) => void
  resetFinancialSettings: () => void
  updateWhatIf: (patch: Partial<WhatIfParams>) => void
  resetWhatIf: () => void
  setClaudeApiKey: (key: string) => void
}

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 7)}`

export const useFactoryStore = create<FactoryState>((set, get) => ({
  view: 'landing',
  activePage: 'dashboard',
  simulationRunning: true,
  tickCount: 0,
  lastTickAt: new Date().toISOString(),

  profile: INITIAL_PROFILE,
  shifts: INITIAL_SHIFTS,
  workers: INITIAL_WORKERS,
  machines: INITIAL_MACHINES,
  batches: INITIAL_BATCHES,
  hourlySeries: INITIAL_HOURLY_SERIES,
  safetyIncidents: INITIAL_SAFETY_INCIDENTS,
  maintenanceTasks: INITIAL_MAINTENANCE_TASKS,
  alerts: INITIAL_ALERTS,
  financialSettings: DEFAULT_FINANCIAL_SETTINGS,
  whatIf: DEFAULT_WHAT_IF,
  claudeApiKey: '',

  launchDemo: (page = 'dashboard') => set({ view: 'app', activePage: page }),
  backToLanding: () => set({ view: 'landing' }),
  setActivePage: (activePage) => set({ activePage }),
  toggleSimulation: () => set((s) => ({ simulationRunning: !s.simulationRunning })),
  updateProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),

  registerWorker: (input) =>
    set((s) => {
      const nextNum = 101 + s.workers.length
      const newWorker: Worker = {
        id: uid('w'),
        name: input.name,
        employeeCode: `EMP-${nextNum}`,
        role: input.role,
        skills: input.skills.length ? input.skills : ['Assembly'],
        skillLevel: 4,
        shiftId: input.shiftId,
        attendance: 'present',
        assignedMachineId: null,
        efficiencyPct: 90,
        safetyScore: 98,
        hourlyRateINR: input.hourlyRateINR,
        incidentsCount: 0,
      }
      return { workers: [newWorker, ...s.workers] }
    }),

  updateWorkerShift: (workerId, shiftId) =>
    set((s) => ({
      workers: s.workers.map((w) => (w.id === workerId ? { ...w, shiftId } : w)),
    })),

  updateWorkerAttendance: (workerId, attendance) =>
    set((s) => {
      const updatedWorkers = s.workers.map((w) => {
        if (w.id !== workerId) return w
        const unassign = attendance === 'absent' || attendance === 'on_leave'
        return {
          ...w,
          attendance,
          assignedMachineId: unassign ? null : w.assignedMachineId,
        }
      })

      const isAbsent = attendance === 'absent' || attendance === 'on_leave'
      const updatedMachines = isAbsent
        ? s.machines.map((m) =>
            m.assignedWorkerId === workerId
              ? { ...m, assignedWorkerId: null, status: m.status === 'operating' ? 'idle' : m.status }
              : m
          )
        : s.machines

      return { workers: updatedWorkers, machines: updatedMachines }
    }),

  assignWorkerToMachine: (workerId, machineId) =>
    set((s) => {
      const workers = s.workers.map((w) => {
        if (w.id === workerId) return { ...w, assignedMachineId: machineId }
        if (machineId && w.assignedMachineId === machineId) return { ...w, assignedMachineId: null }
        return w
      })

      const machines = s.machines.map((m) => {
        if (m.id === machineId) {
          return {
            ...m,
            assignedWorkerId: workerId,
            status: m.status === 'idle' ? 'operating' : m.status,
          }
        }
        if (m.assignedWorkerId === workerId && m.id !== machineId) {
          return {
            ...m,
            assignedWorkerId: null,
            status: m.status === 'operating' ? 'idle' : m.status,
          }
        }
        return m
      })

      return { workers, machines }
    }),

  getRecommendedPairings: () => {
    const { workers, machines } = get()
    const targetMachines = machines.filter((m) => m.status !== 'fault' && !m.assignedWorkerId)
    const availableWorkers = workers.filter(
      (w) =>
        (w.attendance === 'present' || w.attendance === 'late') &&
        !w.assignedMachineId
    )

    const usedWorkerIds = new Set<string>()
    const suggestions: PairingSuggestion[] = []

    for (const machine of targetMachines) {
      let bestWorker: Worker | null = null
      let bestScore = -1

      for (const worker of availableWorkers) {
        if (usedWorkerIds.has(worker.id)) continue
        const exactSkill = worker.skills.includes(machine.requiredSkill)
        const score =
          (exactSkill ? 60 : 20) +
          worker.skillLevel * 5 +
          Math.round(worker.efficiencyPct * 0.2)

        if (score > bestScore) {
          bestScore = score
          bestWorker = worker
        }
      }

      if (bestWorker) {
        usedWorkerIds.add(bestWorker.id)
        const exact = bestWorker.skills.includes(machine.requiredSkill)
        suggestions.push({
          workerId: bestWorker.id,
          workerName: bestWorker.name,
          machineId: machine.id,
          machineCode: machine.code,
          machineName: machine.name,
          matchScore: Math.min(99, bestScore),
          reason: exact
            ? `Exact "${machine.requiredSkill}" match · ${bestWorker.efficiencyPct}% efficiency`
            : `Cross-trained (${bestWorker.skills[0]}) · ${bestWorker.efficiencyPct}% efficiency`,
        })
      }
    }

    return suggestions
  },

  applyRecommendedPairings: () => {
    const suggestions = get().getRecommendedPairings()
    if (suggestions.length === 0) return 0

    set((s) => {
      const workerToMachine = new Map(suggestions.map((p) => [p.workerId, p.machineId]))
      const machineToWorker = new Map(suggestions.map((p) => [p.machineId, p.workerId]))

      const workers = s.workers.map((w) =>
        workerToMachine.has(w.id) ? { ...w, assignedMachineId: workerToMachine.get(w.id)! } : w
      )

      const machines = s.machines.map((m) =>
        machineToWorker.has(m.id)
          ? {
              ...m,
              assignedWorkerId: machineToWorker.get(m.id)!,
              status: m.status === 'idle' ? 'operating' : m.status,
            }
          : m
      )

      const newAlert: AlertItem = {
        id: uid('al'),
        category: 'workforce',
        severity: 'info',
        title: `Assigned ${suggestions.length} recommended worker-machine pairings`,
        message: suggestions.map((p) => `${p.workerName} → ${p.machineCode}`).join(', '),
        createdAt: new Date().toISOString(),
        acknowledged: false,
      }

      return { workers, machines, alerts: [newAlert, ...s.alerts] }
    })

    return suggestions.length
  },

  registerMachine: (input) =>
    set((s) => {
      const machine: Machine = {
        id: uid('m'),
        code: input.code,
        name: input.name,
        line: input.line,
        requiredSkill: input.requiredSkill,
        status: 'idle',
        usageHours: 0,
        serviceIntervalHours: input.serviceIntervalHours,
        temperatureC: 38,
        vibrationMmS: 0.9,
        assignedWorkerId: null,
        currentBatchId: null,
        uptimePct: 100,
        downtimeHoursToday: 0,
        faultReason: null,
        lastServiceDate: new Date().toISOString().slice(0, 10),
        nextServiceDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 45).toISOString().slice(0, 10),
      }
      return { machines: [...s.machines, machine] }
    }),

  reportMachineFault: (machineId, reason) =>
    set((s) => {
      const target = s.machines.find((m) => m.id === machineId)
      if (!target) return s

      const machines = s.machines.map((m) =>
        m.id === machineId
          ? {
              ...m,
              status: 'fault' as const,
              faultReason: reason,
              temperatureC: Math.max(m.temperatureC, 82),
              vibrationMmS: Math.max(m.vibrationMmS, 5.4),
              downtimeHoursToday: Number((m.downtimeHoursToday + 0.5).toFixed(1)),
              uptimePct: Math.max(60, Number((m.uptimePct - 3.5).toFixed(1))),
            }
          : m
      )

      const batches = s.batches.map((b) =>
        b.machineId === machineId && b.status === 'in_progress'
          ? { ...b, status: 'delayed' as const, downtimeMinutes: b.downtimeMinutes + 30 }
          : b
      )

      const alert: AlertItem = {
        id: uid('al'),
        category: 'downtime',
        severity: 'critical',
        title: `Machine ${target.code} fault reported`,
        message: `${target.name}: ${reason}`,
        sourceId: target.id,
        createdAt: new Date().toISOString(),
        acknowledged: false,
      }

      return { machines, batches, alerts: [alert, ...s.alerts] }
    }),

  resolveMachineFault: (machineId) =>
    set((s) => {
      const target = s.machines.find((m) => m.id === machineId)
      if (!target) return s

      const machines = s.machines.map((m) =>
        m.id === machineId
          ? {
              ...m,
              status: m.assignedWorkerId ? ('operating' as const) : ('idle' as const),
              faultReason: null,
              temperatureC: 56,
              vibrationMmS: 1.8,
            }
          : m
      )

      const batches = s.batches.map((b) =>
        b.machineId === machineId && b.status === 'delayed'
          ? { ...b, status: 'in_progress' as const }
          : b
      )

      return { machines, batches }
    }),

  setMachineStatus: (machineId, status) =>
    set((s) => ({
      machines: s.machines.map((m) =>
        m.id === machineId
          ? { ...m, status, faultReason: status === 'fault' ? m.faultReason ?? 'Manual stop' : null }
          : m
      ),
    })),

  createProductionBatch: (input) =>
    set((s) => {
      const newBatch: ProductionBatch = {
        id: uid('b'),
        productName: input.productName,
        sku: input.sku,
        line: input.line,
        machineId: input.machineId,
        targetUnits: input.targetUnits,
        producedUnits: 0,
        defectUnits: 0,
        downtimeMinutes: 0,
        status: 'in_progress',
        shiftId: input.shiftId,
        startedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      }

      const machines = s.machines.map((m) =>
        m.id === input.machineId ? { ...m, currentBatchId: newBatch.id } : m
      )

      return { batches: [newBatch, ...s.batches], machines }
    }),

  reportSafetyIncident: (input) =>
    set((s) => {
      const costMap: Record<SafetyIncident['severity'], number> = {
        low: 6000,
        medium: 14000,
        high: 32000,
        critical: 65000,
      }

      const incident: SafetyIncident = {
        id: uid('inc'),
        title: input.title,
        type: input.type,
        severity: input.severity,
        workerId: input.workerId,
        machineId: input.machineId,
        description: input.description,
        reportedAt: new Date().toISOString(),
        status: 'open',
        estimatedCostINR: costMap[input.severity],
      }

      const workers = input.workerId
        ? s.workers.map((w) =>
            w.id === input.workerId
              ? {
                  ...w,
                  incidentsCount: w.incidentsCount + 1,
                  safetyScore: Math.max(60, w.safetyScore - 6),
                }
              : w
          )
        : s.workers

      const alert: AlertItem = {
        id: uid('al'),
        category: 'safety',
        severity: input.severity === 'critical' || input.severity === 'high' ? 'critical' : 'warning',
        title: `Safety incident: ${input.title}`,
        message: input.description,
        sourceId: incident.id,
        createdAt: new Date().toISOString(),
        acknowledged: false,
      }

      return {
        safetyIncidents: [incident, ...s.safetyIncidents],
        workers,
        alerts: [alert, ...s.alerts],
      }
    }),

  updateSafetyIncidentStatus: (incidentId, status) =>
    set((s) => ({
      safetyIncidents: s.safetyIncidents.map((inc) =>
        inc.id === incidentId ? { ...inc, status } : inc
      ),
    })),

  scheduleMaintenance: (input) =>
    set((s) => {
      const task: MaintenanceTask = {
        id: uid('mt'),
        machineId: input.machineId,
        title: input.title,
        type: input.type,
        scheduledDate: input.scheduledDate,
        status: 'scheduled',
        technicianName: input.technicianName,
        estimatedCostINR: input.estimatedCostINR,
        notes: input.notes,
      }

      const machine = s.machines.find((m) => m.id === input.machineId)
      const alert: AlertItem = {
        id: uid('al'),
        category: 'maintenance',
        severity: 'info',
        title: `Maintenance scheduled for ${machine?.code ?? 'machine'}`,
        message: `${input.title} on ${input.scheduledDate} (${input.technicianName}).`,
        sourceId: task.id,
        createdAt: new Date().toISOString(),
        acknowledged: false,
      }

      return {
        maintenanceTasks: [task, ...s.maintenanceTasks],
        alerts: [alert, ...s.alerts],
      }
    }),

  completeMaintenanceTask: (taskId) =>
    set((s) => {
      const task = s.maintenanceTasks.find((t) => t.id === taskId)
      const maintenanceTasks = s.maintenanceTasks.map((t) =>
        t.id === taskId ? { ...t, status: 'completed' as const } : t
      )

      const machines = task
        ? s.machines.map((m) =>
            m.id === task.machineId
              ? {
                  ...m,
                  status: m.assignedWorkerId ? ('operating' as const) : ('idle' as const),
                  faultReason: null,
                  temperatureC: 54,
                  vibrationMmS: 1.6,
                  lastServiceDate: new Date().toISOString().slice(0, 10),
                  uptimePct: Math.min(99, Number((m.uptimePct + 2.5).toFixed(1))),
                }
              : m
          )
        : s.machines

      return { maintenanceTasks, machines }
    }),

  acknowledgeAlert: (alertId) =>
    set((s) => ({
      alerts: s.alerts.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a)),
    })),

  acknowledgeAllAlerts: () =>
    set((s) => ({
      alerts: s.alerts.map((a) => ({ ...a, acknowledged: true })),
    })),

  simulateFault: () => {
    const { machines, reportMachineFault } = get()
    const candidates = machines.filter((m) => m.status === 'operating')
    const target = candidates[Math.floor(Math.random() * candidates.length)] ?? machines[0]
    if (!target) return

    const reasons = [
      'Spindle bearing thermal threshold exceeded (85°C)',
      'Servo drive over-current trip & RMS vibration spike',
      'Coolant line pressure loss during peak load',
      'Pneumatic chuck actuator latency fault',
    ]
    const reason = reasons[Math.floor(Math.random() * reasons.length)]
    reportMachineFault(target.id, reason)
  },

  simulationTick: () =>
    set((s) => {
      if (!s.simulationRunning) return s
      const nextTick = s.tickCount + 1

      const operatingIds = new Set(
        s.machines.filter((m) => m.status === 'operating').map((m) => m.id)
      )

      // Advance machines telemetry gently
      const machines = s.machines.map((m) => {
        if (m.status === 'operating') {
          const tempDelta = (Math.random() - 0.45) * 1.4
          const vibDelta = (Math.random() - 0.48) * 0.15
          return {
            ...m,
            usageHours: Number((m.usageHours + 0.05).toFixed(2)),
            temperatureC: Math.min(78, Math.max(46, Math.round(m.temperatureC + tempDelta))),
            vibrationMmS: Math.min(4.2, Math.max(1.1, Number((m.vibrationMmS + vibDelta).toFixed(1)))),
          }
        }
        if (m.status === 'fault') {
          return {
            ...m,
            downtimeHoursToday: Number((m.downtimeHoursToday + 0.03).toFixed(2)),
          }
        }
        return m
      })

      // Advance production batches connected to operating machines
      let deltaUnitsTotal = 0
      const batches = s.batches.map((b) => {
        if (b.status !== 'in_progress') return b
        if (!operatingIds.has(b.machineId) && Math.random() > 0.35) return b
        const added = Math.floor(Math.random() * 3) + 1
        deltaUnitsTotal += added
        const nextProduced = Math.min(b.targetUnits, b.producedUnits + added)
        const defectBump = Math.random() < 0.06 ? 1 : 0
        return {
          ...b,
          producedUnits: nextProduced,
          defectUnits: b.defectUnits + defectBump,
          status: nextProduced >= b.targetUnits ? ('completed' as const) : b.status,
        }
      })

      // Update latest hourly bar so chart visibly ticks
      const hourlySeries = s.hourlySeries.map((pt, idx) =>
        idx === s.hourlySeries.length - 1
          ? { ...pt, actual: pt.actual + Math.max(1, Math.round(deltaUnitsTotal * 0.4)) }
          : pt
      )

      // Every 8 ticks (~28s), generate a realistic operational pulse alert if unacknowledged count < 10
      let alerts = s.alerts
      if (nextTick % 8 === 0 && alerts.filter((a) => !a.acknowledged).length < 10) {
        const highUsage = machines.find(
          (m) => m.usageHours / m.serviceIntervalHours >= 0.9 && m.status === 'operating'
        )
        if (highUsage) {
          alerts = [
            {
              id: uid('al'),
              category: 'maintenance',
              severity: 'warning',
              title: `Service interval nearing on ${highUsage.code}`,
              message: `${highUsage.name} reached ${Math.round(highUsage.usageHours)} / ${
                highUsage.serviceIntervalHours
              } hrs.`,
              sourceId: highUsage.id,
              createdAt: new Date().toISOString(),
              acknowledged: false,
            },
            ...alerts,
          ]
        }
      }

      return {
        tickCount: nextTick,
        lastTickAt: new Date().toISOString(),
        machines,
        batches,
        hourlySeries,
        alerts,
      }
    }),

  updateFinancialSettings: (patch) =>
    set((s) => ({ financialSettings: { ...s.financialSettings, ...patch } })),
  resetFinancialSettings: () => set({ financialSettings: DEFAULT_FINANCIAL_SETTINGS }),
  updateWhatIf: (patch) => set((s) => ({ whatIf: { ...s.whatIf, ...patch } })),
  resetWhatIf: () => set({ whatIf: DEFAULT_WHAT_IF }),
  setClaudeApiKey: (claudeApiKey) => set({ claudeApiKey }),
}))
