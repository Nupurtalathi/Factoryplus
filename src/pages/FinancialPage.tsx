import * as React from 'react'
import {
  Download,
  IndianRupee,
  KeyRound,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Slider } from '@/components/ui/slider'
import { useFactoryStore } from '@/store/useFactoryStore'
import {
  fetchClaudeFinancialReport,
  generateRuleBasedReport,
  type AIAnalystReport,
} from '@/utils/aiAnalyst'
import { computeFinancialMetrics } from '@/utils/financialEngine'
import { formatINR } from '@/utils/format'
import { downloadFinancialPdfReport } from '@/utils/pdfReport'

export function FinancialPage() {
  const profile = useFactoryStore((s) => s.profile)
  const workers = useFactoryStore((s) => s.workers)
  const machines = useFactoryStore((s) => s.machines)
  const batches = useFactoryStore((s) => s.batches)
  const safetyIncidents = useFactoryStore((s) => s.safetyIncidents)
  const maintenanceTasks = useFactoryStore((s) => s.maintenanceTasks)
  const financialSettings = useFactoryStore((s) => s.financialSettings)
  const updateFinancialSettings = useFactoryStore((s) => s.updateFinancialSettings)
  const resetFinancialSettings = useFactoryStore((s) => s.resetFinancialSettings)
  const whatIf = useFactoryStore((s) => s.whatIf)
  const updateWhatIf = useFactoryStore((s) => s.updateWhatIf)
  const resetWhatIf = useFactoryStore((s) => s.resetWhatIf)
  const claudeApiKey = useFactoryStore((s) => s.claudeApiKey)
  const setClaudeApiKey = useFactoryStore((s) => s.setClaudeApiKey)

  const [settingsOpen, setSettingsOpen] = React.useState(false)
  const [aiLoading, setAiLoading] = React.useState(false)
  const [chartMode, setChartMode] = React.useState<'cumulative' | 'monthly'>('cumulative')

  const metrics = React.useMemo(
    () =>
      computeFinancialMetrics({
        workers,
        machines,
        batches,
        safetyIncidents,
        maintenanceTasks,
        settings: financialSettings,
        whatIf,
      }),
    [workers, machines, batches, safetyIncidents, maintenanceTasks, financialSettings, whatIf]
  )

  const liveRuleReport = React.useMemo(
    () => generateRuleBasedReport(metrics, machines),
    [metrics, machines]
  )
  const [claudeReport, setClaudeReport] = React.useState<AIAnalystReport | null>(null)
  const aiReport = claudeApiKey.trim() && claudeReport ? claudeReport : liveRuleReport

  const handleRefreshAI = async () => {
    setAiLoading(true)
    const report = await fetchClaudeFinancialReport({
      apiKey: claudeApiKey,
      metrics,
      machines,
    })
    setClaudeReport(report)
    setAiLoading(false)
  }

  const handleDownloadPdf = () => {
    downloadFinancialPdfReport({
      profile,
      metrics,
      aiReport,
    })
  }

  const totalMonthlyCosts = metrics.costBreakdown.reduce((s, c) => s + c.amount, 0)

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-white">
              Financial Insights & 1-Year Profit/Loss Forecast
            </h2>
            <Badge variant="teal" dot>
              Live Telemetry Linked
            </Badge>
          </div>
          <p className="text-xs text-slate-400">
            Deterministic unit economics from {metrics.operatingMachinesCount} running machines,{' '}
            {metrics.presentWorkersCount} on-shift workers & {metrics.dailyDowntimeHours.toFixed(1)}h daily downtime
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => setSettingsOpen((v) => !v)}>
            <SlidersHorizontal className="h-4 w-4" />
            {settingsOpen ? 'Hide cost settings' : 'Edit cost settings'}
          </Button>
          <Button onClick={handleDownloadPdf}>
            <Download className="h-4 w-4" />
            Download PDF report
          </Button>
        </div>
      </div>

      {/* Collapsible Cost Inputs Settings Panel */}
      {settingsOpen && (
        <Card className="border-teal-500/30">
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>Financial Model Inputs (Editable Defaults)</CardTitle>
                <CardDescription>
                  Adjust pricing, labor rates, running costs, and overheads in ₹ — calculations update immediately
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={resetFinancialSettings}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset defaults
              </Button>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 pt-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Selling Price / Unit (₹)</label>
              <Input
                type="number"
                value={financialSettings.sellingPricePerUnit}
                onChange={(e) =>
                  updateFinancialSettings({ sellingPricePerUnit: Math.max(100, Number(e.target.value) || 0) })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Material Cost / Unit (₹)</label>
              <Input
                type="number"
                value={financialSettings.materialCostPerUnit}
                onChange={(e) =>
                  updateFinancialSettings({ materialCostPerUnit: Math.max(0, Number(e.target.value) || 0) })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Hourly Wage (₹)</label>
              <Input
                type="number"
                value={financialSettings.hourlyWage}
                onChange={(e) =>
                  updateFinancialSettings({ hourlyWage: Math.max(50, Number(e.target.value) || 0) })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Overtime Rate / hr (₹)</label>
              <Input
                type="number"
                value={financialSettings.overtimeRate}
                onChange={(e) =>
                  updateFinancialSettings({ overtimeRate: Math.max(50, Number(e.target.value) || 0) })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Machine Running / hr (₹)</label>
              <Input
                type="number"
                value={financialSettings.machineRunningCostPerHour}
                onChange={(e) =>
                  updateFinancialSettings({
                    machineRunningCostPerHour: Math.max(0, Number(e.target.value) || 0),
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Maintenance / Task (₹)</label>
              <Input
                type="number"
                value={financialSettings.maintenanceCostPerTask}
                onChange={(e) =>
                  updateFinancialSettings({
                    maintenanceCostPerTask: Math.max(0, Number(e.target.value) || 0),
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Downtime Loss / hr (₹)</label>
              <Input
                type="number"
                value={financialSettings.downtimeCostPerHour}
                onChange={(e) =>
                  updateFinancialSettings({
                    downtimeCostPerHour: Math.max(0, Number(e.target.value) || 0),
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Fixed Overheads / mo (₹)</label>
              <Input
                type="number"
                value={financialSettings.fixedMonthlyOverheads}
                onChange={(e) =>
                  updateFinancialSettings({
                    fixedMonthlyOverheads: Math.max(0, Number(e.target.value) || 0),
                  })
                }
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="bg-gradient-to-br from-slate-900 via-[#0d192b] to-teal-950/60 border-teal-500/30">
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Projected Annual Profit</span>
              {metrics.annualProjectedProfitBase >= 0 ? (
                <TrendingUp className="h-4 w-4 text-teal-400" />
              ) : (
                <TrendingDown className="h-4 w-4 text-rose-400" />
              )}
            </div>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-white">
              {formatINR(metrics.annualProjectedProfitBase, { compact: true })}
            </p>
            <p className="mt-1 text-[11px] text-teal-300">
              Opt: {formatINR(metrics.annualProjectedProfitOptimistic, { compact: true })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Monthly Run-Rate</span>
              <IndianRupee className="h-4 w-4 text-teal-400" />
            </div>
            <p
              className={`mt-2 text-2xl font-bold ${
                metrics.monthlyProfit >= 0 ? 'text-white' : 'text-rose-400'
              }`}
            >
              {formatINR(metrics.monthlyProfit, { compact: true })}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Daily: {formatINR(metrics.dailyProfit, { compact: true })} · Rev{' '}
              {formatINR(metrics.monthlyRevenue, { compact: true })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-400">Operating Margin</p>
            <p className="mt-2 text-2xl font-bold text-white">
              {metrics.profitMarginPct.toFixed(1)}%
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Break-even: {metrics.breakEvenUnitsPerMonth.toLocaleString('en-IN')} units/mo
              {metrics.breakEvenDayOfMonth ? ` (Day ${metrics.breakEvenDayOfMonth})` : ' (Unmet)'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-400">Monthly Downtime Cost</p>
            <p className="mt-2 text-2xl font-bold text-rose-400">
              {formatINR(metrics.monthlyDowntimeLoss, { compact: true })}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              {metrics.dailyDowntimeHours.toFixed(1)} hrs/day · {metrics.faultMachinesCount} faulted
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-400">Idle-Worker Cost / mo</p>
            <p className="mt-2 text-2xl font-bold text-amber-400">
              {formatINR(metrics.monthlyIdleWorkerCost, { compact: true })}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              {metrics.idleWorkersCount} unassigned present operators
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>12-Month Profit / Loss Forecast (3 Scenarios)</CardTitle>
                <CardDescription>
                  Base (current trend) · Optimistic (+10% prod, -20% downtime) · Pessimistic (-10% prod, +faults)
                </CardDescription>
              </div>
              <div className="inline-flex rounded-lg bg-slate-950 border border-slate-800 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setChartMode('cumulative')}
                  className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                    chartMode === 'cumulative' ? 'bg-slate-800 text-white' : 'text-slate-400'
                  }`}
                >
                  Cumulative
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('monthly')}
                  className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                    chartMode === 'monthly' ? 'bg-slate-800 text-white' : 'text-slate-400'
                  }`}
                >
                  Monthly
                </button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metrics.projection12Months} margin={{ top: 10, right: 16, left: 6, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tickFormatter={(v: number) => formatINR(v, { compact: true })}
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                    width={72}
                  />
                  <Tooltip
                    formatter={(val) => formatINR(Number(val ?? 0), { compact: true })}
                    contentStyle={{
                      borderRadius: '12px',
                      backgroundColor: '#0f172a',
                      border: '1px solid #1e293b',
                      color: '#f1f5f9',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#cbd5e1' }} />
                  <Line
                    type="monotone"
                    dataKey={chartMode === 'cumulative' ? 'optimisticCumulative' : 'optimisticProfit'}
                    name="Optimistic"
                    stroke="#2dd4bf"
                    strokeWidth={2.5}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey={chartMode === 'cumulative' ? 'baseCumulative' : 'baseProfit'}
                    name="Base (Live Trend)"
                    stroke="#f8fafc"
                    strokeWidth={3}
                    dot={{ r: 3, fill: '#f8fafc' }}
                  />
                  <Line
                    type="monotone"
                    dataKey={chartMode === 'cumulative' ? 'pessimisticCumulative' : 'pessimisticProfit'}
                    name="Pessimistic"
                    stroke="#fb7185"
                    strokeWidth={2.2}
                    strokeDasharray="5 4"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Cost Breakdown Donut */}
        <Card className="lg:col-span-4 flex flex-col">
          <CardHeader>
            <CardTitle>Monthly Cost Breakdown</CardTitle>
            <CardDescription>
              Total Monthly Cost: <strong className="text-slate-200">{formatINR(totalMonthlyCosts, { compact: true })}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-between">
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.costBreakdown}
                    dataKey="amount"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={2}
                    stroke="#0f172a"
                  >
                    {metrics.costBreakdown.map((entry) => (
                      <Cell
                        key={entry.key}
                        fill={entry.key === 'labor' ? '#38bdf8' : entry.color}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => formatINR(Number(val ?? 0), { compact: true })}
                    contentStyle={{
                      borderRadius: '10px',
                      backgroundColor: '#0f172a',
                      border: '1px solid #1e293b',
                      color: '#f1f5f9',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-1.5 pt-2">
              {metrics.costBreakdown.map((item) => (
                <div key={item.key} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-300">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.key === 'labor' ? '#38bdf8' : item.color }}
                    />
                    {item.name}
                  </span>
                  <span className="font-semibold tabular-nums text-slate-100">
                    {formatINR(item.amount, { compact: true })}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: What-If Sliders + AI Analyst Panel */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>What-If Scenario Simulator</CardTitle>
                <CardDescription>Drag sliders to stress-test profit & break-even instantly</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={resetWhatIf}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Slider
              label="Productivity Change"
              min={-25}
              max={25}
              value={whatIf.productivityDeltaPct}
              displayValue={`${whatIf.productivityDeltaPct > 0 ? '+' : ''}${whatIf.productivityDeltaPct}%`}
              onChange={(v) => updateWhatIf({ productivityDeltaPct: v })}
            />
            <Slider
              label="Downtime Change"
              min={-50}
              max={50}
              value={whatIf.downtimeDeltaPct}
              displayValue={`${whatIf.downtimeDeltaPct > 0 ? '+' : ''}${whatIf.downtimeDeltaPct}%`}
              onChange={(v) => updateWhatIf({ downtimeDeltaPct: v })}
            />
            <Slider
              label="Headcount Delta (Workers)"
              min={-10}
              max={15}
              value={whatIf.headcountDelta}
              displayValue={`${whatIf.headcountDelta > 0 ? '+' : ''}${whatIf.headcountDelta}`}
              onChange={(v) => updateWhatIf({ headcountDelta: v })}
            />
            <Slider
              label="Wage Adjustment"
              min={-15}
              max={25}
              value={whatIf.wageDeltaPct}
              displayValue={`${whatIf.wageDeltaPct > 0 ? '+' : ''}${whatIf.wageDeltaPct}%`}
              onChange={(v) => updateWhatIf({ wageDeltaPct: v })}
            />
            <Slider
              label="Selling Price Adjustment"
              min={-15}
              max={25}
              value={whatIf.priceDeltaPct}
              displayValue={`${whatIf.priceDeltaPct > 0 ? '+' : ''}${whatIf.priceDeltaPct}%`}
              onChange={(v) => updateWhatIf({ priceDeltaPct: v })}
            />
          </CardContent>
        </Card>

        {/* AI Analyst Panel */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-teal-400" />
                  <CardTitle>AI Financial Analyst</CardTitle>
                  <Badge variant={aiReport.source === 'claude' ? 'teal' : 'neutral'}>
                    {aiReport.source === 'claude' ? 'Claude API' : 'Rule-Based Engine'}
                  </Badge>
                </div>
                <CardDescription>
                  Plain-English CFO briefing & prioritized ₹ recommendations
                </CardDescription>
              </div>

              <Button size="sm" variant="outline" onClick={handleRefreshAI} disabled={aiLoading}>
                <RefreshCw className={`h-3.5 w-3.5 ${aiLoading ? 'animate-spin' : ''}`} />
                {aiLoading ? 'Analyzing...' : 'Refresh analysis'}
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2">
              <KeyRound className="h-3.5 w-3.5 text-slate-500" />
              <input
                type="password"
                value={claudeApiKey}
                onChange={(e) => setClaudeApiKey(e.target.value)}
                placeholder="Optional Claude API key (sk-ant-...) — auto-falls back if blank"
                className="min-w-0 flex-1 bg-transparent text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none"
              />
            </div>

            {aiLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : (
              <>
                <div className="rounded-xl border border-teal-500/30 bg-teal-500/10 p-4 text-sm leading-relaxed text-teal-100">
                  {aiReport.summary}
                </div>

                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Prioritized Recommendations
                  </h4>
                  {aiReport.recommendations.map((rec, idx) => (
                    <div
                      key={idx}
                      className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3.5"
                    >
                      <div className="space-y-1 max-w-lg">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              rec.priority === 'High'
                                ? 'fault'
                                : rec.priority === 'Quick Win'
                                ? 'teal'
                                : 'idle'
                            }
                          >
                            {rec.priority}
                          </Badge>
                          <span className="text-xs font-semibold text-slate-100">{rec.title}</span>
                        </div>
                        <p className="text-xs text-slate-400">{rec.action}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-medium uppercase text-slate-500">
                          Est. Annual Impact
                        </span>
                        <p className="text-sm font-bold text-teal-400">
                          +{formatINR(rec.estimatedAnnualImpactINR, { compact: true })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
