import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Check,
  Cpu,
  IndianRupee,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
  X,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useFactoryStore } from '@/store/useFactoryStore'
import { computeFinancialMetrics } from '@/utils/financialEngine'
import { formatINR } from '@/utils/format'

const FEATURES = [
  {
    icon: Users,
    title: 'Skill-Matched Workforce',
    description:
      'Plan shifts, track live attendance, and match operators to machines by certified skill and efficiency.',
  },
  {
    icon: Cpu,
    title: 'Real-Time Machine Telemetry',
    description:
      'Monitor operating, idle, and fault states across every line with temperature, vibration, and usage hours.',
  },
  {
    icon: Layers,
    title: 'Target-Linked Production',
    description:
      'Track hourly output against shift targets, detect bottleneck delays early, and trace downtime minutes.',
  },
  {
    icon: ShieldCheck,
    title: 'Proactive Floor Safety',
    description:
      'Log hazards and PPE violations in seconds, isolate risks, and maintain auditable worker safety histories.',
  },
  {
    icon: Wrench,
    title: 'Predictive Maintenance',
    description:
      'Turn hours, heat, and vibration into a live 0–100 risk score so service happens before breakdowns.',
  },
  {
    icon: IndianRupee,
    title: 'AI Financial Intelligence',
    description:
      'Convert live factory telemetry into daily P&L, 12-month forecasts, what-if scenarios, and CFO reports.',
  },
]

const FLOW_STEPS = [
  { step: '01', name: 'Plan', desc: 'Configure plant, shifts & daily unit targets' },
  { step: '02', name: 'Assign', desc: 'Pair skilled operators to the right machines' },
  { step: '03', name: 'Produce', desc: 'Execute batches with live hourly output tracking' },
  { step: '04', name: 'Monitor', desc: 'Catch faults, safety risks & line slowdowns fast' },
  { step: '05', name: 'Maintain', desc: 'Act on predictive risk scores before failure' },
  { step: '06', name: 'Improve', desc: 'Quantify rupee impact & optimize profit forecast' },
]

const COMPARISON_ROWS = [
  {
    dimension: 'Workforce + Machine + Finance link',
    factoryPulse: 'Unified single data model in real time',
    spreadsheets: 'Disconnected files updated manually',
    legacyErp: 'Siloed HR, MES & accounting modules',
  },
  {
    dimension: 'Operator-to-machine assignment',
    factoryPulse: '1-click skill & efficiency recommendation',
    spreadsheets: 'Whiteboard or memory-based rosters',
    legacyErp: 'Static allocation without skill scoring',
  },
  {
    dimension: 'Downtime & fault visibility',
    factoryPulse: 'Instant alerts + rupee cost per hour lost',
    spreadsheets: 'Discovered at end-of-shift summary',
    legacyErp: 'Logged as codes without live P&L link',
  },
  {
    dimension: 'Predictive maintenance risk',
    factoryPulse: 'Live telemetry → risk score → scheduled task',
    spreadsheets: 'Calendar-only reminders',
    legacyErp: 'Requires costly external add-ons',
  },
  {
    dimension: '1-Year Profit/Loss & What-If',
    factoryPulse: 'Deterministic engine + AI CFO narrative & PDF',
    spreadsheets: 'Fragile macros built once a quarter',
    legacyErp: 'Weeks of BI consulting to customize',
  },
  {
    dimension: 'Deployment & floor adoption',
    factoryPulse: 'Ready in minutes with clean operator UI',
    spreadsheets: 'Error-prone copy-paste workflows',
    legacyErp: '6–12 month rollout & training overhead',
  },
]

