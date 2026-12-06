export type ShiftId = 'shift-a' | 'shift-b' | 'shift-c'

export type MachineStatus = 'operating' | 'idle' | 'fault'
export type AttendanceStatus = 'present' | 'late' | 'absent' | 'on_leave'
export type AlertCategory = 'production' | 'downtime' | 'workforce' | 'maintenance' | 'safety'
export type AlertSeverity = 'info' | 'warning' | 'critical'

export type AppPage =
  | 'dashboard'
  | 'workforce'
  | 'machines'
  | 'production'
  | 'safety'
  | 'maintenance'
  | 'alerts'
  | 'financial'

export interface Shift {
  id: ShiftId
  name: string
  timeWindow: string
  supervisor: string
  targetHeadcount: number
}

export interface Worker {
  id: string
  name: string
  employeeCode: string
  role: string
  skills: string[]
  skillLevel: number // 1-5
  shiftId: ShiftId
  attendance: AttendanceStatus
  assignedMachineId: string | null
  efficiencyPct: number
  safetyScore: number
  hourlyRateINR: number
  incidentsCount: number
}

export interface Machine {
  id: string
  code: string
  name: string
  line: string
  requiredSkill: string
  status: MachineStatus
  usageHours: number
  serviceIntervalHours: number
  temperatureC: number
  vibrationMmS: number
  assignedWorkerId: string | null
  currentBatchId: string | null
  uptimePct: number
  downtimeHoursToday: number
  faultReason: string | null
  lastServiceDate: string
  nextServiceDate: string
}

export interface ProductionBatch {
  id: string
  productName: string
  sku: string
  line: string
  machineId: string
  targetUnits: number
  producedUnits: number
  defectUnits: number
  downtimeMinutes: number
  status: 'in_progress' | 'completed' | 'paused' | 'delayed'
  shiftId: ShiftId
  startedAt: string
}

export interface HourlyProductionPoint {
  hour: string
  actual: number
  target: number
}

export interface SafetyIncident {
  id: string
  title: string
  type: 'near_miss' | 'minor_injury' | 'ppe_violation' | 'equipment_hazard'
  severity: 'low' | 'medium' | 'high' | 'critical'
  workerId: string | null
  machineId: string | null
  description: string
  reportedAt: string
  status: 'open' | 'investigating' | 'resolved'
  estimatedCostINR: number
}

export interface MaintenanceTask {
  id: string
  machineId: string
  title: string
  type: 'preventive' | 'corrective' | 'predictive'
  scheduledDate: string
  status: 'scheduled' | 'in_progress' | 'completed' | 'overdue'
  technicianName: string
  estimatedCostINR: number
  notes: string
}

export interface AlertItem {
  id: string
  category: AlertCategory
  severity: AlertSeverity
  title: string
  message: string
  sourceId?: string
  createdAt: string
  acknowledged: boolean
}

export interface FinancialSettings {
  sellingPricePerUnit: number
  materialCostPerUnit: number
  hourlyWage: number
  overtimeRate: number
  machineRunningCostPerHour: number
  maintenanceCostPerTask: number
  downtimeCostPerHour: number
  fixedMonthlyOverheads: number
  safetyIncidentCost: number
}

export interface WhatIfParams {
  productivityDeltaPct: number // -25 to +25
  downtimeDeltaPct: number // -50 to +50
  headcountDelta: number // -10 to +15
  wageDeltaPct: number // -15 to +25
  priceDeltaPct: number // -15 to +25
}

export interface FactoryProfile {
  companyName: string
  plantName: string
  location: string
  activeShiftId: ShiftId
  dailyTargetUnits: number
}
