import type {
  AlertItem,
  FactoryProfile,
  FinancialSettings,
  HourlyProductionPoint,
  Machine,
  MaintenanceTask,
  ProductionBatch,
  SafetyIncident,
  Shift,
  Worker,
} from '@/types/factory'

export const INITIAL_PROFILE: FactoryProfile = {
  companyName: 'BharatPrecision Auto Components Pvt. Ltd.',
  plantName: 'Chakan Smart Plant — Unit 02',
  location: 'Pune, Maharashtra',
  activeShiftId: 'shift-a',
  dailyTargetUnits: 1450,
}

export const INITIAL_SHIFTS: Shift[] = [
  {
    id: 'shift-a',
    name: 'Shift A (Morning)',
    timeWindow: '06:00 – 14:00',
    supervisor: 'Rajesh Kulkarni',
    targetHeadcount: 15,
  },
  {
    id: 'shift-b',
    name: 'Shift B (Afternoon)',
    timeWindow: '14:00 – 22:00',
    supervisor: 'Priya Deshmukh',
    targetHeadcount: 14,
  },
  {
    id: 'shift-c',
    name: 'Shift C (Night)',
    timeWindow: '22:00 – 06:00',
    supervisor: 'Vikram Nair',
    targetHeadcount: 11,
  },
]

export const SKILL_CATALOG = [
  'CNC Turning',
  'Robotic Welding',
  'Hydraulic Press',
  'PLC Diagnostics',
  'Quality Inspection',
  'Assembly',
  'Laser Cutting',
  'Maintenance Tech',
]

const WORKER_NAMES = [
  'Aarav Sharma', 'Suresh Patil', 'Meera Iyer', 'Rohan Verma', 'Kavita Joshi',
  'Deepak Yadav', 'Ananya Reddy', 'Manoj Tiwari', 'Pooja Nair', 'Karan Singh',
  'Neha Gupta', 'Siddharth Rao', 'Varun Chauhan', 'Divya Menon', 'Arjun Pawar',
  'Ritu Deshpande', 'Nikhil Bansal', 'Sneha Kulkarni', 'Prakash Jadhav', 'Tanvi Mishra',
  'Gaurav Pandey', 'Swati Agarwal', 'Amitabh Bose', 'Shruti Hegde', 'Vivek Choudhary',
  'Bhavna Mehta', 'Harish Gowda', 'Komal Kapoor', 'Tarun Malhotra', 'Pallavi Joshi',
  'Ramesh Solanki', 'Nandini Das', 'Pankaj Saini', 'Aditi Kulkarni', 'Yogesh More',
  'Sonali Bhosale', 'Ashish Saxena', 'Rekha Pillai', 'Mohit Rathore', 'Ishaan Sinha',
]

