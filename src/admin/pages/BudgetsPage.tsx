import { useEffect, useMemo, useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { ChartCard, PageHeader, StatCard, StatusPill, formatCurrency, formatDate } from '../components/shared'
import { useAdminAuth } from '../lib/AdminAuthContext'
import { eventsApi, type AdminEvent } from '../lib/adminApi'
import { TrendingDown, TrendingUp, Wallet } from 'lucide-react'

const COLORS = ['#10B981', '#F59E0B', '#EF4444', '#2563EB', '#94A3B8']

export function BudgetsPage() {
  const { token } = useAdminAuth()
  const [events, setEvents] = useState<AdminEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    setLoading(true)
    eventsApi
      .list(token)
      .then((data) => {
        if (!cancelled) setEvents(data.items)
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load events')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [token])

  const totals = useMemo(() => {
    const total = events.reduce((s, e) => s + Number(e.budget ?? 0), 0)
    const active = events.filter((e) => ['planning', 'staffing', 'active'].includes(e.status)).reduce((s, e) => s + Number(e.budget ?? 0), 0)
    const completed = events.filter((e) => ['completed', 'closed'].includes(e.status)).reduce((s, e) => s + Number(e.budget ?? 0), 0)
    return { total, active, completed }
  }, [events])

  const byStatus = useMemo(() => {
    const map = new Map<string, number>()
    for (const e of events) {
      map.set(e.status, (map.get(e.status) ?? 0) + Number(e.budget ?? 0))
    }
    return Array.from(map.entries()).map(([status, value]) => ({ status, value }))
  }, [events])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader title="Budgets" subtitle="Event-level budgets and financial commitments across the pipeline." />

      {error ? <div className="admin-login-error">{error}</div> : null}

      <div className="admin-stat-grid">
        <StatCard label="Total Pipeline Budget" value={formatCurrency(totals.total, true)} icon={Wallet} tone="electric" trend="All events" />
        <StatCard label="Active Budgets" value={formatCurrency(totals.active, true)} icon={TrendingUp} tone="success" trend="Planning / staffing / live" trendDirection="up" />
        <StatCard label="Completed Budgets" value={formatCurrency(totals.completed, true)} icon={TrendingDown} tone="gold" trend="Closed events" />
      </div>

      <div className="admin-grid-2">
        <ChartCard title="Budget Allocation by Status" subtitle="Distribution of committed budget across stages">
          <div className="admin-chart-frame">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byStatus} dataKey="value" nameKey="status" innerRadius={55} outerRadius={95} paddingAngle={3}>
                  {byStatus.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(Number(v) || 0)} contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <div className="admin-card">
          <div className="admin-section-head">
            <div>
              <div className="admin-section-title">Event Budget Ledger</div>
              <div className="admin-section-subtitle">All events with allocated budgets</div>
            </div>
          </div>
          {loading ? (
            <div className="admin-skeleton" style={{ height: 200 }} />
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Start</th>
                    <th>Budget</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((e) => (
                    <tr key={e.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{e.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--admin-ink-muted)' }}>{e.clientName}</div>
                      </td>
                      <td>{formatDate(e.startDate)}</td>
                      <td>{formatCurrency(e.budget, true)}</td>
                      <td><StatusPill status={e.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
