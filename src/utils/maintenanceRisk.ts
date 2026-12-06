import type { Machine } from '@/types/factory'

export interface PredictiveRiskResult {
  score: number
  tier: 'low' | 'moderate' | 'high' | 'critical'
  drivers: string[]
  recommendedAction: string
}

export function computeMachineRisk(machine: Machine): PredictiveRiskResult {
  let score = 10
  const drivers: string[] = []

  const usageRatio = machine.usageHours / Math.max(1, machine.serviceIntervalHours)
  if (usageRatio >= 0.95) {
    score += 34
    drivers.push(`Service hours at ${(usageRatio * 100).toFixed(0)}% of interval`)
  } else if (usageRatio >= 0.85) {
    score += 22
    drivers.push(`Approaching service limit (${machine.usageHours}/${machine.serviceIntervalHours}h)`)
  } else if (usageRatio >= 0.7) {
    score += 10
  }

  if (machine.temperatureC >= 78) {
    score += 26
    drivers.push(`Thermal spike (${machine.temperatureC}°C)`)
  } else if (machine.temperatureC >= 68) {
    score += 14
    drivers.push(`Elevated operating temp (${machine.temperatureC}°C)`)
  }

  if (machine.vibrationMmS >= 4.5) {
    score += 25
    drivers.push(`High vibration (${machine.vibrationMmS.toFixed(1)} mm/s)`)
  } else if (machine.vibrationMmS >= 2.8) {
    score += 12
    drivers.push(`Moderate vibration (${machine.vibrationMmS.toFixed(1)} mm/s)`)
  }

  if (machine.status === 'fault') {
    score = Math.max(score + 20, 92)
    drivers.unshift(machine.faultReason || 'Active machine fault')
  } else if (machine.downtimeHoursToday >= 1.5) {
    score += 10
    drivers.push(`${machine.downtimeHoursToday.toFixed(1)}h unplanned downtime today`)
  }

  const clamped = Math.min(99, Math.max(5, Math.round(score)))

  let tier: PredictiveRiskResult['tier'] = 'low'
  if (clamped >= 80) tier = 'critical'
  else if (clamped >= 60) tier = 'high'
  else if (clamped >= 38) tier = 'moderate'

  let recommendedAction = 'Routine monitoring on next scheduled check'
  if (tier === 'critical') {
    recommendedAction = 'Immediate lockout & corrective repair before restart'
  } else if (tier === 'high') {
    recommendedAction = 'Schedule preventive service within 48 hours'
  } else if (tier === 'moderate') {
    recommendedAction = 'Inspect lubrication, seals & calibration this week'
  }

  return {
    score: clamped,
    tier,
    drivers: drivers.length ? drivers : ['Telemetry within nominal envelope'],
    recommendedAction,
  }
}
