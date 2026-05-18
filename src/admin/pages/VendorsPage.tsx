import { ResourcePage, type ColumnDef, type FieldDef } from '../components/ResourcePage'
import { StatusPill, formatCurrency } from '../components/shared'
import { vendorsApi, type AdminVendor } from '../lib/adminApi'

const columns: ColumnDef<AdminVendor>[] = [
  {
    key: 'vendor',
    header: 'Vendor',
    render: (v) => (
      <div>
        <div style={{ fontWeight: 600 }}>{v.name}</div>
        <div style={{ fontSize: 12, color: 'var(--admin-ink-muted)' }}>{v.category} · {v.city}</div>
      </div>
    ),
  },
  {
    key: 'contact',
    header: 'Contact',
    render: (v) => (
      <div>
        <div>{v.contactPerson}</div>
        <div style={{ fontSize: 12, color: 'var(--admin-ink-muted)' }}>{v.email} · {v.phone}</div>
      </div>
    ),
  },
  { key: 'rating', header: 'Rating', render: (v) => `⭐ ${v.rating.toFixed(1)}` },
  { key: 'active', header: 'Active events', render: (v) => v.activeEvents ?? 0 },
  { key: 'payout', header: 'Pending payout', render: (v) => formatCurrency(v.pendingPayout ?? 0, true) },
  { key: 'status', header: 'Status', render: (v) => <StatusPill status={v.status} /> },
]

const fields: FieldDef<AdminVendor>[] = [
  { key: 'name', label: 'Vendor name', rowHalf: true },
  { key: 'category', label: 'Category', rowHalf: true },
  { key: 'contactPerson', label: 'Contact person', rowHalf: true },
  { key: 'city', label: 'City', rowHalf: true },
  { key: 'email', label: 'Email', type: 'email', rowHalf: true },
  { key: 'phone', label: 'Phone', rowHalf: true },
  { key: 'rating', label: 'Rating (0-5)', type: 'number', rowHalf: true, defaultValue: 4.5 },
  { key: 'status', label: 'Status', type: 'select', options: ['active', 'pending', 'inactive'], defaultValue: 'active', rowHalf: true },
  { key: 'notes', label: 'Notes', type: 'textarea' },
]

export function VendorsPage() {
  return (
    <ResourcePage<AdminVendor>
      title="Vendors"
      subtitle="Catering, AV, security, decor and logistics partners across cities."
      api={vendorsApi}
      columns={columns}
      fields={fields}
      searchKeys={['name', 'category', 'contactPerson', 'city']}
      statusKey="status"
      statusOptions={['active', 'pending', 'inactive']}
      noun="vendor"
    />
  )
}
