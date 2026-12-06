import { jsPDF } from 'jspdf'
import type { FactoryProfile } from '@/types/factory'
import type { AIAnalystReport } from '@/utils/aiAnalyst'
import type { FinancialMetrics } from '@/utils/financialEngine'
import { formatINR } from '@/utils/format'

export function downloadFinancialPdfReport(params: {
  profile: FactoryProfile
  metrics: FinancialMetrics
  aiReport: AIAnalystReport
}) {
  const { profile, metrics, aiReport } = params
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 14
  const contentWidth = pageWidth - margin * 2

  // Helper to replace ₹ with Rs. if standard Helvetica font lacks glyph support
  const safeInr = (val: number, compact = false) =>
    formatINR(val, { compact }).replace(/₹/g, 'Rs. ')

  // Header band
  doc.setFillColor(15, 27, 45) // dark navy
  doc.rect(0, 0, pageWidth, 34, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(17)
  doc.text('FactoryPulse — Financial Insights & 1-Year Forecast', margin, 14)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(186, 230, 253)
  doc.text(`${profile.companyName} | ${profile.plantName} (${profile.location})`, margin, 21)
  doc.text(
    `Generated: ${new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })}`,
    margin,
    27
  )

  let y = 43

  // KPI Summary Grid (2 rows x 3 cols)
  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text('Executive Financial Snapshot', margin, y)
  y += 5

  const kpis = [
    { label: '12-Mo Projected Profit (Base)', value: safeInr(metrics.annualProjectedProfitBase, true) },
    { label: 'Monthly Profit Run-Rate', value: safeInr(metrics.monthlyProfit, true) },
    { label: 'Operating Profit Margin', value: `${metrics.profitMarginPct.toFixed(1)}%` },
    { label: 'Monthly Downtime Loss', value: safeInr(metrics.monthlyDowntimeLoss, true) },
    { label: 'Monthly Idle-Worker Cost', value: safeInr(metrics.monthlyIdleWorkerCost, true) },
    {
      label: 'Break-Even Output',
      value: `${metrics.breakEvenUnitsPerMonth.toLocaleString('en-IN')} units/mo`,
    },
  ]

  const boxW = (contentWidth - 8) / 3
  const boxH = 18
  kpis.forEach((kpi, idx) => {
    const col = idx % 3
    const row = Math.floor(idx / 3)
    const x = margin + col * (boxW + 4)
    const by = y + row * (boxH + 4)

    doc.setFillColor(248, 250, 252)
    doc.setDrawColor(226, 232, 240)
    doc.roundedRect(x, by, boxW, boxH, 2, 2, 'FD')

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)
    doc.setTextColor(100, 116, 139)
    doc.text(kpi.label, x + 3, by + 6)

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(15, 23, 42)
    doc.text(kpi.value, x + 3, by + 13.5)
  })

  y += boxH * 2 + 14

  // Mini Vector Bar Chart: 3-Scenario 12-Month Comparison
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(15, 23, 42)
  doc.text('12-Month Cumulative Profit Forecast (3 Scenarios)', margin, y)
  y += 4

  const chartBoxH = 44
  doc.setFillColor(255, 255, 255)
  doc.setDrawColor(226, 232, 240)
  doc.roundedRect(margin, y, contentWidth, chartBoxH, 2, 2, 'FD')

  const maxAbs = Math.max(
    1,
    ...metrics.projection12Months.flatMap((p) => [
      Math.abs(p.optimisticCumulative),
      Math.abs(p.baseCumulative),
      Math.abs(p.pessimisticCumulative),
    ])
  )

  const plotX = margin + 10
  const plotW = contentWidth - 20
  const baselineY = y + 32
  const maxBarH = 22

  doc.setDrawColor(203, 213, 225)
  doc.line(plotX, baselineY, plotX + plotW, baselineY)

  const stepW = plotW / metrics.projection12Months.length
  metrics.projection12Months.forEach((pt, idx) => {
    const cx = plotX + idx * stepW + 2
    const barW = Math.max(1.8, (stepW - 4) / 3)

    const bars: Array<{ val: number; rgb: [number, number, number] }> = [
      { val: pt.optimisticCumulative, rgb: [13, 148, 136] },
      { val: pt.baseCumulative, rgb: [15, 27, 45] },
      { val: pt.pessimisticCumulative, rgb: [225, 29, 72] },
    ]

    bars.forEach((b, bIdx) => {
      const h = Math.min(maxBarH, Math.max(1.5, (Math.abs(b.val) / maxAbs) * maxBarH))
      doc.setFillColor(b.rgb[0], b.rgb[1], b.rgb[2])
      if (b.val >= 0) {
        doc.rect(cx + bIdx * barW, baselineY - h, barW - 0.3, h, 'F')
      } else {
        doc.rect(cx + bIdx * barW, baselineY, barW - 0.3, Math.min(8, h), 'F')
      }
    })

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(6.5)
    doc.setTextColor(100, 116, 139)
    doc.text(pt.month, cx + 1, y + 40)
  })

  // Legend
  doc.setFontSize(7)
  doc.setFillColor(13, 148, 136)
  doc.rect(margin + 6, y + 4, 3, 3, 'F')
  doc.setTextColor(51, 65, 85)
  doc.text(`Optimistic (${safeInr(metrics.annualProjectedProfitOptimistic, true)})`, margin + 11, y + 6.5)

  doc.setFillColor(15, 27, 45)
  doc.rect(margin + 68, y + 4, 3, 3, 'F')
  doc.text(`Base (${safeInr(metrics.annualProjectedProfitBase, true)})`, margin + 73, y + 6.5)

  doc.setFillColor(225, 29, 72)
  doc.rect(margin + 124, y + 4, 3, 3, 'F')
  doc.text(`Pessimistic (${safeInr(metrics.annualProjectedProfitPessimistic, true)})`, margin + 129, y + 6.5)

  y += chartBoxH + 10

  // Monthly Cost Breakdown Table
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(15, 23, 42)
  doc.text('Monthly Cost Breakdown', margin, y)
  y += 4

  const totalCosts = metrics.costBreakdown.reduce((s, c) => s + c.amount, 0)
  metrics.costBreakdown.forEach((item, idx) => {
    const rowY = y + idx * 7
    const pct = totalCosts > 0 ? ((item.amount / totalCosts) * 100).toFixed(1) : '0.0'
    doc.setFillColor(idx % 2 === 0 ? 248 : 255, idx % 2 === 0 ? 250 : 255, idx % 2 === 0 ? 252 : 255)
    doc.rect(margin, rowY, contentWidth, 6.5, 'F')

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    doc.setTextColor(30, 41, 59)
    doc.text(item.name, margin + 3, rowY + 4.5)
    doc.text(`${pct}%`, margin + contentWidth - 48, rowY + 4.5)
    doc.setFont('helvetica', 'bold')
    doc.text(safeInr(item.amount, true), margin + contentWidth - 3, rowY + 4.5, { align: 'right' })
  })

  y += metrics.costBreakdown.length * 7 + 10

  // AI Analyst Commentary
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(15, 23, 42)
  doc.text(
    `AI Financial Analyst Summary (${aiReport.source === 'claude' ? 'Claude API' : 'Rule-Based Fallback'})`,
    margin,
    y
  )
  y += 5

  const cleanSummary = aiReport.summary.replace(/₹/g, 'Rs. ')
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(51, 65, 85)
  const summaryLines = doc.splitTextToSize(cleanSummary, contentWidth - 6)
  const summaryBoxH = summaryLines.length * 4.5 + 6
  doc.setFillColor(240, 253, 250)
  doc.setDrawColor(153, 246, 228)
  doc.roundedRect(margin, y, contentWidth, summaryBoxH, 2, 2, 'FD')
  doc.text(summaryLines, margin + 3, y + 5.5)

  y += summaryBoxH + 8

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(15, 23, 42)
  doc.text('Prioritized Recommendations', margin, y)
  y += 5

  aiReport.recommendations.forEach((rec, idx) => {
    if (y > 268) {
      doc.addPage()
      y = 18
    }
    const line = `${idx + 1}. [${rec.priority}] ${rec.title.replace(/₹/g, 'Rs. ')} — Impact: +${safeInr(
      rec.estimatedAnnualImpactINR,
      true
    )}/yr`
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    doc.setTextColor(15, 23, 42)
    doc.text(line, margin, y)
    y += 4

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(71, 85, 105)
    const actionLines = doc.splitTextToSize(rec.action.replace(/₹/g, 'Rs. '), contentWidth - 4)
    doc.text(actionLines, margin + 3, y)
    y += actionLines.length * 3.8 + 3
  })

  doc.save(`FactoryPulse-Financial-Report-${new Date().toISOString().slice(0, 10)}.pdf`)
}
