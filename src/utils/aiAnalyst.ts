import type { Machine } from '@/types/factory'
import type { FinancialMetrics } from '@/utils/financialEngine'
import { formatINR } from '@/utils/format'

export interface AIRecommendation {
  priority: 'High' | 'Medium' | 'Quick Win'
  title: string
  action: string
  estimatedAnnualImpactINR: number
}

export interface AIAnalystReport {
  source: 'claude' | 'rule-engine'
  summary: string
  recommendations: AIRecommendation[]
  generatedAt: string
}

export function generateRuleBasedReport(
  metrics: FinancialMetrics,
  machines: Machine[]
): AIAnalystReport {
  const faultMachines = machines.filter((m) => m.status === 'fault')
  const idleMachines = machines.filter((m) => m.status === 'idle')
  const topFault = faultMachines[0]

  const annualStr = formatINR(metrics.annualProjectedProfitBase, { compact: true })
  const downtimeMonthlyStr = formatINR(metrics.monthlyDowntimeLoss, { compact: true })
  const prodPct = Math.round(metrics.productivityPct)

  const faultClause = topFault
    ? `Machine ${topFault.code} (${topFault.name}) fault downtime is costing ${downtimeMonthlyStr} per month across the floor.`
    : `Total unplanned downtime across machines is costing ${downtimeMonthlyStr} per month.`

  const reassignCount = Math.min(metrics.idleWorkersCount, idleMachines.length)
  const potentialGainINR = Math.max(180000, reassignCount * 42000 * 12)
  const profitLiftPct =
    metrics.annualProjectedProfitBase > 0
      ? Math.max(2, Math.round((potentialGainINR / metrics.annualProjectedProfitBase) * 100))
      : 8

  const reassignClause =
    reassignCount > 0
      ? `Reassigning ${reassignCount} idle worker${reassignCount > 1 ? 's' : ''} to ${idleMachines
          .slice(0, reassignCount)
          .map((m) => m.code)
          .join(', ')} could raise annual profit by ~${profitLiftPct}%.`
      : `Workforce allocation is tight (${metrics.activeWorkersCount} operators active); focus on reducing micro-stoppages.`

  const summary =
    metrics.annualProjectedProfitBase >= 0
      ? `At ${prodPct}% productivity and ${metrics.machineUtilizationPct.toFixed(
          0
        )}% machine utilization, the factory is on track for a 12-month net profit of ${annualStr}. ${faultClause} ${reassignClause}`
      : `At ${prodPct}% productivity, the plant is currently projecting an annual net loss of ${annualStr}. ${faultClause} Immediate fault recovery and shift rebalancing are required to cross monthly break-even (${metrics.breakEvenUnitsPerMonth.toLocaleString(
          'en-IN'
        )} units/mo).`

  const recommendations: AIRecommendation[] = []

  if (faultMachines.length > 0) {
    const recoveryImpact = Math.round(metrics.monthlyDowntimeLoss * 0.65 * 12)
    recommendations.push({
      priority: 'High',
      title: `Restore ${faultMachines.map((m) => m.code).join(', ')} & clear seal/bearing fault`,
      action: `Dispatch corrective maintenance immediately and switch to predictive vibration checks to reclaim ~65% of downtime losses.`,
      estimatedAnnualImpactINR: recoveryImpact,
    })
  } else {
    recommendations.push({
      priority: 'High',
      title: 'Preventive maintenance window optimization',
      action: 'Shift routine lubrication and calibration tasks to changeover gaps between Shift B and Shift C.',
      estimatedAnnualImpactINR: Math.round(metrics.monthlyDowntimeLoss * 0.45 * 12),
    })
  }

  if (metrics.idleWorkersCount > 0 && idleMachines.length > 0) {
    recommendations.push({
      priority: 'Quick Win',
      title: `Pair ${Math.min(metrics.idleWorkersCount, idleMachines.length)} idle operators to ${idleMachines
        .slice(0, 3)
        .map((m) => m.code)
        .join(', ')}`,
      action: 'Use skill-based pairing in Workforce & Shifts to eliminate idle-wage drag and lift daily output.',
      estimatedAnnualImpactINR: Math.max(480000, Math.round(metrics.monthlyIdleWorkerCost * 0.8 * 12)),
    })
  }

  recommendations.push({
    priority: 'Medium',
    title: 'Lift line productivity by +5% via bottleneck pacing',
    action: 'Focus Shift A & Shift B pacing on Line 2 Chassis where batch variance is highest.',
    estimatedAnnualImpactINR: Math.round(metrics.monthlyRevenue * 0.05 * 0.45 * 12),
  })

  if (metrics.openSafetyIncidentsCount > 0) {
    recommendations.push({
      priority: 'Medium',
      title: 'Close open PPE & hazard incidents to curb compliance cost',
      action: 'Conduct a 15-minute toolbox safety briefing on Shift A & enforce thermal gauntlet compliance.',
      estimatedAnnualImpactINR: Math.round(Math.max(120000, metrics.monthlySafetyCost * 0.75 * 12)),
    })
  }

  return {
    source: 'rule-engine',
    summary,
    recommendations: recommendations.slice(0, 4),
    generatedAt: new Date().toISOString(),
  }
}

