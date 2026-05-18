export const ADMIN_VIEWS = ['Operations', 'Recruitment', 'Finance'] as const

export type AdminView = (typeof ADMIN_VIEWS)[number]

export type AdminIconKey =
  | 'BadgeCheck'
  | 'BarChart3'
  | 'BellRing'
  | 'BriefcaseBusiness'
  | 'CalendarRange'
  | 'DollarSign'
  | 'MessageCircle'
  | 'MonitorCog'
  | 'ShieldCheck'
  | 'Truck'
  | 'Upload'
  | 'Users'

export type HireRequestPayload = {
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
}

export type CandidatePayload = {
  fullName: string
  email: string
  phone: string
  category: string
  location: string
  availability: string
  summary: string
}

export type ContactPayload = {
  name: string
  company: string
  email: string
  phone: string
  requirement: string
}

export type AdminMetric = {
  label: string
  value: string
  detail: string
  icon: AdminIconKey
}

export type AdminQueueItem = {
  title: string
  meta: string
  status: string
}

export type AdminAlert = {
  title: string
  note: string
  icon: AdminIconKey
}

export type AdminViewData = {
  intro: string
  metrics: AdminMetric[]
  queue: AdminQueueItem[]
  alerts: AdminAlert[]
  actions: string[]
}

export type AdminDashboardResponse = {
  user: {
    email: string
    name: string
    role: string
  }
  generatedAt: string
  totals: {
    hireRequests: number
    candidates: number
    contactRequests: number
  }
  views: Record<AdminView, AdminViewData>
}

export type AdminLoginResponse = {
  token: string
  user: {
    email: string
    name: string
    role: string
  }
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/$/, '')

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(init?.headers ?? {}),
    },
  })

  const payload = await response.json().catch(() => ({ message: 'Unexpected server response.' }))

  if (!response.ok) {
    throw new Error(payload.message ?? 'Request failed.')
  }

  return payload as T
}

export function submitHireRequest(payload: HireRequestPayload) {
  return request<{ message: string; request: { id: string; createdAt: string } }>('/hire-requests', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function submitCandidateApplication(payload: CandidatePayload, resume?: File | null) {
  const formData = new FormData()

  formData.set('fullName', payload.fullName)
  formData.set('email', payload.email)
  formData.set('phone', payload.phone)
  formData.set('category', payload.category)
  formData.set('location', payload.location)
  formData.set('availability', payload.availability)
  formData.set('summary', payload.summary)

  if (resume) {
    formData.set('resume', resume)
  }

  return request<{ message: string; candidate: { id: string; createdAt: string; resume: { originalName: string } | null } }>('/candidates', {
    method: 'POST',
    body: formData,
  })
}

export function submitContactRequest(payload: ContactPayload) {
  return request<{ message: string; inquiry: { id: string; createdAt: string } }>('/contact-requests', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function loginAdmin(email: string, password: string) {
  return request<AdminLoginResponse>('/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function fetchAdminDashboard(token: string) {
  return request<AdminDashboardResponse>('/admin/dashboard', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export function runAdminAction(token: string, view: AdminView, action: string) {
  return request<{ message: string }>('/admin/actions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ view, action }),
  })
}
