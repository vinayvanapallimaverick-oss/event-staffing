// Admin portal typed API client. All admin endpoints require the bearer token.

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/$/, '')

export const ADMIN_TOKEN_STORAGE_KEY = 'elite-staffing-network-admin-token'

export type AdminUser = {
  email: string
  name: string
  role: string
}

export type AdminLoginResponse = {
  token: string
  user: AdminUser
}

export type OverviewStats = {
  activeEvents: number
  totalClients: number
  totalStaff: number
  vendorsActive: number
  pendingRequests: number
  pendingPayments: number
  monthlyRevenue: number
  payrollPending: number
}

export type RevenuePoint = { month: string; revenue: number }
export type EventStatusPoint = { status: string; count: number }
export type StaffUtilizationPoint = { status: string; count: number }

export type AdminEvent = {
  id: string
  createdAt: string
  name: string
  type: string
  venue: string
  city: string
  startDate: string
  endDate: string
  clientId?: string | null
  clientName: string
  staffRequired: number
  staffAssigned: number
  budget: number
  status: 'planning' | 'staffing' | 'active' | 'completed' | 'closed'
  notes?: string
}

export type AdminClient = {
  id: string
  createdAt: string
  companyName: string
  contactPerson: string
  email: string
  phone: string
  industry: string
  city: string
  status: 'active' | 'inactive' | 'prospect'
  notes?: string
  revenue?: number
  eventsCount?: number
}

export type AdminVendor = {
  id: string
  createdAt: string
  name: string
  category: string
  contactPerson: string
  email: string
  phone: string
  city: string
  rating: number
  status: 'active' | 'pending' | 'inactive'
  notes?: string
  activeEvents?: number
  pendingPayout?: number
}

export type AdminStaff = {
  id: string
  createdAt: string
  fullName: string
  email: string
  phone: string
  role: string
  skills: string[]
  city: string
  experienceYears: number
  hourlyRate: number
  rating: number
  status: 'available' | 'assigned' | 'busy' | 'inactive'
  idVerified: boolean
  notes?: string
  assignedEvents?: number
}

export type AdminPayment = {
  id: string
  createdAt: string
  invoiceNumber: string
  clientName: string
  eventName?: string
  amount: number
  taxAmount: number
  paymentMethod: 'razorpay' | 'stripe' | 'bank_transfer' | 'upi' | 'cash'
  status: 'paid' | 'pending' | 'overdue' | 'partial'
  issuedAt: string
  dueAt: string
  notes?: string
}

export type AdminPayroll = {
  id: string
  createdAt: string
  staffName: string
  staffRole: string
  eventName: string
  hoursWorked: number
  overtimeHours: number
  hourlyRate: number
  deductions: number
  grossPay: number
  netPay: number
  status: 'draft' | 'approved' | 'paid'
  periodStart: string
  periodEnd: string
}

export type AdminAttendance = {
  id: string
  createdAt: string
  staffName: string
  eventName: string
  checkIn: string
  checkOut: string | null
  method: 'qr' | 'gps' | 'manual'
  status: 'present' | 'late' | 'absent' | 'on_shift'
  notes?: string
}

export type AdminNotification = {
  id: string
  createdAt: string
  title: string
  message: string
  channel: 'email' | 'whatsapp' | 'sms' | 'push'
  audience: string
  read: boolean
}

export type AdminHireRequest = {
  id: string
  createdAt: string
  eventType: string
  staffCount: number
  location: string
  eventDate: string
  budget: string
  skills: string
  notes?: string
  company: string
  contactName: string
  email: string
  phone: string
  status?: 'new' | 'under_review' | 'approved' | 'staff_assigned' | 'event_active' | 'completed' | 'closed' | 'rejected'
  priority?: 'low' | 'medium' | 'high'
}

export type AdminCandidate = {
  id: string
  createdAt: string
  fullName: string
  email: string
  phone: string
  category: string
  location: string
  availability: string
  summary: string
  status?: 'new' | 'shortlisted' | 'interview' | 'rejected' | 'hired'
  resume: { originalName: string; storedName: string; size: number; url: string } | null
}

export type AdminContact = {
  id: string
  createdAt: string
  name: string
  company: string
  email: string
  phone: string
  requirement: string
}

