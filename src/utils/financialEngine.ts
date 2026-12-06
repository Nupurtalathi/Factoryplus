import type {
  FinancialSettings,
  Machine,
  MaintenanceTask,
  ProductionBatch,
  SafetyIncident,
  WhatIfParams,
  Worker,
} from '@/types/factory'

export interface MonthlyProjectionPoint {
  month: string
  baseProfit: number
  optimisticProfit: number
  pessimisticProfit: number
  baseCumulative: number
  optimisticCumulative: number
  pessimisticCumulative: number
}

export interface CostBreakdownItem {
  name: string
  key: 'labor' | 'materials' | 'maintenance' | 'downtime' | 'safety' | 'overheads'
  amount: number
  color: string
}

export interface FinancialMetrics {
  // Operational live snapshot inputs
  activeWorkersCount: number
  presentWorkersCount: number
  idleWorkersCount: number
  operatingMachinesCount: number
  idleMachinesCount: number
  faultMachinesCount: number
  productivityPct: number
  machineUtilizationPct: number
  dailyUnitsProduced: number
  dailyDowntimeHours: number
  openSafetyIncidentsCount: number

  // Daily & Monthly P&L (Base with What-If applied)
  dailyRevenue: number
  dailyCost: number
  dailyProfit: number
  monthlyRevenue: number
  monthlyCost: number
  monthlyProfit: number
  profitMarginPct: number

  // Specific financial drains
  monthlyDowntimeLoss: number
  monthlyIdleWorkerCost: number
  monthlySafetyCost: number
  monthlyMaintenanceCost: number
  monthlyLaborCost: number
  monthlyMaterialCost: number

  // 12-Month Forecast (3 scenarios)
  annualProjectedProfitBase: number
  annualProjectedProfitOptimistic: number
  annualProjectedProfitPessimistic: number
  breakEvenUnitsPerMonth: number
  breakEvenDayOfMonth: number | null

