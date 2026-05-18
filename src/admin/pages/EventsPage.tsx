import { ResourcePage, type ColumnDef, type FieldDef } from '../components/ResourcePage'
import { StatusPill, formatCurrency, formatDate } from '../components/shared'
import { eventsApi, type AdminEvent } from '../lib/adminApi'

const columns: ColumnDef<AdminEvent>[] = [
  {
    key: 'event',
    header: 'Event',
    render: (e) => (
      <div>
        <div style={{ fontWeight: 600 }}>{e.name}</div>
        <div style={{ fontSize: 12, color: 'var(--admin-ink-muted)' }}>{e.type} · {e.venue}, {e.city}</div>
      </div>
    ),
  },
  { key: 'client', header: 'Client', render: (e) => e.clientName },
  { key: 'dates', header: 'Schedule', render: (e) => `${formatDate(e.startDate)} → ${formatDate(e.endDate)}` },
  { key: 'staff', header: 'Staffing', render: (e) => `${e.staffAssigned}/${e.staffRequired}` },
  { key: 'budget', header: 'Budget', render: (e) => formatCurrency(e.budget, true) },
  { key: 'status', header: 'Status', render: (e) => <StatusPill status={e.status} /> },
]

const fields: FieldDef<AdminEvent>[] = [
  { key: 'name', label: 'Event name', rowHalf: true },
  { key: 'type', label: 'Event type', rowHalf: true },
  { key: 'venue', label: 'Venue', rowHalf: true },
  { key: 'city', label: 'City', rowHalf: true },
  { key: 'clientName', label: 'Client name', rowHalf: true },
  { key: 'status', label: 'Status', type: 'select', options: ['planning', 'staffing', 'active', 'completed', 'closed'], defaultValue: 'planning', rowHalf: true },
  { key: 'startDate', label: 'Start date', type: 'date', rowHalf: true },
  { key: 'endDate', label: 'End date', type: 'date', rowHalf: true },
  { key: 'staffRequired', label: 'Staff required', type: 'number', rowHalf: true, defaultValue: 0 },
  { key: 'staffAssigned', label: 'Staff assigned', type: 'number', rowHalf: true, defaultValue: 0 },
  { key: 'budget', label: 'Budget (₹)', type: 'number', defaultValue: 0 },
  { key: 'notes', label: 'Notes', type: 'textarea' },
]

export function EventsPage() {
  return (
    <ResourcePage<AdminEvent>
      title="Events"
      subtitle="Manage current, upcoming and historical events across the network."
      api={eventsApi}
      columns={columns}
      fields={fields}
      searchKeys={['name', 'type', 'venue', 'city', 'clientName']}
      statusKey="status"
      statusOptions={['planning', 'staffing', 'active', 'completed', 'closed']}
      noun="event"
    />
  )
}
