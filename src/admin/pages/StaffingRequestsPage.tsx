import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { PageHeader, StatusPill, formatCurrency, formatDate } from '../components/shared'
import { useAdminAuth } from '../lib/AdminAuthContext'
import { hireRequestsApi, type AdminHireRequest } from '../lib/adminApi'

const STATUS_OPTIONS: AdminHireRequest['status'][] = ['new', 'under_review', 'approved', 'staff_assigned', 'event_active', 'completed', 'closed', 'rejected']
const PRIORITY_OPTIONS: AdminHireRequest['priority'][] = ['low', 'medium', 'high']

export function StaffingRequestsPage() {
  const { token } = useAdminAuth()
  const [items, setItems] = useState<AdminHireRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  async function refresh() {
    if (!token) return
    setLoading(true)
    try {
      const data = await hireRequestsApi.list(token)
      setItems(data.items)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load requests')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return items.filter((item) => {
      if (statusFilter !== 'all' && (item.status ?? 'new') !== statusFilter) return false
      if (!term) return true
      return [item.company, item.contactName, item.eventType, item.location, item.email].some((v) => v?.toLowerCase().includes(term))
    })
  }, [items, search, statusFilter])

  async function updateRequest(id: string, body: Partial<AdminHireRequest>) {
    if (!token) return
    try {
      await hireRequestsApi.update(token, id, body)
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Staffing Requests"
        subtitle="Review inbound hire requests from clients and assign workflows."
      />

      <div className="admin-table-wrap">
        <div className="admin-table-toolbar">
          <div className="admin-search">
            <Search size={15} color="var(--admin-ink-muted)" />
            <input placeholder="Search by company, contact, event…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="admin-filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>{opt!.replace(/_/g, ' ')}</option>
            ))}
          </select>
        </div>

        {error ? <div className="admin-table-empty" style={{ color: 'var(--admin-error)' }}>{error}</div> : null}

        {loading ? (
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="admin-skeleton" style={{ height: 60 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="admin-table-empty">No staffing requests match your filters.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Event</th>
                  <th>Staff</th>
                  <th>Location</th>
                  <th>Event date</th>
                  <th>Budget</th>
                  <th>Priority</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((req) => (
                  <tr key={req.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{req.company}</div>
                      <div style={{ fontSize: 12, color: 'var(--admin-ink-muted)' }}>{req.contactName} · {req.email}</div>
                    </td>
                    <td>
                      <div>{req.eventType}</div>
                      <div style={{ fontSize: 12, color: 'var(--admin-ink-muted)' }}>{req.skills.slice(0, 70)}{req.skills.length > 70 ? '…' : ''}</div>
                    </td>
                    <td>{req.staffCount}</td>
                    <td>{req.location}</td>
                    <td>{formatDate(req.eventDate)}</td>
                    <td>{formatCurrency(Number(req.budget) || 0, true) || req.budget}</td>
                    <td>
                      <select
                        className="admin-filter-select"
                        value={req.priority ?? 'medium'}
                        onChange={(e) => updateRequest(req.id, { priority: e.target.value as AdminHireRequest['priority'] })}
                      >
                        {PRIORITY_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <StatusPill status={req.status ?? 'new'} />
                        <select
                          className="admin-filter-select"
                          value={req.status ?? 'new'}
                          onChange={(e) => updateRequest(req.id, { status: e.target.value as AdminHireRequest['status'] })}
                          style={{ padding: '4px 8px', fontSize: 11 }}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>{opt!.replace(/_/g, ' ')}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