export const INITIAL_MACHINES: Machine[] = [
  {
    id: 'm-01', code: 'M-01', name: 'CNC Turning Center Alpha', line: 'Line 1 · Shafts',
    requiredSkill: 'CNC Turning', status: 'operating', usageHours: 1420, serviceIntervalHours: 1600,
    temperatureC: 62, vibrationMmS: 2.1, assignedWorkerId: 'w-01', currentBatchId: 'b-01',
    uptimePct: 95.4, downtimeHoursToday: 0.2, faultReason: null,
    lastServiceDate: '2026-11-12', nextServiceDate: '2026-12-18',
  },
  {
    id: 'm-02', code: 'M-02', name: 'CNC Milling 5-Axis', line: 'Line 1 · Shafts',
    requiredSkill: 'CNC Turning', status: 'operating', usageHours: 1180, serviceIntervalHours: 1500,
    temperatureC: 59, vibrationMmS: 1.9, assignedWorkerId: 'w-02', currentBatchId: 'b-01',
    uptimePct: 96.1, downtimeHoursToday: 0.1, faultReason: null,
    lastServiceDate: '2026-11-18', nextServiceDate: '2026-12-26',
  },
  {
    id: 'm-03', code: 'M-03', name: 'Robotic MIG Welder R1', line: 'Line 2 · Chassis',
    requiredSkill: 'Robotic Welding', status: 'operating', usageHours: 1740, serviceIntervalHours: 1800,
    temperatureC: 68, vibrationMmS: 2.8, assignedWorkerId: 'w-03', currentBatchId: 'b-02',
    uptimePct: 91.8, downtimeHoursToday: 0.4, faultReason: null,
    lastServiceDate: '2026-10-28', nextServiceDate: '2026-12-09',
  },
  {
    id: 'm-04', code: 'M-04', name: 'Hydraulic Press 250T', line: 'Line 2 · Chassis',
    requiredSkill: 'Hydraulic Press', status: 'operating', usageHours: 980, serviceIntervalHours: 1400,
    temperatureC: 57, vibrationMmS: 2.0, assignedWorkerId: 'w-04', currentBatchId: 'b-02',
    uptimePct: 94.5, downtimeHoursToday: 0.3, faultReason: null,
    lastServiceDate: '2026-11-20', nextServiceDate: '2026-12-29',
  },
  {
    id: 'm-05', code: 'M-05', name: 'Fiber Laser Cutter L1', line: 'Line 3 · Housings',
    requiredSkill: 'Laser Cutting', status: 'operating', usageHours: 890, serviceIntervalHours: 1500,
    temperatureC: 54, vibrationMmS: 1.4, assignedWorkerId: 'w-05', currentBatchId: 'b-03',
    uptimePct: 97.2, downtimeHoursToday: 0.0, faultReason: null,
    lastServiceDate: '2026-11-22', nextServiceDate: '2027-01-04',
  },
  {
    id: 'm-06', code: 'M-06', name: 'Automated Assembly Cell A', line: 'Line 3 · Housings',
    requiredSkill: 'Assembly', status: 'idle', usageHours: 760, serviceIntervalHours: 1200,
    temperatureC: 41, vibrationMmS: 0.8, assignedWorkerId: null, currentBatchId: 'b-03',
    uptimePct: 86.0, downtimeHoursToday: 1.1, faultReason: null,
    lastServiceDate: '2026-11-15', nextServiceDate: '2026-12-22',
  },
  {
    id: 'm-07', code: 'M-07', name: 'High-Torque Press H7', line: 'Line 2 · Chassis',
    requiredSkill: 'Hydraulic Press', status: 'fault', usageHours: 1945, serviceIntervalHours: 2000,
    temperatureC: 84, vibrationMmS: 5.9, assignedWorkerId: 'w-06', currentBatchId: 'b-04',
    uptimePct: 76.4, downtimeHoursToday: 2.8, faultReason: 'Hydraulic seal pressure drop & bearing overheat',
    lastServiceDate: '2026-10-14', nextServiceDate: '2026-12-07',
  },
  {
    id: 'm-08', code: 'M-08', name: 'CNC Grinding Unit G2', line: 'Line 1 · Shafts',
    requiredSkill: 'CNC Turning', status: 'operating', usageHours: 1310, serviceIntervalHours: 1600,
    temperatureC: 61, vibrationMmS: 2.3, assignedWorkerId: 'w-07', currentBatchId: 'b-01',
    uptimePct: 93.7, downtimeHoursToday: 0.2, faultReason: null,
    lastServiceDate: '2026-11-10', nextServiceDate: '2026-12-19',
  },
  {
    id: 'm-09', code: 'M-09', name: 'Vision Quality Scanner Q1', line: 'Line 4 · QA & Pack',
    requiredSkill: 'Quality Inspection', status: 'operating', usageHours: 640, serviceIntervalHours: 1200,
    temperatureC: 45, vibrationMmS: 0.9, assignedWorkerId: 'w-08', currentBatchId: 'b-05',
    uptimePct: 98.4, downtimeHoursToday: 0.0, faultReason: null,
    lastServiceDate: '2026-11-25', nextServiceDate: '2027-01-12',
  },
  {
    id: 'm-10', code: 'M-10', name: 'PLC Stamping Line S2', line: 'Line 3 · Housings',
    requiredSkill: 'PLC Diagnostics', status: 'operating', usageHours: 1520, serviceIntervalHours: 1700,
    temperatureC: 64, vibrationMmS: 2.6, assignedWorkerId: 'w-09', currentBatchId: 'b-03',
    uptimePct: 92.1, downtimeHoursToday: 0.4, faultReason: null,
    lastServiceDate: '2026-11-02', nextServiceDate: '2026-12-12',
  },
  {
    id: 'm-11', code: 'M-11', name: 'Robotic Spot Welder R2', line: 'Line 2 · Chassis',
    requiredSkill: 'Robotic Welding', status: 'idle', usageHours: 1090, serviceIntervalHours: 1600,
    temperatureC: 43, vibrationMmS: 1.0, assignedWorkerId: null, currentBatchId: 'b-04',
    uptimePct: 88.2, downtimeHoursToday: 0.9, faultReason: null,
    lastServiceDate: '2026-11-16', nextServiceDate: '2026-12-24',
  },
  {
    id: 'm-12', code: 'M-12', name: 'Torque Assembly Rig B', line: 'Line 4 · QA & Pack',
    requiredSkill: 'Assembly', status: 'operating', usageHours: 820, serviceIntervalHours: 1400,
    temperatureC: 51, vibrationMmS: 1.5, assignedWorkerId: 'w-10', currentBatchId: 'b-05',
    uptimePct: 95.8, downtimeHoursToday: 0.1, faultReason: null,
    lastServiceDate: '2026-11-19', nextServiceDate: '2026-12-30',
  },
  {
    id: 'm-13', code: 'M-13', name: 'CNC Gear Hobbing Unit', line: 'Line 1 · Shafts',
    requiredSkill: 'CNC Turning', status: 'operating', usageHours: 1650, serviceIntervalHours: 1800,
    temperatureC: 67, vibrationMmS: 3.1, assignedWorkerId: 'w-11', currentBatchId: 'b-01',
    uptimePct: 90.5, downtimeHoursToday: 0.5, faultReason: null,
    lastServiceDate: '2026-10-30', nextServiceDate: '2026-12-10',
  },
  {
    id: 'm-14', code: 'M-14', name: 'Laser Etch & Barcoder', line: 'Line 4 · QA & Pack',
    requiredSkill: 'Laser Cutting', status: 'idle', usageHours: 510, serviceIntervalHours: 1200,
    temperatureC: 39, vibrationMmS: 0.7, assignedWorkerId: null, currentBatchId: 'b-05',
    uptimePct: 89.4, downtimeHoursToday: 0.8, faultReason: null,
    lastServiceDate: '2026-11-24', nextServiceDate: '2027-01-08',
  },
  {
    id: 'm-15', code: 'M-15', name: 'Automated Coolant & Wash', line: 'Line 3 · Housings',
    requiredSkill: 'PLC Diagnostics', status: 'operating', usageHours: 1210, serviceIntervalHours: 1500,
    temperatureC: 56, vibrationMmS: 1.8, assignedWorkerId: 'w-12', currentBatchId: 'b-03',
    uptimePct: 94.0, downtimeHoursToday: 0.2, faultReason: null,
    lastServiceDate: '2026-11-11', nextServiceDate: '2026-12-20',
  },
]

