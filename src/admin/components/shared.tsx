import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type Tone = 'electric' | 'gold' | 'success' | 'navy' | 'danger'

export type StatCardProps = {
  label: string
  value: string | number
  icon: LucideIcon
  trend?: string
  trendDirection?: 'up' | 'down' | 'flat'
  tone?: Tone
}

export function StatCard({ label, value, icon: Icon, trend, trendDirection, tone = 'electric' }: StatCardProps) {
  return (
    <div className="admin-stat-card">
      <div className="admin-stat-icon" data-tone={tone}>
        <Icon size={20} />
      </div>
      <div>
        <div className="admin-stat-label">{label}</div>
        <div className="admin-stat-value">{value}</div>
      </div>
      {trend ? (
        <div className="admin-stat-trend">
          <span className={trendDirection === 'up' ? 'admin-trend-positive' : trendDirection === 'down' ? 'admin-trend-negative' : ''}>
            {trend}
          </span>
        </div>
      ) : null}
    </div>
  )
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string
  subtitle?: string
  actions?: ReactNode
}) {
  return (
    <header className="admin-page-header">
      <div>
        <h1 className="admin-page-title">{title}</h1>
        {subtitle ? <div className="admin-page-subtitle">{subtitle}</div> : null}
      </div>
      {actions ? <div className="admin-page-actions">{actions}</div> : null}
    </header>
  )
}

type PillTone = 'success' | 'warning' | 'info' | 'danger' | 'neutral'

const STATUS_TONE_MAP: Record<string, PillTone> = {
  active: 'success',
  available: 'success',
  paid: 'success',
  completed: 'success',
  approved: 'success',
  present: 'success',
  hired: 'success',
  staffing: 'info',
  planning: 'info',
  under_review: 'info',
  staff_assigned: 'info',
  shortlisted: 'info',
  interview: 'info',
  on_shift: 'info',
  draft: 'neutral',
  prospect: 'neutral',
  inactive: 'neutral',
  closed: 'neutral',
  new: 'warning',
  pending: 'warning',
  partial: 'warning',
  late: 'warning',
  event_active: 'success',
  busy: 'warning',
  assigned: 'info',
  overdue: 'danger',
  rejected: 'danger',
  absent: 'danger',
}

export function StatusPill({ status }: { status: string | undefined }) {
  if (!status) return <span className="admin-pill" data-tone="neutral">Unset</span>
  const tone = STATUS_TONE_MAP[status] ?? 'neutral'
  const display = status.replace(/_/g, ' ')
  return (
    <span className="admin-pill" data-tone={tone}>
      {display}
    </span>
  )
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="admin-empty">
      <div style={{ fontWeight: 600, color: 'var(--admin-ink)', fontSize: 14, marginBottom: 4 }}>{title}</div>
      {description ? <div>{description}</div> : null}
    </div>
  )
}

export function ChartCard({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string
  subtitle?: string
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="admin-card">
      <div className="admin-section-head">
        <div>
          <div className="admin-section-title">{title}</div>
          {subtitle ? <div className="admin-section-subtitle">{subtitle}</div> : null}
        </div>
        {actions}
      </div>
      {children}
    </div>
  )
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
}) {
  if (!open) return null
  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <div>
          <div className="admin-modal-title">{title}</div>
          {subtitle ? <div className="admin-modal-subtitle">{subtitle}</div> : null}
        </div>
        {children}
        {footer ? <div className="admin-modal-footer">{footer}</div> : null}
      </div>
    </div>
  )
}

export function formatCurrency(value: number, compact = false) {
  if (!Number.isFinite(value)) return '₹0'
  if (compact && value >= 100000) {
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)} Cr`
    return `₹${(value / 100000).toFixed(1)} L`
  }
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)
}

export function formatDate(value: string | null | undefined) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('')
}
