import { ResourcePage, type ColumnDef, type FieldDef } from '../components/ResourcePage'
import { StatusPill, formatDateTime } from '../components/shared'
import { attendanceApi, type AdminAttendance } from '../lib/adminApi'

const columns: ColumnDef<AdminAttendance>[] = [
  {
    key: 'staff',
    header: 'Staff',
    render: (a) => (
      <div>
        <div style={{ fontWeight: 600 }}>{a.staffName}</div>
        <div style={{ fontSize: 12, color: 'var(--admin-ink-muted)' }}>{a.eventName}</div>
      </div>
    ),
  },
  { key: 'in', header: 'Check-in', render: (a) => formatDateTime(a.checkIn) },
  { key: 'out', header: 'Check-out', render: (a) => formatDateTime(a.checkOut) },
  { key: 'method', header: 'Method', render: (a) => <StatusPill status={a.method} /> },
  { key: 'status', header: 'Status', render: (a) => <StatusPill status={a.status} /> },
]

const fields: FieldDef<AdminAttendance>[] = [
  { key: 'staffName', label: 'Staff name', rowHalf: true },
  { key: 'eventName', label: 'Event', rowHalf: true },
  { key: 'checkIn', label: 'Check-in (ISO)', rowHalf: true },
  { key: 'checkOut', label: 'Check-out (ISO)', rowHalf: true },
  { key: 'method', label: 'Method', type: 'select', options: ['qr', 'gps', 'manual'], defaultValue: 'qr', rowHalf: true },
  { key: 'status', label: 'Status', type: 'select', options: ['present', 'late', 'absent', 'on_shift'], defaultValue: 'present', rowHalf: true },
  { key: 'notes', label: 'Notes', type: 'textarea' },
]

export function AttendancePage() {
  return (
    <ResourcePage<AdminAttendance>
      title="Attendance"
      subtitle="Live check-ins and check-outs across active events."
      api={attendanceApi}
      columns={columns}
      fields={fields}
      searchKeys={['staffName', 'eventName']}
      statusKey="status"
      statusOptions={['present', 'late', 'absent', 'on_shift']}
      noun="attendance"
    />
  )
}
