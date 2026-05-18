import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Activity, Banknote, TrendingUp, Wallet } from 'lucide-react'
import { useAdminAuth } from '../lib/AdminAuthContext'
import { fetchReportsSummary, type ReportsSummary } from '../lib/adminApi'
import { ChartCard, PageHeader, StatCard, formatCurrency } from '../components/shared'

const CITY_COLORS = ['#2563EB', '#0EA5E9', '#10B981', '#F59E0B', '#1F2937', '#94A3B8']

export function ReportsPage() {
  const { token } = useAdminAuth()
  const [data, setData] = useState<ReportsSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    setLoading(true)
    fetchReportsSummary(token)
      .then((res) => {
        if (!cancelled) setData(res)
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load reports')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [token])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader title="Reports & Analytics" subtitle="Financial, operational and workforce performance overview." />

      {error ? <div className="admin-login-error">{error}</div> : null}

      {loading || !data ? (
        <div className="admin-stat-grid">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="admin-stat-card">
              <div className="admin-skeleton" style={{ height: 80 }} />
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="admin-stat-grid">
            <StatCard label="Total Revenue" value={formatCurrency(data.totalRevenue, true)} icon={Wallet} tone="success" trend="All-time paid" />
            <StatCard label="Total Payroll" value={formatCurrency(data.totalPayroll, true)} icon={Banknote} tone="gold" trend="All payroll batches" />
            <StatCard label="Profit Margin" value={`${data.profitMargin}%`} icon={TrendingUp} tone="electric" trend={data.profitMargin >= 30 ? 'Healthy margin' : 'Watch margin'} trendDirection={data.profitMargin >= 30 ? 'up' : 'down'} />
            <StatCard label="Attendance Rate" value={`${data.attendanceRate}%`} icon={Activity} tone="navy" trend="On-event presence" />
          </div>

          <div className="admin-grid-2">
            <ChartCard title="Events by City" subtitle="Geographic distribution of operations">
              <div className="admin-chart-frame">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.eventsByCity}>
                    <CartesianGrid strokeDasharray="3 6" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="city" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0' }} />
                    <Bar dataKey="count" radius={[10, 10, 0, 0]}>
                      {data.eventsByCity.map((_, idx) => (
                        <Cell key={idx} fill={CITY_COLORS[idx % CITY_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <div className="admin-card">
              <div className="admin-section-head">
                <div>
                  <div className="admin-section-title">Top Clients by Revenue</div>
                  <div className="admin-section-subtitle">Highest contributing accounts</div>
                </div>
              </div>
              <div className="admin-activity">
                {data.topClients.map((client) => (
                  <div key={client.id} className="admin-activity-item">
                    <div className="admin-activity-icon">{client.companyName.charAt(0)}</div>
                    <div style={{ flex: 1 }}>
                      <strong>{client.companyName}</strong>
                      <div className="admin-activity-meta">{client.industry} · {client.city}</div>
                    </div>
                    <div style={{ fontWeight: 600, color: 'var(--admin-success)' }}>{formatCurrency(client.revenue ?? 0, true)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