export function LandingPage() {
  const launchDemo = useFactoryStore((s) => s.launchDemo)
  const machines = useFactoryStore((s) => s.machines)
  const workers = useFactoryStore((s) => s.workers)
  const batches = useFactoryStore((s) => s.batches)
  const hourlySeries = useFactoryStore((s) => s.hourlySeries)
  const safetyIncidents = useFactoryStore((s) => s.safetyIncidents)
  const maintenanceTasks = useFactoryStore((s) => s.maintenanceTasks)
  const financialSettings = useFactoryStore((s) => s.financialSettings)
  const whatIf = useFactoryStore((s) => s.whatIf)

  const operatingCount = machines.filter((m) => m.status === 'operating').length
  const faultCount = machines.filter((m) => m.status === 'fault').length
  const presentCount = workers.filter((w) => w.attendance === 'present' || w.attendance === 'late').length

  const metrics = computeFinancialMetrics({
    workers,
    machines,
    batches,
    safetyIncidents,
    maintenanceTasks,
    settings: financialSettings,
    whatIf,
  })

  return (
    <div className="min-h-screen bg-[#060b14] text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#060b14]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400 ring-1 ring-teal-500/30">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white">FactoryPulse</span>
              <span className="ml-2 hidden rounded-full bg-teal-500/15 px-2 py-0.5 text-[11px] font-semibold text-teal-300 ring-1 ring-teal-500/25 sm:inline-block">
                Smart Plant OS
              </span>
            </div>
          </div>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-400 md:flex">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How it works
            </a>
            <a href="#comparison" className="hover:text-white transition-colors">
              Comparison
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex"
              onClick={() => launchDemo('financial')}
            >
              Financial Insights
            </Button>
            <Button size="sm" onClick={() => launchDemo('dashboard')}>
              Launch demo
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-800/80 bg-[radial-gradient(ellipse_at_top,_rgba(20,184,166,0.12),_transparent_55%)]">
        <div className="mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Hero Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-300">
                <span className="h-2 w-2 rounded-full bg-teal-400 animate-pulse-soft" />
                Live Workforce · Production · Safety · Financial Intelligence
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
                Connect people. <span className="text-teal-400">Machines.</span> Production.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
                FactoryPulse unifies shop-floor shifts, machine telemetry, predictive maintenance,
                safety compliance, and a live 1-year ₹ profit/loss forecast in one command center.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button size="lg" onClick={() => launchDemo('dashboard')}>
                  Launch demo
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => launchDemo('financial')}
                >
                  <Sparkles className="h-4 w-4 text-teal-400" />
                  Open AI Financial Forecast
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-slate-800 pt-6">
                <div>
                  <p className="text-2xl font-bold text-white">40</p>
                  <p className="text-xs text-slate-400">Skilled operators across 3 shifts</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">15</p>
                  <p className="text-xs text-slate-400">Connected CNC, press & QA units</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-teal-400">100%</p>
                  <p className="text-xs text-slate-400">Live telemetry-to-₹ forecast link</p>
                </div>
              </div>
            </div>

            {/* Hero Right Live-Looking Dashboard Preview */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/95 p-3 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.75)]">
                {/* Browser Chrome Bar */}
                <div className="mb-3 flex items-center justify-between rounded-xl bg-slate-950 px-4 py-2.5 border border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-xs font-medium text-slate-300">
                      BharatPrecision · Chakan Plant 02
                    </span>
                  </div>
                  <Badge variant="teal" dot>
                    Live Preview
                  </Badge>
                </div>

                {/* Preview KPI Strip */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                    <p className="text-[11px] font-medium text-slate-400">On Shift</p>
                    <p className="mt-0.5 text-lg font-bold text-white">{presentCount}/40</p>
                    <p className="text-[10px] text-emerald-400 font-medium">Shift A active</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                    <p className="text-[11px] font-medium text-slate-400">Machines</p>
                    <p className="mt-0.5 text-lg font-bold text-white">
                      {operatingCount}/{machines.length}
                    </p>
                    <p className="text-[10px] text-rose-400 font-medium">{faultCount} fault flagged</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                    <p className="text-[11px] font-medium text-slate-400">Productivity</p>
                    <p className="mt-0.5 text-lg font-bold text-white">
                      {Math.round(metrics.productivityPct)}%
                    </p>
                    <p className="text-[10px] text-teal-400 font-medium">vs shift target</p>
                  </div>
                  <div className="rounded-xl border border-teal-500/30 bg-teal-500/10 p-3">
                    <p className="text-[11px] font-medium text-teal-300">1-Yr Forecast</p>
                    <p className="mt-0.5 text-lg font-bold text-white">
                      {formatINR(metrics.annualProjectedProfitBase, { compact: true })}
                    </p>
                    <p className="text-[10px] text-teal-300 font-medium">Base scenario</p>
                  </div>
                </div>

                {/* Preview Production Chart + Machine Chips */}
                <div className="mt-3 grid gap-3 sm:grid-cols-12">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 sm:col-span-7">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-200">
                        Hourly Output vs Target
                      </span>
                      <span className="text-[11px] text-slate-400">Units / hr</span>
                    </div>
                    <div className="h-32 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={hourlySeries.slice(-6)} barGap={3}>
                          <XAxis
                            dataKey="hour"
                            tick={{ fontSize: 10, fill: '#94a3b8' }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              fontSize: '11px',
                              borderRadius: '8px',
                              backgroundColor: '#0f172a',
                              border: '1px solid #1e293b',
                              color: '#f1f5f9',
                            }}
                          />
                          <Bar dataKey="target" name="Target" fill="#334155" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="actual" name="Actual" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 sm:col-span-5 flex flex-col justify-between">
                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-200">Machine Grid</span>
                        <BarChart3 className="h-3.5 w-3.5 text-teal-400" />
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {machines.slice(0, 9).map((m) => (
                          <div
                            key={m.id}
                            className={`rounded-lg px-2 py-1.5 text-center text-[10px] font-semibold border ${
                              m.status === 'operating'
                                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                                : m.status === 'idle'
                                ? 'border-amber-500/30 bg-amber-500/15 text-amber-300'
                                : 'border-rose-500/30 bg-rose-500/15 text-rose-300'
                            }`}
                          >
                            {m.code}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-2 text-[11px] text-rose-300">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                      <span className="truncate font-medium">
                        M-07 fault costing {formatINR(metrics.monthlyDowntimeLoss, { compact: true })}/mo
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Feature Cards */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="teal">Core Platform Capabilities</Badge>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Every floor signal connected to business outcomes
          </h2>
          <p className="mt-3 text-sm text-slate-400 sm:text-base">
            Six integrated modules powered by one shared real-time operational store—so shifts,
            sensors, safety, and rupee forecasts stay perfectly in sync.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon
            return (
              <Card
                key={f.title}
                className="group transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-500/40"
              >
                <CardContent className="p-6">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400 ring-1 ring-teal-500/25 transition-colors group-hover:bg-teal-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-white">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.description}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      {/* How It Works Flow */}
      <section id="how-it-works" className="border-y border-slate-800/80 bg-slate-950/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="neutral">Closed-Loop Operations</Badge>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              How FactoryPulse works
            </h2>
            <p className="mt-3 text-sm text-slate-400 sm:text-base">
              A continuous six-stage operational loop from shift planning to financial impact.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {FLOW_STEPS.map((item, idx) => (
              <div key={item.name} className="relative flex flex-col">
                <div className="flex-1 rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-teal-400">{item.step}</span>
                    {idx < FLOW_STEPS.length - 1 && (
                      <ArrowRight className="hidden h-4 w-4 text-slate-600 lg:block" />
                    )}
                  </div>
                  <h3 className="mt-3 text-base font-bold text-white">{item.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section id="comparison" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="teal">Why Switch</Badge>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            FactoryPulse vs existing systems
          </h2>
          <p className="mt-3 text-sm text-slate-400 sm:text-base">
            Built for fast-moving plants that outgrew spreadsheets without wanting a year-long legacy ERP project.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90 shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/70">
                  <th className="px-6 py-4 font-semibold text-slate-300">Capability</th>
                  <th className="bg-teal-500/10 px-6 py-4 font-bold text-teal-300">
                    FactoryPulse
                  </th>
                  <th className="px-6 py-4 font-semibold text-slate-400">Excel / WhatsApp</th>
                  <th className="px-6 py-4 font-semibold text-slate-400">Legacy ERP / MES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.dimension} className="hover:bg-slate-800/30">
                    <td className="px-6 py-4 font-medium text-slate-100">{row.dimension}</td>
                    <td className="bg-teal-500/5 px-6 py-4 font-medium text-teal-300">
                      <span className="inline-flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                        {row.factoryPulse}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      <span className="inline-flex items-start gap-2">
                        <X className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                        {row.spreadsheets}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400">{row.legacyErp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-[#0a1426] to-teal-950/40 px-6 py-12 text-center text-white sm:px-12">
          <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
            See your live shop floor turn into a 1-year profit forecast
          </h3>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300">
            Trigger a simulated fault, pair idle workers by skill, and watch Financial Insights
            recalculate rupees in real time.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button size="lg" onClick={() => launchDemo('dashboard')}>
              Launch demo
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800/80 bg-[#060b14] py-8 text-center text-xs text-slate-500">
        FactoryPulse · Smart Industrial Workforce, Production, Safety & Financial Platform
      </footer>
    </div>
  )
}