  // Chart data
  projection12Months: MonthlyProjectionPoint[]
  costBreakdown: CostBreakdownItem[]
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WORKING_DAYS_PER_MONTH = 26

export function computeFinancialMetrics(params: {
  workers: Worker[]
  machines: Machine[]
  batches: ProductionBatch[]
  safetyIncidents: SafetyIncident[]
  maintenanceTasks: MaintenanceTask[]
  settings: FinancialSettings
  whatIf: WhatIfParams
}): FinancialMetrics {
  const { workers, machines, batches, safetyIncidents, maintenanceTasks, settings, whatIf } = params

  // 1. Live workforce & machine counts
  const presentWorkers = workers.filter((w) => w.attendance === 'present' || w.attendance === 'late')
  const assignedWorkers = presentWorkers.filter((w) => w.assignedMachineId !== null)
  const idleWorkers = presentWorkers.filter((w) => w.assignedMachineId === null)

  const operatingMachines = machines.filter((m) => m.status === 'operating')
  const idleMachines = machines.filter((m) => m.status === 'idle')
  const faultMachines = machines.filter((m) => m.status === 'fault')

  // What-if multipliers
  const prodMult = 1 + whatIf.productivityDeltaPct / 100
  const downtimeMult = Math.max(0.1, 1 + whatIf.downtimeDeltaPct / 100)
  const wageMult = 1 + whatIf.wageDeltaPct / 100
  const priceMult = 1 + whatIf.priceDeltaPct / 100

  const effectivePresentWorkers = Math.max(5, presentWorkers.length + whatIf.headcountDelta)
  const effectiveIdleWorkers = Math.max(0, idleWorkers.length + Math.max(0, whatIf.headcountDelta))

  // 2. Productivity vs Target from live batches
  const totalTarget = batches.reduce((acc, b) => acc + b.targetUnits, 0)
  const totalProduced = batches.reduce((acc, b) => acc + b.producedUnits, 0)
  const rawProductivityPct = totalTarget > 0 ? (totalProduced / totalTarget) * 100 : 80
  const productivityPct = Math.min(130, Math.max(30, rawProductivityPct * prodMult))

  const machineUtilizationPct =
    machines.length > 0 ? (operatingMachines.length / machines.length) * 100 : 0

  // 3. Daily Units & Downtime scaled from live factory state
  // Each operating machine produces ~98 units/day at 100% productivity
  const baseDailyUnits = Math.max(
    180,
    Math.round(operatingMachines.length * 102 * (productivityPct / 100))
  )

  const rawDowntimeToday = machines.reduce((acc, m) => acc + m.downtimeHoursToday, 0)
  // Include fault penalty: each fault machine adds continuous outage hours
  const dailyDowntimeHours = Math.max(
    0.4,
    (rawDowntimeToday + faultMachines.length * 2.2) * downtimeMult
  )

  // 4. Unit economics & daily P&L
  const effectivePrice = settings.sellingPricePerUnit * priceMult
  const dailyRevenue = baseDailyUnits * effectivePrice

  const effectiveHourlyWage = settings.hourlyWage * wageMult
  const effectiveOvertimeRate = settings.overtimeRate * wageMult
  const hoursPerShift = 8
  const overtimeHoursPerDay = Math.max(0, (productivityPct - 95) * 0.25)

  const dailyLaborCost =
    effectivePresentWorkers * hoursPerShift * effectiveHourlyWage +
    overtimeHoursPerDay * effectiveOvertimeRate

  const dailyIdleWorkerCost = effectiveIdleWorkers * hoursPerShift * effectiveHourlyWage * 0.65

  const dailyMaterialCost = baseDailyUnits * settings.materialCostPerUnit
  const dailyMachineRunCost = operatingMachines.length * hoursPerShift * settings.machineRunningCostPerHour
  const dailyDowntimeLoss = dailyDowntimeHours * settings.downtimeCostPerHour

  const activeMaintCount = maintenanceTasks.filter((t) => t.status !== 'completed').length
  const openIncidents = safetyIncidents.filter((s) => s.status !== 'resolved')

  const monthlyMaintenanceCost =
    Math.max(2, activeMaintCount) * settings.maintenanceCostPerTask +
    faultMachines.length * settings.maintenanceCostPerTask * 0.9

  const monthlySafetyCost =
    openIncidents.reduce((sum, s) => sum + s.estimatedCostINR, 0) +
    openIncidents.length * settings.safetyIncidentCost * 0.35

  const monthlyRevenue = dailyRevenue * WORKING_DAYS_PER_MONTH
  const monthlyLaborCost = dailyLaborCost * WORKING_DAYS_PER_MONTH
  const monthlyIdleWorkerCost = dailyIdleWorkerCost * WORKING_DAYS_PER_MONTH
  const monthlyMaterialCost = dailyMaterialCost * WORKING_DAYS_PER_MONTH
  const monthlyMachineRunCost = dailyMachineRunCost * WORKING_DAYS_PER_MONTH
  const monthlyDowntimeLoss = dailyDowntimeLoss * WORKING_DAYS_PER_MONTH
  const monthlyOverheads = settings.fixedMonthlyOverheads + monthlyMachineRunCost

  const monthlyCost =
    monthlyLaborCost +
    monthlyMaterialCost +
    monthlyMaintenanceCost +
    monthlyDowntimeLoss +
    monthlySafetyCost +
    monthlyOverheads

  const monthlyProfit = monthlyRevenue - monthlyCost
  const dailyCost = monthlyCost / WORKING_DAYS_PER_MONTH
  const dailyProfit = monthlyProfit / WORKING_DAYS_PER_MONTH
  const profitMarginPct = monthlyRevenue > 0 ? (monthlyProfit / monthlyRevenue) * 100 : 0

  // 5. Break-even analysis
  const contributionPerUnit = Math.max(1, effectivePrice - settings.materialCostPerUnit)
  const monthlyFixedAndOpsCosts =
    monthlyLaborCost +
    monthlyMaintenanceCost +
    monthlyDowntimeLoss +
    monthlySafetyCost +
    monthlyOverheads
  const breakEvenUnitsPerMonth = Math.ceil(monthlyFixedAndOpsCosts / contributionPerUnit)
  const monthlyUnits = baseDailyUnits * WORKING_DAYS_PER_MONTH
  const breakEvenDayOfMonth =
    monthlyUnits >= breakEvenUnitsPerMonth
      ? Math.max(1, Math.round((breakEvenUnitsPerMonth / Math.max(1, monthlyUnits)) * WORKING_DAYS_PER_MONTH))
      : null

  // 6. 12-Month 3-Scenario Projections
  // Base: current trend (+0.4% slight learning curve per month)
  // Optimistic: productivity +10%, downtime -20%
  // Pessimistic: productivity -10%, downtime +35% & extra maintenance faults
  const optRevenueMonthly =
    Math.round(baseDailyUnits * 1.1) * WORKING_DAYS_PER_MONTH * effectivePrice
  const optMaterialMonthly =
    Math.round(baseDailyUnits * 1.1) * WORKING_DAYS_PER_MONTH * settings.materialCostPerUnit
  const optDowntimeMonthly = monthlyDowntimeLoss * 0.8
  const optCostMonthly =
    monthlyLaborCost +
    optMaterialMonthly +
    monthlyMaintenanceCost * 0.9 +
    optDowntimeMonthly +
    monthlySafetyCost * 0.75 +
    monthlyOverheads
  const optBaseMonthlyProfit = optRevenueMonthly - optCostMonthly

  const pessRevenueMonthly =
    Math.round(baseDailyUnits * 0.9) * WORKING_DAYS_PER_MONTH * effectivePrice
  const pessMaterialMonthly =
    Math.round(baseDailyUnits * 0.9) * WORKING_DAYS_PER_MONTH * settings.materialCostPerUnit
  const pessDowntimeMonthly = monthlyDowntimeLoss * 1.45 + settings.downtimeCostPerHour * 14
  const pessCostMonthly =
    monthlyLaborCost * 1.03 +
    pessMaterialMonthly +
    monthlyMaintenanceCost * 1.35 +
    pessDowntimeMonthly +
    monthlySafetyCost * 1.25 +
    monthlyOverheads
  const pessBaseMonthlyProfit = pessRevenueMonthly - pessCostMonthly

  let baseCum = 0
  let optCum = 0
  let pessCum = 0

  const projection12Months: MonthlyProjectionPoint[] = MONTHS.map((month, idx) => {
    // Seasonal industrial demand curve (mild Q3/Q4 automotive ramp)
    const seasonal = 1 + Math.sin((idx / 11) * Math.PI) * 0.04
    const baseM = Math.round(monthlyProfit * (1 + idx * 0.005) * seasonal)
    const optM = Math.round(optBaseMonthlyProfit * (1 + idx * 0.012) * seasonal)
    const pessM = Math.round(pessBaseMonthlyProfit * (1 - idx * 0.008) * seasonal)

    baseCum += baseM
    optCum += optM
    pessCum += pessM

    return {
      month,
      baseProfit: baseM,
      optimisticProfit: optM,
      pessimisticProfit: pessM,
      baseCumulative: baseCum,
      optimisticCumulative: optCum,
      pessimisticCumulative: pessCum,
    }
  })

  const costBreakdown: CostBreakdownItem[] = [
    { name: 'Raw Materials', key: 'materials', amount: Math.round(monthlyMaterialCost), color: '#0d9488' },
    { name: 'Workforce Labor', key: 'labor', amount: Math.round(monthlyLaborCost), color: '#0f1b2d' },
    { name: 'Overheads & Power', key: 'overheads', amount: Math.round(monthlyOverheads), color: '#64748b' },
    { name: 'Downtime Loss', key: 'downtime', amount: Math.round(monthlyDowntimeLoss), color: '#e11d48' },
    { name: 'Maintenance', key: 'maintenance', amount: Math.round(monthlyMaintenanceCost), color: '#f59e0b' },
    { name: 'Safety Incidents', key: 'safety', amount: Math.round(monthlySafetyCost), color: '#8b5cf6' },
  ]

  return {
    activeWorkersCount: assignedWorkers.length,
    presentWorkersCount: presentWorkers.length,
    idleWorkersCount: idleWorkers.length,
    operatingMachinesCount: operatingMachines.length,
    idleMachinesCount: idleMachines.length,
    faultMachinesCount: faultMachines.length,
    productivityPct,
    machineUtilizationPct,
    dailyUnitsProduced: baseDailyUnits,
    dailyDowntimeHours,
    openSafetyIncidentsCount: openIncidents.length,

    dailyRevenue,
    dailyCost,
    dailyProfit,
    monthlyRevenue,
    monthlyCost,
    monthlyProfit,
    profitMarginPct,

    monthlyDowntimeLoss,
    monthlyIdleWorkerCost,
    monthlySafetyCost,
    monthlyMaintenanceCost,
    monthlyLaborCost,
    monthlyMaterialCost,

    annualProjectedProfitBase: baseCum,
    annualProjectedProfitOptimistic: optCum,
    annualProjectedProfitPessimistic: pessCum,
    breakEvenUnitsPerMonth,
    breakEvenDayOfMonth,

    projection12Months,
    costBreakdown,
  }
}
