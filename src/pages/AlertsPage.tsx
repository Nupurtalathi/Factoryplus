import * as React from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Tabs } from '@/components/ui/tabs'
import { useFactoryStore } from '@/store/useFactoryStore'
import type { AlertCategory, AppPage } from '@/types/factory'
import { formatRelativeTime } from '@/utils/format'

const CATEGORY_TO_PAGE: Record<AlertCategory, AppPage> = {
  production: 'production',
  downtime: 'machines',
  workforce: 'workforce',
  maintenance: 'maintenance',
  safety: 'safety',
}

export function AlertsPage() {
  const alerts = useFactoryStore((s) => s.alerts)
  const acknowledgeAlert = useFactoryStore((s) => s.acknowledgeAlert)
  const acknowledgeAllAlerts = useFactoryStore((s) => s.acknowledgeAllAlerts)
  const setActivePage = useFactoryStore((s) => s.setActivePage)

  const [category, setCategory] = React.useState('all')

  const filtered = alerts.filter((a) => category === 'all' || a.category === category)
  const unreadCount = alerts.filter((a) => !a.acknowledged).length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Unified Operations Alerts</h2>
          <p className="text-xs text-slate-400">
            {unreadCount} unacknowledged · {alerts.length} total signals across production, downtime, workforce, maintenance & safety
          </p>
        </div>
        <Button
          variant="outline"
          disabled={unreadCount === 0}
          onClick={acknowledgeAllAlerts}
        >
          <CheckCheck className="h-4 w-4 text-teal-400" />
          Acknowledge all
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <Tabs
            value={category}
            onChange={setCategory}
            items={[
              { id: 'all', label: 'All', count: alerts.length },
              {
                id: 'production',
                label: 'Below Target',
                count: alerts.filter((a) => a.category === 'production').length,
              },
              {
                id: 'downtime',
                label: 'Downtime / Faults',
                count: alerts.filter((a) => a.category === 'downtime').length,
              },
              {
                id: 'workforce',
                label: 'Workforce',
                count: alerts.filter((a) => a.category === 'workforce').length,
              },
              {
                id: 'maintenance',
                label: 'Maintenance',
                count: alerts.filter((a) => a.category === 'maintenance').length,
              },
              {
                id: 'safety',
                label: 'Safety',
                count: alerts.filter((a) => a.category === 'safety').length,
              },
            ]}
          />
        </CardContent>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-5 w-5" />}
          title="No alerts in this category"
          description="Use Simulate fault in the top bar or run operations to test live alerting."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => (
            <Card
              key={a.id}
              className={a.acknowledged ? 'opacity-55' : 'border-slate-800'}
            >
              <CardContent className="p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        a.severity === 'critical'
                          ? 'fault'
                          : a.severity === 'warning'
                          ? 'idle'
                          : 'teal'
                      }
                      dot
                    >
                      {a.severity}
                    </Badge>
                    <Badge variant="neutral">{a.category}</Badge>
                    <span className="text-[11px] text-slate-500">
                      {formatRelativeTime(a.createdAt)}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-100">{a.title}</h3>
                  <p className="text-xs text-slate-400">{a.message}</p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setActivePage(CATEGORY_TO_PAGE[a.category])}
                  >
                    Open module
                  </Button>
                  {!a.acknowledged && (
                    <Button size="sm" onClick={() => acknowledgeAlert(a.id)}>
                      Acknowledge
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