export type ActivityLog = {
  id: string
  createdAt: string
  adminEmail: string
  action: string
  entity?: string | null
  entityId?: string | null
}

export type OverviewResponse = {
  generatedAt: string
  stats: OverviewStats
  revenueSeries: RevenuePoint[]
  eventStatusBreakdown: EventStatusPoint[]
  staffUtilization: StaffUtilizationPoint[]
  upcomingEvents: AdminEvent[]
  recentStaffingRequests: AdminHireRequest[]
  recentNotifications: AdminNotification[]
}

export type ReportsSummary = {
  totalRevenue: number
  totalPayroll: number
  profitMargin: number
  attendanceRate: number
  topClients: AdminClient[]
  eventsByCity: Array<{ city: string; count: number }>
}

type ListResponse<T> = { items: T[]; total: number }

function authHeaders(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` }
}

async function request<T>(path: string, init: RequestInit & { token?: string | null } = {}): Promise<T> {
  const { token, headers, body, ...rest } = init
  const isFormData = body instanceof FormData
  const finalHeaders: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? authHeaders(token) : {}),
    ...((headers as Record<string, string>) ?? {}),
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    body,
    headers: finalHeaders,
  })

  if (response.status === 204) return undefined as T

  const payload = await response.json().catch(() => ({ message: 'Unexpected server response.' }))
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Your admin session has expired. Please sign in again.')
    }
    throw new Error(payload.message ?? 'Request failed.')
  }
  return payload as T
}

export function loginAdmin(email: string, password: string) {
  return request<AdminLoginResponse>('/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function fetchSession(token: string) {
  return request<{ user: AdminUser }>('/admin/session', { token })
}

export function fetchOverview(token: string) {
  return request<OverviewResponse>('/admin/overview', { token })
}

export function fetchReportsSummary(token: string) {
  return request<ReportsSummary>('/admin/reports/summary', { token })
}

function buildCollection<T extends { id: string }>(resource: string) {
  return {
    list: (token: string) => request<ListResponse<T>>(`/admin/${resource}`, { token }),
    create: (token: string, body: Partial<T>) =>
      request<{ item: T }>(`/admin/${resource}`, { method: 'POST', token, body: JSON.stringify(body) }),
    update: (token: string, id: string, body: Partial<T>) =>
      request<{ item: T }>(`/admin/${resource}/${id}`, { method: 'PATCH', token, body: JSON.stringify(body) }),
    remove: (token: string, id: string) =>
      request<void>(`/admin/${resource}/${id}`, { method: 'DELETE', token }),
  }
}

export const eventsApi = buildCollection<AdminEvent>('events')
export const clientsApi = buildCollection<AdminClient>('clients')
export const vendorsApi = buildCollection<AdminVendor>('vendors')
export const staffApi = buildCollection<AdminStaff>('staff')
export const paymentsApi = buildCollection<AdminPayment>('payments')
export const payrollApi = buildCollection<AdminPayroll>('payroll')
export const attendanceApi = buildCollection<AdminAttendance>('attendance')
export const notificationsApi = buildCollection<AdminNotification>('notifications')

export const hireRequestsApi = {
  list: (token: string) => request<ListResponse<AdminHireRequest>>('/admin/hire-requests', { token }),
  update: (token: string, id: string, body: Partial<AdminHireRequest>) =>
    request<{ item: AdminHireRequest }>(`/admin/hire-requests/${id}`, { method: 'PATCH', token, body: JSON.stringify(body) }),
}

export const candidatesApi = {
  list: (token: string) => request<ListResponse<AdminCandidate>>('/admin/candidates', { token }),
  update: (token: string, id: string, body: Partial<AdminCandidate>) =>
    request<{ item: AdminCandidate }>(`/admin/candidates/${id}`, { method: 'PATCH', token, body: JSON.stringify(body) }),
}

export const contactRequestsApi = {
  list: (token: string) => request<ListResponse<AdminContact>>('/admin/contact-requests', { token }),
}

export const activityLogsApi = {
  list: (token: string) => request<ListResponse<ActivityLog>>('/admin/activity-logs', { token }),
}

export const notificationsExtra = {
  markRead: (token: string, id: string) =>
    request<{ item: AdminNotification }>(`/admin/notifications/${id}/read`, { method: 'POST', token }),
}