const PRIMARY_SKILLS_FOR_SEED = [
  'CNC Turning', 'CNC Turning', 'Robotic Welding', 'Hydraulic Press',
  'Laser Cutting', 'Hydraulic Press', 'CNC Turning', 'Quality Inspection',
  'PLC Diagnostics', 'Assembly', 'CNC Turning', 'PLC Diagnostics',
  'Robotic Welding', 'Assembly', 'Laser Cutting',
]

export const INITIAL_WORKERS: Worker[] = WORKER_NAMES.map((name, idx) => {
  const num = idx + 1
  const id = `w-${String(num).padStart(2, '0')}`
  const shiftId = idx < 15 ? 'shift-a' : idx < 29 ? 'shift-b' : 'shift-c'
  const primarySkill = PRIMARY_SKILLS_FOR_SEED[idx % PRIMARY_SKILLS_FOR_SEED.length]
  const secondarySkill = SKILL_CATALOG[(idx + 3) % SKILL_CATALOG.length]
  const skills = Array.from(new Set([primarySkill, secondarySkill]))

  const assignedMachine = INITIAL_MACHINES.find((m) => m.assignedWorkerId === id) ?? null
  const attendance =
    idx === 13 ? 'absent' : idx === 14 ? 'late' : idx === 28 ? 'on_leave' : 'present'

  return {
    id,
    name,
    employeeCode: `EMP-${101 + idx}`,
    role:
      primarySkill === 'Maintenance Tech'
        ? 'Maintenance Engineer'
        : primarySkill === 'Quality Inspection'
        ? 'QA Specialist'
        : `${primarySkill} Operator`,
    skills,
    skillLevel: (idx % 3) + 3, // 3 to 5
    shiftId,
    attendance,
    assignedMachineId: assignedMachine ? assignedMachine.id : null,
    efficiencyPct: 78 + ((idx * 7) % 19),
    safetyScore: idx === 5 ? 84 : 92 + (idx % 8),
    hourlyRateINR: 215 + (idx % 5) * 20,
    incidentsCount: idx === 5 || idx === 19 ? 1 : 0,
  }
})

