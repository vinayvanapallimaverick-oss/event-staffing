import { useEffect, useMemo, useState } from 'react'
import { Download, Search } from 'lucide-react'
import { PageHeader, StatusPill, formatDate } from '../components/shared'
import { useAdminAuth } from '../lib/AdminAuthContext'
import { candidatesApi, type AdminCandidate } from '../lib/adminApi'

const STATUS_OPTIONS: AdminCandidate['status'][] = ['new', 'shortlisted', 'interview', 'rejected', 'hired']

export function JobApplicationsPage() {
  const { token } = useAdminAuth()
  const [items, setItems] = useState<AdminCandidate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  async function refresh() {
    if (!token) return
    setLoading(true)
    try {
      const data = await candidatesApi.list(token)
      setItems(data.items)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load candidates')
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
      return [item.fullName, item.email, item.category, item.location].some((v) => v?.toLowerCase().includes(term))
    })
  }, [items, search, statusFilter])

  async function updateCandidate(id: string, status: AdminCandidate['status']) {
    if (!token) return
    try {
      await candidatesApi.update(token, id, { status })
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader title="Job Applications" subtitle="Candidate pipeline from career portal applications." />

      <div className="admin-table-wrap">
        <div className="admin-table-toolbar">
          <div className="admin-search">
            <Search size={15} color="var(--admin-ink-muted)" />
            <input placeholder="Search candidates…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="admin-filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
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
          <div className="admin-table-empty">No candidates match your filters.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Availability</th>
                  <th>Applied</th>
                  <th>Resume</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{c.fullName}</div>
                      <div style={{ fontSize: 12, color: 'var(--admin-ink-muted)' }}>{c.email} · {c.phone}</div>
                    </td>
                    <td>{c.category}</td>
                    <td>{c.location}</td>
                    <td>{c.availability}</td>
                    <td>{formatDate(c.createdAt)}</td>
                    <td>
                      {c.resume ? (
                        <a href={c.resume.url} target="_blank" rel="noreferrer" className="admin-btn admin-btn-ghost" style={{ padding: '4px 8px' }}>
                          <Download size={14} /> Resume
                        </a>
                      ) : (
                        <span style={{ color: 'var(--admin-ink-muted)', fontSize: 12 }}>—</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <StatusPill status={c.status ?? 'new'} />
                        <select
                          className="admin-filter-select"
                          value={c.status ?? 'new'}
                          onChange={(e) => updateCandidate(c.id, e.target.value as AdminCandidate['status'])}
                          style={{ padding: '4px 8px', fontSize: 11 }}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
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
