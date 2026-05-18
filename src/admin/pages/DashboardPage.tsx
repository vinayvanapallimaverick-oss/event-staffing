import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Banknote,
  BellRing,
  Building2,
  CalendarRange,
  CreditCard,
  Inbox,
  TrendingUp,
  Truck,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react'
import { useAdminAuth } from '../lib/AdminAuthContext'
import { fetchOverview, type OverviewResponse } from '../lib/adminApi'
import { ChartCard, PageHeader, StatCard, StatusPill, formatCurrency, formatDate } from '../components/shared'

const STATUS_COLORS = ['#2563EB', '#0EA5E9', '#10B981', '#94A3B8', '#1F2937']
const UTIL_COLORS = ['#10B981', '#2563EB', '#F59E0B', '#94A3B8']

export function DashboardPage() {
  const { token } = useAdminAuth()
  const [data, setData] = useState<OverviewResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    setLoading(true)
    fetchOverview(token)
      .then((res) => {
        if (!cancelled) setData(res)
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load overview')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [token])

  const stats = data?.stats
  const revenueSeries = data?.revenueSeries ?? []
  const eventStatus = data?.eventStatusBreakdown ?? []
  const staffUtil = data?.staffUtilization ?? []
  const upcoming = data?.upcomingEvents ?? []
  const recentRequests = data?.recentStaffingRequests ?? []
  const recentNotifs = data?.recentNotifications ?? []

  const cards = useMemo(
    () => [
      { label: 'Active Events', value: stats?.activeEvents ?? 0, icon: CalendarRange, tone: 'electric' as const, trend: 'Live operations', trendDirection: 'up' as const },
      { label: 'Total Clients', value: stats?.totalClients ?? 0, icon: Building2, tone: 'navy' as const, trend: 'Across all segments' },
      { label: 'Total Staff', value: stats?.totalStaff ?? 0, icon: Users, tone: 'success' as const, trend: 'Verified network' },
      { label: 'Active Vendors', value: stats?.vendorsActive ?? 0, icon: Truck, tone: 'gold' as const, trend: 'Partner ecosystem' },
      { label: 'Pending Requests', value: stats?.pendingRequests ?? 0, icon: Inbox, tone: 'electric' as const, trend: 'Awaiting review' },
      { label: 'Pending Payments', value: formatCurrency(stats?.pendingPayments ?? 0, true), icon: CreditCard, tone: 'danger' as const, trend: 'Outstanding invoices' },
      { label: 'Monthly Revenue', value: formatCurrency(stats?.monthlyRevenue ?? 0, true), icon: Wallet, tone: 'success' as const, trend: 'Paid this month', trendDirection: 'up' as const },
      { label: 'Payroll Pending', value: formatCurrency(stats?.payrollPending ?? 0, true), icon: Banknote, tone: 'gold' as const, trend: 'Awaiting payout' },
    ],
    [stats],
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader
        title="Operations Dashboard"
        subtitle="A unified view of revenue, staffing, events and operations performance."
        actions={
          <>
            <Link to="/admin/staffing-requests" className="admin-btn admin-btn-secondary">
              <Inbox size={16} /> View requests
            </Link>
            <Link to="/admin/events" className="admin-btn admin-btn-primary">
              <CalendarRange size={16} /> Manage events
            </Link>
          </>
        }
      />

      {error ? <div className="admin-login-error">{error}</div> : null}

      {loading ? (
        <div className="admin-stat-grid">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="admin-stat-card">
              <div className="admin-skeleton" style={{ width: 42, height: 42, borderRadius: 12 }} />
              <div className="admin-skeleton" style={{ height: 14, width: '60%' }} />
              <div className="admin-skeleton" style={{ height: 22, width: '40%' }} />
            </div>
          ))}
        </div>
      ) : (
        <div className="admin-stat-grid">
          {cards.map((card) => (
            <StatCard key={card.label} {...card} />
          ))}
        </div>
      )}

      <div className="admin-grid-2">
        <ChartCard
          title="Revenue Analytics"
          subtitle="Paid revenue across the last 6 months"
          actions={<span className="admin-pill" data-tone="success"><TrendingUp size={12} style={{ marginRight: 4 }} /> Live</span>}
        >
          <div className="admin-chart-frame">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueSeries} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 6" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v: number) => `₹${(v / 100000).toFixed(0)}L`} />
                <Tooltip
                  cursor={{ stroke: '#2563EB', strokeOpacity: 0.15 }}
                  contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', boxShadow: '0 8px 20px rgba(15,23,42,0.08)' }}
                  formatter={(value) => formatCurrency(Number(value) || 0)}
                />
                <Area type="monotone" dataKey="revenue" stroke="#2563EB" strokeWidth={2.5} fill="url(#revFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Staff Utilization" subtitle="Workforce status breakdown">
          <div className="admin-chart-frame">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={staffUtil}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {staffUtil.map((_, idx) => (
                    <Cell key={idx} fill={UTIL_COLORS[idx % UTIL_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0' }} />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  formatter={(value) => <span style={{ fontSize: 12, color: '#475569', textTransform: 'capitalize' }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      <div className="admin-grid-2">
        <ChartCard title="Event Performance" subtitle="Active and historical event statuses">
          <div className="admin-chart-frame">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eventStatus} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 6" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="status" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v: string) => v.replace(/_/g, ' ')} />
                <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0' }} />
                <Bar dataKey="count" radius={[10, 10, 0, 0]}>
                  {eventStatus.map((_, idx) => (
                    <Cell key={idx} fill={STATUS_COLORS[idx % STATUS_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <div className="admin-card">
          <div className="admin-section-head">
            <div>
              <div className="admin-section-title">Quick Actions</div>
              <div className="admin-section-subtitle">Common operations at your fingertips</div>
            </div>
          </div>
          <div className="admin-quick-grid">
            <Link to="/admin/staff" className="admin-quick-btn"><UserPlus /> Onboard staff</Link>
            <Link to="/admin/events" className="admin-quick-btn"><CalendarRange /> Create event</Link>
            <Link to="/admin/payments" className="admin-quick-btn"><CreditCard /> Record invoice</Link>
            <Link to="/admin/payroll" className="admin-quick-btn"><Banknote /> Run payroll</Link>
            <Link to="/admin/vendors" className="admin-quick-btn"><Truck /> Add vendor</Link>
            <Link to="/admin/notifications" className="admin-quick-btn"><BellRing /> Broadcast alert</Link>
          </div>
        </div>
      </div>

      <div className="admin-grid-2">
        <div className="admin-card">
          <div className="admin-section-head">
            <div>
              <div className="admin-section-title">Upcoming Events</div>
              <div className="admin-section-subtitle">Next 5 events on the calendar</div>
            </div>
            <Link to="/admin/events" className="admin-btn admin-btn-ghost">View all</Link>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Client</th>
                  <th>Start</th>
                  <th>Staffing</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {upcoming.length === 0 ? (
                  <tr><td colSpan={5} className="admin-table-empty">No upcoming events scheduled.</td></tr>
                ) : (
                  upcoming.map((event) => (
                    <tr key={event.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{event.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--admin-ink-muted)' }}>{event.venue}, {event.city}</div>
                      </td>
                      <td>{event.clientName}</td>
                      <td>{formatDate(event.startDate)}</td>
                      <td>{event.staffAssigned}/{event.staffRequired}</td>
                      <td><StatusPill status={event.status} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="admin-card">
          <div className="admin-section-head">
            <div>
              <div className="admin-section-title">Notifications</div>
              <div className="admin-section-subtitle">Latest operations alerts</div>
            </div>
            <Link to="/admin/notifications" className="admin-btn admin-btn-ghost">View all</Link>
          </div>
          <div className="admin-activity">
            {recentNotifs.length === 0 ? (
              <div className="admin-empty">No notifications yet.</div>
            ) : (
              recentNotifs.map((n) => (
                <div key={n.id} className="admin-activity-item">
                  <div className="admin-activity-icon"><BellRing size={16} /></div>
                  <div style={{ flex: 1 }}>
                    <strong>{n.title}</strong>
                    <div style={{ fontSize: 12.5, color: 'var(--admin-ink-soft)', marginTop: 2 }}>{n.message}</div>
                    <div className="admin-activity-meta">{n.audience} · {n.channel} · {formatDate(n.createdAt)}</div>
                  </div>
                  {!n.read ? <span className="admin-pill" data-tone="info">New</span> : null}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-section-head">
          <div>
            <div className="admin-section-title">Recent Staffing Requests</div>
            <div className="admin-section-subtitle">Latest inbound hire requests from clients</div>
          </div>
          <Link to="/admin/staffing-requests" className="admin-btn admin-btn-ghost">View all</Link>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Event Type</th>
                <th>Staff</th>
                <th>Location</th>
                <th>Event Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentRequests.length === 0 ? (
                <tr><td colSpan={6} className="admin-table-empty">No staffing requests yet.</td></tr>
              ) : (
                recentRequests.map((req) => (
                  <tr key={req.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{req.company}</div>
                      <div style={{ fontSize: 12, color: 'var(--admin-ink-muted)' }}>{req.contactName}</div>
                    </td>
                    <td>{req.eventType}</td>
                    <td>{req.staffCount}</td>
                    <td>{req.location}</td>
                    <td>{formatDate(req.eventDate)}</td>
                    <td><StatusPill status={req.status ?? 'new'} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