export const INITIAL_BATCHES: ProductionBatch[] = [
  {
    id: 'b-01',
    productName: 'EV Rotor Drive Shafts',
    sku: 'BP-EV-402',
    line: 'Line 1 · Shafts',
    machineId: 'm-01',
    targetUnits: 420,
    producedUnits: 348,
    defectUnits: 6,
    downtimeMinutes: 24,
    status: 'in_progress',
    shiftId: 'shift-a',
    startedAt: '06:15 AM',
  },
  {
    id: 'b-02',
    productName: 'Heavy Axle Chassis Brackets',
    sku: 'BP-AX-118',
    line: 'Line 2 · Chassis',
    machineId: 'm-03',
    targetUnits: 310,
    producedUnits: 256,
    defectUnits: 5,
    downtimeMinutes: 35,
    status: 'in_progress',
    shiftId: 'shift-a',
    startedAt: '06:30 AM',
  },
  {
    id: 'b-03',
    productName: 'Die-Cast Gearbox Housings',
    sku: 'BP-GB-209',
    line: 'Line 3 · Housings',
    machineId: 'm-05',
    targetUnits: 380,
    producedUnits: 294,
    defectUnits: 4,
    downtimeMinutes: 48,
    status: 'in_progress',
    shiftId: 'shift-a',
    startedAt: '06:10 AM',
  },
  {
    id: 'b-04',
    productName: 'Suspension Sub-Frame Plates',
    sku: 'BP-SF-510',
    line: 'Line 2 · Chassis',
    machineId: 'm-07',
    targetUnits: 220,
    producedUnits: 118,
    defectUnits: 7,
    downtimeMinutes: 168,
    status: 'delayed',
    shiftId: 'shift-a',
    startedAt: '07:00 AM',
  },
  {
    id: 'b-05',
    productName: 'Precision Hub Assemblies',
    sku: 'BP-HB-774',
    line: 'Line 4 · QA & Pack',
    machineId: 'm-12',
    targetUnits: 320,
    producedUnits: 271,
    defectUnits: 2,
    downtimeMinutes: 18,
    status: 'in_progress',
    shiftId: 'shift-a',
    startedAt: '06:20 AM',
  },
]

export const INITIAL_HOURLY_SERIES: HourlyProductionPoint[] = [
  { hour: '06:00', actual: 132, target: 150 },
  { hour: '07:00', actual: 148, target: 155 },
  { hour: '08:00', actual: 162, target: 160 },
  { hour: '09:00', actual: 154, target: 165 },
  { hour: '10:00', actual: 141, target: 165 },
  { hour: '11:00', actual: 168, target: 170 },
  { hour: '12:00', actual: 159, target: 170 },
  { hour: '13:00', actual: 172, target: 175 },
]

export const INITIAL_SAFETY_INCIDENTS: SafetyIncident[] = [
  {
    id: 'inc-01',
    title: 'Thermal glove compliance miss near Press H7',
    type: 'ppe_violation',
    severity: 'medium',
    workerId: 'w-06',
    machineId: 'm-07',
    description: 'Operator approached hydraulic manifold without heat-resistant gauntlets during pressure check.',
    reportedAt: new Date(Date.now() - 1000 * 60 * 52).toISOString(),
    status: 'investigating',
    estimatedCostINR: 12000,
  },
  {
    id: 'inc-02',
    title: 'Minor coolant mist leak on Line 3 walkway',
    type: 'equipment_hazard',
    severity: 'low',
    workerId: 'w-20',
    machineId: 'm-15',
    description: 'Floor anti-slip mat soaked near coolant return valve; area cordoned and mopped.',
    reportedAt: new Date(Date.now() - 1000 * 60 * 195).toISOString(),
    status: 'resolved',
    estimatedCostINR: 6500,
  },
]