export async function fetchClaudeFinancialReport(params: {
  apiKey?: string
  metrics: FinancialMetrics
  machines: Machine[]
}): Promise<AIAnalystReport> {
  const key = (params.apiKey || import.meta.env.VITE_CLAUDE_API_KEY || '').trim()

  if (!key) {
    return generateRuleBasedReport(params.metrics, params.machines)
  }

  const faultList = params.machines
    .filter((m) => m.status === 'fault')
    .map((m) => `${m.code} (${m.name}: ${m.faultReason ?? 'fault'})`)
    .join('; ')

  const promptPayload = {
    productivityPct: Number(params.metrics.productivityPct.toFixed(1)),
    machineUtilizationPct: Number(params.metrics.machineUtilizationPct.toFixed(1)),
    operatingMachines: params.metrics.operatingMachinesCount,
    idleMachines: params.metrics.idleMachinesCount,
    faultMachines: faultList || 'None',
    idleWorkers: params.metrics.idleWorkersCount,
    monthlyRevenueINR: Math.round(params.metrics.monthlyRevenue),
    monthlyProfitINR: Math.round(params.metrics.monthlyProfit),
    annualProfitBaseINR: Math.round(params.metrics.annualProjectedProfitBase),
    annualProfitOptimisticINR: Math.round(params.metrics.annualProjectedProfitOptimistic),
    annualProfitPessimisticINR: Math.round(params.metrics.annualProjectedProfitPessimistic),
    monthlyDowntimeLossINR: Math.round(params.metrics.monthlyDowntimeLoss),
    monthlyIdleWorkerCostINR: Math.round(params.metrics.monthlyIdleWorkerCost),
    openSafetyIncidents: params.metrics.openSafetyIncidentsCount,
  }

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 650,
        system:
          'You are an industrial manufacturing CFO analyst. Respond strictly with valid JSON matching {"summary": string, "recommendations": [{"priority": "High"|"Medium"|"Quick Win", "title": string, "action": string, "estimatedAnnualImpactINR": number}]}. Use Indian Rupees (₹) with lakh/crore phrasing in prose. Provide 3 to 4 crisp recommendations.',
        messages: [
          {
            role: 'user',
            content: `Analyze these live factory KPIs and produce the executive summary and prioritized recommendations:\n${JSON.stringify(
              promptPayload
            )}`,
          },
        ],
      }),
    })

    if (!res.ok) {
      throw new Error(`Claude HTTP ${res.status}`)
    }

    const data = await res.json()
    const rawText: string = data?.content?.[0]?.text ?? ''
    const jsonMatch = rawText.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON in Claude response')

    const parsed = JSON.parse(jsonMatch[0]) as {
      summary?: string
      recommendations?: AIRecommendation[]
    }

    if (!parsed.summary || !Array.isArray(parsed.recommendations) || parsed.recommendations.length === 0) {
      throw new Error('Incomplete Claude response')
    }

    return {
      source: 'claude',
      summary: parsed.summary,
      recommendations: parsed.recommendations.slice(0, 5),
      generatedAt: new Date().toISOString(),
    }
  } catch {
    return generateRuleBasedReport(params.metrics, params.machines)
  }
}
