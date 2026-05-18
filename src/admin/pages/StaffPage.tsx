import { ResourcePage, type ColumnDef, type FieldDef } from '../components/ResourcePage'
import { StatusPill, formatCurrency } from '../components/shared'
import { staffApi, type AdminStaff } from '../lib/adminApi'

const columns: ColumnDef<AdminStaff>[] = [
  {
    key: 'staff',
    header: 'Staff member',
    render: (s) => (
      <div>
        <div style={{ fontWeight: 600 }}>{s.fullName}</div>
        <div style={{ fontSize: 12, color: 'var(--admin-ink-muted)' }}>{s.role} · {s.city}</div>
      </div>
    ),
  },
  {
    key: 'skills',
    header: 'Skills',
    render: (s) => (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
        {(s.skills ?? []).slice(0, 3).map((skill) => (
          <span key={skill} className="admin-pill" data-tone="neutral">{skill}</span>
        ))}
        {(s.skills?.length ?? 0) > 3 ? <span style={{ fontSize: 11, color: 'var(--admin-ink-muted)' }}>+{(s.skills?.length ?? 0) - 3}</span> : null}
      </div>
    ),
  },
  { key: 'exp', header: 'Experience', render: (s) => `${s.experienceYears} yrs` },
  { key: 'rate', header: 'Rate', render: (s) => `${formatCurrency(s.hourlyRate)}/hr` },
  { key: 'rating', header: 'Rating', render: (s) => `⭐ ${s.rating.toFixed(1)}` },
  { key: 'id', header: 'ID', render: (s) => <StatusPill status={s.idVerified ? 'success' : 'pending'} /> },
  { key: 'status', header: 'Status', render: (s) => <StatusPill status={s.status} /> },
]

const fields: FieldDef<AdminStaff>[] = [
  { key: 'fullName', label: 'Full name', rowHalf: true },
  { key: 'role', label: 'Role', rowHalf: true },
  { key: 'email', label: 'Email', type: 'email', rowHalf: true },
  { key: 'phone', label: 'Phone', rowHalf: true },
  { key: 'city', label: 'City', rowHalf: true },
  { key: 'experienceYears', label: 'Experience (years)', type: 'number', rowHalf: true, defaultValue: 0 },
  { key: 'hourlyRate', label: 'Hourly rate (₹)', type: 'number', rowHalf: true, defaultValue: 0 },
  { key: 'rating', label: 'Rating (0-5)', type: 'number', rowHalf: true, defaultValue: 4.5 },
  { key: 'skills', label: 'Skills (comma separated)', type: 'tags' },
  { key: 'status', label: 'Status', type: 'select', options: ['available', 'assigned', 'busy', 'inactive'], defaultValue: 'available', rowHalf: true },
  { key: 'idVerified', label: 'ID verified', type: 'checkbox', rowHalf: true },
  { key: 'notes', label: 'Notes', type: 'textarea' },
]

export function StaffPage() {
  return (
    <ResourcePage<AdminStaff>
      title="Staff"
      subtitle="Verified staffing network with skills, availability and ratings."
      api={staffApi}
      columns={columns}
      fields={fields}
      searchKeys={['fullName', 'role', 'email', 'city']}
      statusKey="status"
      statusOptions={['available', 'assigned', 'busy', 'inactive']}
      noun="staff"
    />
  )
}