export const INITIAL_MAINTENANCE_TASKS: MaintenanceTask[] = [
  {
    id: 'mt-01',
    machineId: 'm-07',
    title: 'Replace hydraulic primary seal & inspect thrust bearing',
    type: 'corrective',
    scheduledDate: '2026-12-06',
    status: 'overdue',
    technicianName: 'Arvind Sawant',
    estimatedCostINR: 28500,
    notes: 'Triggered by 84°C overheat and 5.9 mm/s RMS vibration spike.',
  },
  {
    id: 'mt-02',
    machineId: 'm-03',
    title: 'MIG wire-feeder calibration & torch shroud service',
    type: 'predictive',
    scheduledDate: '2026-12-09',
    status: 'scheduled',
    technicianName: 'Rakesh More',
    estimatedCostINR: 14000,
    notes: '1,740 / 1,800 service hours reached (96.7% interval utilization).',
  },
  {
    id: 'mt-03',
    machineId: 'm-13',
    title: 'Gear hobbing spindle lubrication flush',
    type: 'preventive',
    scheduledDate: '2026-12-10',
    status: 'scheduled',
    technicianName: 'Arvind Sawant',
    estimatedCostINR: 11500,
    notes: 'Scheduled 1,800-hr preventive overhaul.',
  },
  {
    id: 'mt-04',
    machineId: 'm-01',
    title: 'Chuck jaw alignment & coolant filter swap',
    type: 'preventive',
    scheduledDate: '2026-11-12',
    status: 'completed',
    technicianName: 'Rakesh More',
    estimatedCostINR: 9800,
    notes: 'Completed with zero runout variance.',
  },
]

export const INITIAL_ALERTS: AlertItem[] = [
  {
    id: 'al-01',
    category: 'downtime',
    severity: 'critical',
    title: 'Machine M-07 fault — High-Torque Press H7 halted',
    message: 'Hydraulic seal pressure drop & bearing overheat (84°C). Line 2 batch BP-SF-510 delayed by 2.8 hrs.',
    sourceId: 'm-07',
    createdAt: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
    acknowledged: false,
  },
  {
    id: 'al-02',
    category: 'production',
    severity: 'warning',
    title: 'Line 2 output 14% below shift target',
    message: 'Suspension Sub-Frame Plates (BP-SF-510) at 118/220 units due to M-07 downtime.',
    sourceId: 'b-04',
    createdAt: new Date(Date.now() - 1000 * 60 * 28).toISOString(),
    acknowledged: false,
  },
  {
    id: 'al-03',
    category: 'maintenance',
    severity: 'warning',
    title: 'Predictive risk high on M-03 & M-13',
    message: 'M-03 at 96.7% service interval (1,740/1,800 hrs). Schedule preventive window within 72h.',
    sourceId: 'm-03',
    createdAt: new Date(Date.now() - 1000 * 60 * 44).toISOString(),
    acknowledged: false,
  },
  {
    id: 'al-04',
    category: 'safety',
    severity: 'warning',
    title: 'PPE compliance notice near Press H7',
    message: 'Thermal glove violation logged for EMP-106; safety supervisor reviewing.',
    sourceId: 'inc-01',
    createdAt: new Date(Date.now() - 1000 * 60 * 52).toISOString(),
    acknowledged: false,
  },
  {
    id: 'al-05',
    category: 'workforce',
    severity: 'info',
    title: '3 idle machines awaiting operator assignment',
    message: 'M-06, M-11, and M-14 are idle on Shift A while 3 qualified operators are unassigned.',
    sourceId: 'shift-a',
    createdAt: new Date(Date.now() - 1000 * 60 * 65).toISOString(),
    acknowledged: false,
  },
]

export const DEFAULT_FINANCIAL_SETTINGS: FinancialSettings = {
  sellingPricePerUnit: 1450,
  materialCostPerUnit: 620,
  hourlyWage: 240,
  overtimeRate: 360,
  machineRunningCostPerHour: 480,
  maintenanceCostPerTask: 14500,
  downtimeCostPerHour: 8500,
  fixedMonthlyOverheads: 950000,
  safetyIncidentCost: 18000,
}
