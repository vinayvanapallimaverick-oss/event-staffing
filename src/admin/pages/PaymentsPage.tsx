import { ResourcePage, type ColumnDef, type FieldDef } from '../components/ResourcePage'
import { StatusPill, formatCurrency, formatDate } from '../components/shared'
import { paymentsApi, type AdminPayment } from '../lib/adminApi'

const columns: ColumnDef<AdminPayment>[] = [
  {
    key: 'invoice',
    header: 'Invoice',
    render: (p) => (
      <div>
        <div style={{ fontWeight: 600 }}>{p.invoiceNumber}</div>
        <div style={{ fontSize: 12, color: 'var(--admin-ink-muted)' }}>{p.eventName || '—'}</div>
      </div>
    ),
  },
  { key: 'client', header: 'Client', render: (p) => p.clientName },
  { key: 'amount', header: 'Amount', render: (p) => formatCurrency(p.amount, true) },
  { key: 'tax', header: 'Tax', render: (p) => formatCurrency(p.taxAmount, true) },
  { key: 'method', header: 'Method', render: (p) => <StatusPill status={p.paymentMethod} /> },
  { key: 'due', header: 'Due', render: (p) => formatDate(p.dueAt) },
  { key: 'status', header: 'Status', render: (p) => <StatusPill status={p.status} /> },
]

const fields: FieldDef<AdminPayment>[] = [
  { key: 'invoiceNumber', label: 'Invoice number', rowHalf: true },
  { key: 'clientName', label: 'Client name', rowHalf: true },
  { key: 'eventName', label: 'Event' },
  { key: 'amount', label: 'Amount (₹)', type: 'number', rowHalf: true, defaultValue: 0 },
  { key: 'taxAmount', label: 'Tax (₹)', type: 'number', rowHalf: true, defaultValue: 0 },
  { key: 'paymentMethod', label: 'Method', type: 'select', options: ['razorpay', 'stripe', 'bank_transfer', 'upi', 'cash'], defaultValue: 'bank_transfer', rowHalf: true },
  { key: 'status', label: 'Status', type: 'select', options: ['paid', 'pending', 'overdue', 'partial'], defaultValue: 'pending', rowHalf: true },
  { key: 'issuedAt', label: 'Issued on', type: 'date', rowHalf: true },
  { key: 'dueAt', label: 'Due by', type: 'date', rowHalf: true },
  { key: 'notes', label: 'Notes', type: 'textarea' },
]

export function PaymentsPage() {
  return (
    <ResourcePage<AdminPayment>
      title="Payments"
      subtitle="Invoices, payment status and reconciliation across all clients."
      api={paymentsApi}
      columns={columns}
      fields={fields}
      searchKeys={['invoiceNumber', 'clientName', 'eventName']}
      statusKey="status"
      statusOptions={['paid', 'pending', 'overdue', 'partial']}
      noun="invoice"
    />
  )
}
