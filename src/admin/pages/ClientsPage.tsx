import { ResourcePage, type ColumnDef, type FieldDef } from '../components/ResourcePage'
import { StatusPill, formatCurrency } from '../components/shared'
import { clientsApi, type AdminClient } from '../lib/adminApi'

const columns: ColumnDef<AdminClient>[] = [
  {
    key: 'company',
    header: 'Client',
    render: (c) => (
      <div>
        <div style={{ fontWeight: 600 }}>{c.companyName}</div>
        <div style={{ fontSize: 12, color: 'var(--admin-ink-muted)' }}>{c.industry} · {c.city}</div>
      </div>
    ),
  },
  {
    key: 'contact',
    header: 'Contact',
    render: (c) => (
      <div>
        <div>{c.contactPerson}</div>
        <div style={{ fontSize: 12, color: 'var(--admin-ink-muted)' }}>{c.email} · {c.phone}</div>
      </div>
    ),
  },
  { key: 'events', header: 'Events', render: (c) => c.eventsCount ?? 0 },
  { key: 'revenue', header: 'Revenue', render: (c) => formatCurrency(c.revenue ?? 0, true) },
  { key: 'status', header: 'Status', render: (c) => <StatusPill status={c.status} /> },
]

const fields: FieldDef<AdminClient>[] = [
  { key: 'companyName', label: 'Company name', rowHalf: true },
  { key: 'industry', label: 'Industry', rowHalf: true },
  { key: 'contactPerson', label: 'Contact person', rowHalf: true },
  { key: 'city', label: 'City', rowHalf: true },
  { key: 'email', label: 'Email', type: 'email', rowHalf: true },
  { key: 'phone', label: 'Phone', rowHalf: true },
  { key: 'status', label: 'Status', type: 'select', options: ['active', 'inactive', 'prospect'], defaultValue: 'active' },
  { key: 'notes', label: 'Notes', type: 'textarea' },
]

export function ClientsPage() {
  return (
    <ResourcePage<AdminClient>
      title="Clients"
      subtitle="Corporate, hospitality and event-management clients in your network."
      api={clientsApi}
      columns={columns}
      fields={fields}
      searchKeys={['companyName', 'contactPerson', 'email', 'industry', 'city']}
      statusKey="status"
      statusOptions={['active', 'inactive', 'prospect']}
      noun="client"
    />
  )
}
