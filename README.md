# FactoryPulse

**Connect people. Machines. Production.**

FactoryPulse is a dark-mode smart industrial workforce, production, safety, predictive maintenance, and financial intelligence platform. It links live shop-floor operations—40 workers across 3 shifts and 15 connected machines—directly into deterministic ₹ unit economics, 12-month profit/loss forecasts, AI CFO commentary, and downloadable PDF reports.

---

## Screenshots

### Landing Page
![FactoryPulse Landing Page](docs/screenshots/01-landing.png)

### Unified Operations Dashboard
*Answers all six shop-floor questions on one screen with a live Factory Health Score, hourly production-vs-target curve, machine status grid, and alerts feed.*
![FactoryPulse Dashboard](docs/screenshots/02-dashboard.png)

### Workforce, Shifts & Skill-Based Pairing
*Plan 3 shifts, manage attendance, and match idle operators to available machines in one click using skill & efficiency scoring.*
![FactoryPulse Workforce and Shifts](docs/screenshots/03-workforce.png)

### Predictive Maintenance Risk Engine
*Transforms live usage hours, temperature, and vibration telemetry into a 0–100 failure risk score (`Machine Data → Telemetry Analysis → Risk Score → Preventive Maintenance`).*
![FactoryPulse Predictive Maintenance](docs/screenshots/04-maintenance.png)

### Financial Insights & 1-Year Profit/Loss Forecast
*Turns live plant productivity, downtime hours, idle labor, and safety incidents into daily/monthly ₹ P&L, break-even analysis, 3-scenario 12-month projections, and a cost breakdown donut.*
![FactoryPulse Financial Insights](docs/screenshots/05-financial-insights.png)

### What-If Scenario Simulator & AI Financial Analyst
*Stress-test productivity, downtime, headcount, wages, and pricing with instant chart updates, plain-English CFO recommendations (Claude API + automatic rule-based fallback), and PDF export.*
![FactoryPulse What-If and AI Analyst](docs/screenshots/06-financial-ai-whatif.png)

---

## Key Capabilities

- **Landing Page**: Hero with *"Connect people. Machines. Production."*, live preview widget backed by the shared store, 6 capability cards, *Plan → Assign → Produce → Monitor → Maintain → Improve* flow, *FactoryPulse vs Existing Systems* comparison table, and **Launch demo** CTA.
- **Unified Command Dashboard**: Answers who is working, which machines are running, what is being produced, how much has been produced, safety posture, and maintenance priorities—plus a composite **Factory Health Score** and top-bar **Simulate fault** trigger.
- **Workforce & Shifts**: 40 workers across 3 shifts, attendance tracking, worker registration, and 1-click **Recommend best pairing**.
- **Machines**: 15 connected machines (`operating` / `idle` / `fault`), live temperature/vibration/usage telemetry, fault reporting, and equipment registration.
- **Production**: Batch targets, actual-vs-target Recharts bar chart, defect rate, downtime minutes, and new batch creation.
- **Safety**: Hazard & incident reporting form, live safety alerts, status resolution, and worker safety scores.
- **Maintenance**: Telemetry-driven `0–100` predictive risk score per machine, work-order scheduling, and service history.
- **Alerts**: Unified feed across production delays, machine faults, workforce shortages, maintenance, and safety.
- **Financial Insights (Key Feature)**:
  - Editable unit-economic defaults (selling price, raw materials, hourly wage, overtime, machine running cost, maintenance, downtime cost/hr, fixed monthly overheads).
  - Deterministic engine projecting **Base**, **Optimistic** (+10% productivity, -20% downtime), and **Pessimistic** (-10% productivity, elevated faults) over 12 months with Indian Rupee (`₹`, Lakh / Crore) formatting.
  - **What-If Simulator** sliders updating all KPIs and charts instantaneously.
  - **AI Analyst** supporting the Anthropic Claude API (via optional key or `VITE_CLAUDE_API_KEY`) with seamless rule-based fallback.
  - **Download PDF Report** button powered by `jsPDF`.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8
- **Styling**: Tailwind CSS v4 (dark mode), Lucide React icons
- **State**: Zustand (shared reactive store + 3.5s live simulation loop)
- **Charts**: Recharts (`AreaChart`, `BarChart`, `LineChart`, `PieChart`)
- **PDF Export**: jsPDF

---

## Getting Started

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd hack_factoryplus

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev

# 4. Build for production
npm run build
```

### Optional: Enable Live Claude API in AI Financial Analyst

Create a `.env` file in the root directory (or paste your key directly into the AI Analyst key bar in the UI):

```env
VITE_CLAUDE_API_KEY=sk-ant-...
```

If no API key is configured or a network call fails, FactoryPulse automatically falls back to its deterministic rule-based financial analyst engine so the demo never breaks.

---

## Project Structure

```text
docs/
  screenshots/                # App screenshots embedded in README
src/
  components/
    layout/AppShell.tsx       # Dark-mode sidebar, topbar, Factory Setup & Simulate Fault
    ui/                       # Reusable Button, Card, Badge, Input, Modal, Slider, Tabs, Skeleton, EmptyState
  data/seed.ts                # 40 workers, 15 machines, 3 shifts, batches, safety, maintenance & alert seed data
  pages/
    LandingPage.tsx
    DashboardPage.tsx
    WorkforcePage.tsx
    MachinesPage.tsx
    ProductionPage.tsx
    SafetyPage.tsx
    MaintenancePage.tsx
    AlertsPage.tsx
    FinancialPage.tsx
  store/useFactoryStore.ts    # Shared Zustand store + live simulation loop + pairing recommender
  types/factory.ts            # TypeScript interfaces across all modules
  utils/
    aiAnalyst.ts              # Claude API integration + rule-based fallback
    financialEngine.ts        # Deterministic P&L, break-even & 12-month 3-scenario engine
    format.ts                 # Indian Rupee (₹ / Lakh / Crore) and relative time formatters
    maintenanceRisk.ts        # Predictive machine risk scoring
    pdfReport.ts              # Executive PDF report generator
```
