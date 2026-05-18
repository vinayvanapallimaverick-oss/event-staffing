import { ResourcePage, type ColumnDef, type FieldDef } from '../components/ResourcePage'
import { StatusPill, formatDate } from '../components/shared'
import { notificationsApi, type AdminNotification } from '../lib/adminApi'

const columns: ColumnDef<AdminNotification>[] = [
  {
    key: 'title',
    header: 'Notification',
    render: (n) => (
      <div>
        <div style={{ fontWeight: 600 }}>{n.title}</div>
        <div style={{ fontSize: 12, color: 'var(--admin-ink-muted)' }}>{n.message}</div>
      </div>
    ),
  },
  { key: 'channel', header: 'Channel', render: (n) => <StatusPill status={n.channel} /> },
  { key: 'audience', header: 'Audience', render: (n) => n.audience },
  { key: 'date', header: 'Sent', render: (n) => formatDate(n.createdAt) },
  { key: 'read', header: 'Read', render: (n) => <StatusPill status={n.read ? 'success' : 'new'} /> },
]

const fields: FieldDef<AdminNotification>[] = [
  { key: 'title', label: 'Title' },
  { key: 'message', label: 'Message', type: 'textarea' },
  { key: 'channel', label: 'Channel', type: 'select', options: ['email', 'whatsapp', 'sms', 'push'], defaultValue: 'push', rowHalf: true },
  { key: 'audience', label: 'Audience', rowHalf: true, defaultValue: 'Operations' },
]

export function NotificationsPage() {
  return (
    <ResourcePage<AdminNotification>
      title="Notifications"
      subtitle="Broadcasts and alerts across email, WhatsApp, SMS and push."
      api={notificationsApi}
      columns={columns}
      fields={fields}
      searchKeys={['title', 'message', 'audience']}
      statusKey="channel"
      statusOptions={['email', 'whatsapp', 'sms', 'push']}
      noun="notification"
    />
  )
}
