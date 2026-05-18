import { ResourcePage, type ColumnDef, type FieldDef } from '../components/ResourcePage'
import { StatusPill, formatCurrency, formatDate } from '../components/shared'
import { payrollApi, type AdminPayroll } from '../lib/adminApi'

const columns: ColumnDef<AdminPayroll>[] = [
  {
    key: 'staff',
    header: 'Staff',
    render: (p) => (
      <div>
        <div style={{ fontWeight: 600 }}>{p.staffName}</div>
        <div style={{ fontSize: 12, color: 'var(--admin-ink-muted)' }}>{p.staffRole} · {p.eventName}</div>
      </div>
    ),
  },
  { key: 'period', header: 'Period', render: (p) => `${formatDate(p.periodStart)} → ${formatDate(p.periodEnd)}` },
  { key: 'hours', header: 'Hours', render: (p) => `${p.hoursWorked} + ${p.overtimeHours} OT` },
  { key: 'rate', header: 'Rate', render: (p) => `${formatCurrency(p.hourlyRate)}/hr` },
  { key: 'gross', header: 'Gross', render: (p) => formatCurrency(p.grossPay, true) },
  { key: 'net', header: 'Net', render: (p) => formatCurrency(p.netPay, true) },
  { key: 'status', header: 'Status', render: (p) => <StatusPill status={p.status} /> },
]

const fields: FieldDef<AdminPayroll>[] = [
  { key: 'staffName', label: 'Staff name', rowHalf: true },
  { key: 'staffRole', label: 'Role', rowHalf: true },
  { key: 'eventName', label: 'Event' },
  { key: 'periodStart', label: 'Period start', type: 'date', rowHalf: true },
  { key: 'periodEnd', label: 'Period end', type: 'date', rowHalf: true },
  { key: 'hoursWorked', label: 'Hours worked', type: 'number', rowHalf: true, defaultValue: 0 },
  { key: 'overtimeHours', label: 'Overtime hours', type: 'number', rowHalf: true, defaultValue: 0 },
  { key: 'hourlyRate', label: 'Hourly rate (₹)', type: 'number', rowHalf: true, defaultValue: 0 },
  { key: 'deductions', label: 'Deductions (₹)', type: 'number', rowHalf: true, defaultValue: 0 },
  { key: 'status', label: 'Status', type: 'select', options: ['draft', 'approved', 'paid'], defaultValue: 'draft' },
]

export function PayrollPage() {
  return (
    <ResourcePage<AdminPayroll>
      title="Payroll"
      subtitle="Staff payroll batches with auto-computed gross and net pay."
      api={payrollApi}
      columns={columns}
      fields={fields}
      searchKeys={['staffName', 'staffRole', 'eventName']}
      statusKey="status"
      statusOptions={['draft', 'approved', 'paid']}
      noun="payroll"
    />
  )
}
