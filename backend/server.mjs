import cors from 'cors'
import express from 'express'
import multer from 'multer'
import { createHmac, randomUUID } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { z } from 'zod'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const IS_VERCEL = Boolean(process.env.VERCEL)
const RUNTIME_ROOT = IS_VERCEL ? path.join('/tmp', 'elite-staffing-network') : __dirname
const PORT = Number(process.env.PORT ?? 8787)
const DATA_DIR = path.join(RUNTIME_ROOT, 'data')
const UPLOADS_DIR = path.join(RUNTIME_ROOT, 'uploads')
const STORE_PATH = path.join(DATA_DIR, 'store.json')
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'admin@elitestaffingnetwork.in'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'Admin@12345'
const ADMIN_NAME = process.env.ADMIN_NAME ?? 'Elite Staffing Admin'
const ADMIN_TOKEN_SECRET = process.env.ADMIN_TOKEN_SECRET ?? 'replace-this-secret-in-production'
const PUBLIC_BASE_URL = (process.env.PUBLIC_BASE_URL ?? '').replace(/\/$/, '')
const allowedOrigins = new Set(
  (process.env.CORS_ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
)

const allowedOriginPatterns = [/^http:\/\/localhost:\d+$/, /^http:\/\/127\.0\.0\.1:\d+$/, /^https:\/\/.*\.vercel\.app$/]

function firstHeaderValue(value) {
  if (Array.isArray(value)) return value[0]
  return value?.split(',')[0]?.trim() ?? ''
}

function getRequestOrigin(req) {
  const host = firstHeaderValue(req.headers['x-forwarded-host']) || req.get('host')
  const protocol = firstHeaderValue(req.headers['x-forwarded-proto']) || req.protocol || 'http'

  if (!host) {
    return PUBLIC_BASE_URL
  }

  return `${protocol}://${host}`
}

function buildPublicUrl(req, relativePath) {
  const normalizedPath = relativePath.startsWith('/') ? relativePath : `/${relativePath}`
  const origin = PUBLIC_BASE_URL || getRequestOrigin(req)
  return origin ? `${origin}${normalizedPath}` : normalizedPath
}

function getCandidateResumePath(candidate) {
  if (!candidate.resume) return null
  if (candidate.resume.path) return candidate.resume.path
  if (candidate.resume.storedName) return `/api/uploads/${candidate.resume.storedName}`
  if (typeof candidate.resume.url === 'string' && candidate.resume.url.startsWith('/uploads/')) {
    return candidate.resume.url.replace(/^\/uploads/, '/api/uploads')
  }
  if (typeof candidate.resume.url === 'string' && candidate.resume.url.startsWith('/api/uploads/')) {
    return candidate.resume.url
  }
  return null
}

function mapCandidateForResponse(candidate, req) {
  if (!candidate.resume) return candidate

  const resumePath = getCandidateResumePath(candidate)

  return {
    ...candidate,
    resume: {
      ...candidate.resume,
      path: resumePath,
      url: resumePath ? buildPublicUrl(req, resumePath) : candidate.resume.url ?? null,
    },
  }
}

// ---------- Public form schemas ----------
const hireRequestSchema = z.object({
  eventType: z.string().min(1),
  staffCount: z.coerce.number().int().positive(),
  location: z.string().min(2),
  eventDate: z.string().min(1),
  budget: z.string().min(1),
  skills: z.string().min(10),
  notes: z.string().optional().default(''),
  company: z.string().min(2),
  contactName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(8),
})

const candidateSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(8),
  category: z.string().min(1),
  location: z.string().min(2),
  availability: z.string().min(2),
  summary: z.string().min(20),
})

const contactSchema = z.object({
  name: z.string().min(2),
  company: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(8),
  requirement: z.string().min(20),
})

const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

const adminActionSchema = z.object({
  view: z.enum(['Operations', 'Recruitment', 'Finance']),
  action: z.string().min(2),
})

// ---------- Admin entity schemas ----------
const eventSchema = z.object({
  name: z.string().min(2),
  type: z.string().min(2),
  venue: z.string().min(2),
  city: z.string().min(2),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  clientId: z.string().optional().nullable(),
  clientName: z.string().min(2),
  staffRequired: z.coerce.number().int().nonnegative(),
  staffAssigned: z.coerce.number().int().nonnegative().default(0),
  budget: z.coerce.number().nonnegative(),
  status: z.enum(['planning', 'staffing', 'active', 'completed', 'closed']).default('planning'),
  notes: z.string().optional().default(''),
})

const clientSchema = z.object({
  companyName: z.string().min(2),
  contactPerson: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(8),
  industry: z.string().min(2),
  city: z.string().min(2),
  status: z.enum(['active', 'inactive', 'prospect']).default('active'),
  notes: z.string().optional().default(''),
})

const vendorSchema = z.object({
  name: z.string().min(2),
  category: z.string().min(2),
  contactPerson: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(8),
  city: z.string().min(2),
  rating: z.coerce.number().min(0).max(5).default(4.5),
  status: z.enum(['active', 'pending', 'inactive']).default('active'),
  notes: z.string().optional().default(''),
})

const staffSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(8),
  role: z.string().min(2),
  skills: z.array(z.string()).default([]),
  city: z.string().min(2),
  experienceYears: z.coerce.number().nonnegative().default(0),
  hourlyRate: z.coerce.number().nonnegative().default(0),
  rating: z.coerce.number().min(0).max(5).default(4.5),
  status: z.enum(['available', 'assigned', 'busy', 'inactive']).default('available'),
  idVerified: z.boolean().default(false),
  notes: z.string().optional().default(''),
})

const paymentSchema = z.object({
  invoiceNumber: z.string().min(2),
  clientName: z.string().min(2),
  eventName: z.string().optional().default(''),
  amount: z.coerce.number().nonnegative(),
  taxAmount: z.coerce.number().nonnegative().default(0),
  paymentMethod: z.enum(['razorpay', 'stripe', 'bank_transfer', 'upi', 'cash']).default('bank_transfer'),
  status: z.enum(['paid', 'pending', 'overdue', 'partial']).default('pending'),
  issuedAt: z.string().min(1),
  dueAt: z.string().min(1),
  notes: z.string().optional().default(''),
})

const payrollSchema = z.object({
  staffName: z.string().min(2),
  staffRole: z.string().min(2),
  eventName: z.string().min(2),
  hoursWorked: z.coerce.number().nonnegative(),
  overtimeHours: z.coerce.number().nonnegative().default(0),
  hourlyRate: z.coerce.number().nonnegative(),
  deductions: z.coerce.number().nonnegative().default(0),
  status: z.enum(['draft', 'approved', 'paid']).default('draft'),
  periodStart: z.string().min(1),
  periodEnd: z.string().min(1),
})

const attendanceSchema = z.object({
  staffName: z.string().min(2),
  eventName: z.string().min(2),
  checkIn: z.string().min(1),
  checkOut: z.string().optional().nullable(),
  method: z.enum(['qr', 'gps', 'manual']).default('qr'),
  status: z.enum(['present', 'late', 'absent', 'on_shift']).default('present'),
  notes: z.string().optional().default(''),
})

const jobApplicationStatusSchema = z.object({
  status: z.enum(['new', 'shortlisted', 'interview', 'rejected', 'hired']),
  notes: z.string().optional().default(''),
})

const notificationSchema = z.object({
  title: z.string().min(2),
  message: z.string().min(2),
  channel: z.enum(['email', 'whatsapp', 'sms', 'push']).default('push'),
  audience: z.string().min(2),
})

// ---------- Seed data ----------
const SEED_CLIENTS = [
  { companyName: 'Aureon Hotels', contactPerson: 'Priya Mehta', email: 'priya@aureonhotels.com', phone: '9999000001', industry: 'Hospitality', city: 'Mumbai', status: 'active', notes: 'Quarterly retainer for hospitality crews.' },
  { companyName: 'Northstar Events', contactPerson: 'Rohan Kapoor', email: 'rohan@northstar.in', phone: '9999000002', industry: 'Event Management', city: 'Delhi', status: 'active', notes: 'Premium event organizer, 8+ events booked.' },
  { companyName: 'Summit Expo', contactPerson: 'Anita Rao', email: 'anita@summitexpo.com', phone: '9999000003', industry: 'Exhibitions', city: 'Bengaluru', status: 'active', notes: 'Large-scale expo coverage with logistics.' },
  { companyName: 'BluePeak Brands', contactPerson: 'Sanjay Verma', email: 'sanjay@bluepeak.com', phone: '9999000004', industry: 'Brand Promotions', city: 'Mumbai', status: 'prospect', notes: 'In discussion for launch campaign.' },
  { companyName: 'City Convention Bureau', contactPerson: 'Leena Iyer', email: 'leena@cityconv.org', phone: '9999000005', industry: 'Conferences', city: 'Hyderabad', status: 'active', notes: 'Government conference circuit.' },
]

const SEED_VENDORS = [
  { name: 'Spotlight AV', category: 'Audio Visual', contactPerson: 'Karan Shah', email: 'karan@spotlightav.com', phone: '9888000001', city: 'Mumbai', rating: 4.8, status: 'active', notes: 'Preferred AV partner.' },
  { name: 'Crown Catering', category: 'Catering', contactPerson: 'Meera Joshi', email: 'meera@crowncatering.in', phone: '9888000002', city: 'Delhi', rating: 4.6, status: 'active', notes: 'Premium hospitality catering.' },
  { name: 'Sentinel Security', category: 'Security', contactPerson: 'Vikram Singh', email: 'vikram@sentinel.in', phone: '9888000003', city: 'Bengaluru', rating: 4.7, status: 'active', notes: 'Trained event security teams.' },
  { name: 'RapidMove Logistics', category: 'Logistics', contactPerson: 'Ashok Kumar', email: 'ashok@rapidmove.in', phone: '9888000004', city: 'Pune', rating: 4.3, status: 'pending', notes: 'New partner under verification.' },
  { name: 'Glow Decor Studio', category: 'Decor', contactPerson: 'Nisha Patel', email: 'nisha@glowdecor.in', phone: '9888000005', city: 'Mumbai', rating: 4.5, status: 'active', notes: 'Themed event decor specialist.' },
]

const SEED_STAFF = [
  { fullName: 'Ayesha Khan', email: 'ayesha.khan@stafnet.in', phone: '9777000001', role: 'Hostess', skills: ['Guest Relations', 'English', 'Hindi'], city: 'Mumbai', experienceYears: 4, hourlyRate: 450, rating: 4.8, status: 'available', idVerified: true, notes: 'Top-rated hospitality lead.' },
  { fullName: 'Rohit Sharma', email: 'rohit.sharma@stafnet.in', phone: '9777000002', role: 'Event Coordinator', skills: ['Coordination', 'Crowd Mgmt'], city: 'Delhi', experienceYears: 6, hourlyRate: 700, rating: 4.9, status: 'assigned', idVerified: true, notes: 'Senior coordinator.' },
  { fullName: 'Pooja Nair', email: 'pooja.nair@stafnet.in', phone: '9777000003', role: 'Registration Staff', skills: ['Data Entry', 'English'], city: 'Bengaluru', experienceYears: 2, hourlyRate: 380, rating: 4.5, status: 'available', idVerified: true, notes: '' },
  { fullName: 'Arjun Mehta', email: 'arjun.mehta@stafnet.in', phone: '9777000004', role: 'AV Technician', skills: ['Sound', 'Lighting'], city: 'Mumbai', experienceYears: 5, hourlyRate: 850, rating: 4.7, status: 'busy', idVerified: true, notes: 'Audio specialist.' },
  { fullName: 'Sneha Reddy', email: 'sneha.reddy@stafnet.in', phone: '9777000005', role: 'Brand Ambassador', skills: ['Promotion', 'Sampling', 'Public Speaking'], city: 'Hyderabad', experienceYears: 3, hourlyRate: 520, rating: 4.6, status: 'available', idVerified: true, notes: 'Promotional campaigns lead.' },
  { fullName: 'Karthik Iyer', email: 'karthik.iyer@stafnet.in', phone: '9777000006', role: 'Security Lead', skills: ['Crowd Mgmt', 'Safety'], city: 'Chennai', experienceYears: 8, hourlyRate: 900, rating: 4.8, status: 'assigned', idVerified: true, notes: 'Senior security supervisor.' },
  { fullName: 'Divya Pillai', email: 'divya.pillai@stafnet.in', phone: '9777000007', role: 'Hospitality Lead', skills: ['VIP Service', 'Multilingual'], city: 'Mumbai', experienceYears: 7, hourlyRate: 780, rating: 4.9, status: 'available', idVerified: true, notes: 'Multi-language VIP service.' },
  { fullName: 'Imran Qureshi', email: 'imran.qureshi@stafnet.in', phone: '9777000008', role: 'Floor Manager', skills: ['Operations', 'Team Lead'], city: 'Delhi', experienceYears: 5, hourlyRate: 720, rating: 4.6, status: 'available', idVerified: false, notes: 'Pending ID re-verification.' },
]

function daysFromNow(offset) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toISOString()
}

function isoDateOnly(offset) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toISOString().slice(0, 10)
}

function defaultStore() {
  return {
    hireRequests: [],
    candidates: [],
    contactRequests: [],
    adminActions: [],
    events: [],
    clients: [],
    vendors: [],
    staff: [],
    payments: [],
    payroll: [],
    attendance: [],
    notifications: [],
    activityLogs: [],
    seeded: false,
  }
}

function seedStore(store) {
  if (store.seeded) return store

  const clients = SEED_CLIENTS.map((data, idx) => ({
    id: `client_seed_${idx + 1}`,
    createdAt: daysFromNow(-30 + idx * 2),
    revenue: 250000 + idx * 175000,
    eventsCount: 3 + idx,
    ...data,
  }))

  const vendors = SEED_VENDORS.map((data, idx) => ({
    id: `vendor_seed_${idx + 1}`,
    createdAt: daysFromNow(-45 + idx * 3),
    activeEvents: idx + 1,
    pendingPayout: idx === 1 ? 85000 : idx === 3 ? 45000 : 0,
    ...data,
  }))

  const staffList = SEED_STAFF.map((data, idx) => ({
    id: `staff_seed_${idx + 1}`,
    createdAt: daysFromNow(-60 + idx),
    assignedEvents: data.status === 'assigned' ? 1 : 0,
    ...data,
  }))

  const events = [
    { name: 'Aureon Annual Gala', type: 'Corporate Gala', venue: 'Aureon Grand Ballroom', city: 'Mumbai', clientName: 'Aureon Hotels', staffRequired: 45, staffAssigned: 45, budget: 850000, status: 'active', startOffset: 0, endOffset: 1, notes: 'VIP reception + late-night reception.' },
    { name: 'Northstar Tech Summit', type: 'Conference', venue: 'Convention Hall A', city: 'Delhi', clientName: 'Northstar Events', staffRequired: 60, staffAssigned: 52, budget: 1250000, status: 'staffing', startOffset: 4, endOffset: 6, notes: 'Three-day tech summit.' },
    { name: 'Summit Expo Spring', type: 'Exhibition', venue: 'BIEC Hall 2', city: 'Bengaluru', clientName: 'Summit Expo', staffRequired: 80, staffAssigned: 70, budget: 1850000, status: 'staffing', startOffset: 10, endOffset: 13, notes: 'Large-scale expo.' },
    { name: 'BluePeak Product Launch', type: 'Brand Launch', venue: 'Sky Lounge', city: 'Mumbai', clientName: 'BluePeak Brands', staffRequired: 25, staffAssigned: 0, budget: 420000, status: 'planning', startOffset: 18, endOffset: 18, notes: 'New product reveal.' },
    { name: 'City Conv Policy Forum', type: 'Government Conference', venue: 'HICC Hyderabad', city: 'Hyderabad', clientName: 'City Convention Bureau', staffRequired: 50, staffAssigned: 50, budget: 920000, status: 'completed', startOffset: -7, endOffset: -5, notes: 'Closed successfully.' },
    { name: 'Aureon Wedding Series', type: 'Wedding', venue: 'Aureon Marina', city: 'Mumbai', clientName: 'Aureon Hotels', staffRequired: 35, staffAssigned: 32, budget: 680000, status: 'staffing', startOffset: 22, endOffset: 23, notes: 'Premium wedding hospitality.' },
    { name: 'Northstar Year End', type: 'Corporate Party', venue: 'The Lalit Delhi', city: 'Delhi', clientName: 'Northstar Events', staffRequired: 40, staffAssigned: 40, budget: 760000, status: 'completed', startOffset: -14, endOffset: -14, notes: 'Closed and invoiced.' },
  ].map((e, idx) => ({
    id: `event_seed_${idx + 1}`,
    createdAt: daysFromNow(-30 + idx * 2),
    name: e.name,
    type: e.type,
    venue: e.venue,
    city: e.city,
    startDate: isoDateOnly(e.startOffset),
    endDate: isoDateOnly(e.endOffset),
    clientId: clients.find((c) => c.companyName === e.clientName)?.id ?? null,
    clientName: e.clientName,
    staffRequired: e.staffRequired,
    staffAssigned: e.staffAssigned,
    budget: e.budget,
    status: e.status,
    notes: e.notes,
  }))

  const payments = [
    { invoiceNumber: 'INV-1042', clientName: 'Aureon Hotels', eventName: 'Aureon Annual Gala', amount: 850000, taxAmount: 153000, paymentMethod: 'bank_transfer', status: 'paid', issuedOffset: -10, dueOffset: -2 },
    { invoiceNumber: 'INV-1041', clientName: 'Northstar Events', eventName: 'Northstar Year End', amount: 760000, taxAmount: 136800, paymentMethod: 'razorpay', status: 'paid', issuedOffset: -20, dueOffset: -10 },
    { invoiceNumber: 'INV-1043', clientName: 'Summit Expo', eventName: 'Summit Expo Spring', amount: 1850000, taxAmount: 333000, paymentMethod: 'bank_transfer', status: 'pending', issuedOffset: -3, dueOffset: 12 },
    { invoiceNumber: 'INV-1044', clientName: 'BluePeak Brands', eventName: 'BluePeak Product Launch', amount: 420000, taxAmount: 75600, paymentMethod: 'stripe', status: 'pending', issuedOffset: -1, dueOffset: 18 },
    { invoiceNumber: 'INV-1039', clientName: 'City Convention Bureau', eventName: 'City Conv Policy Forum', amount: 920000, taxAmount: 165600, paymentMethod: 'bank_transfer', status: 'paid', issuedOffset: -25, dueOffset: -12 },
    { invoiceNumber: 'INV-1038', clientName: 'Northstar Events', eventName: 'Northstar Tech Summit', amount: 625000, taxAmount: 112500, paymentMethod: 'razorpay', status: 'partial', issuedOffset: -8, dueOffset: 6 },
    { invoiceNumber: 'INV-1037', clientName: 'Aureon Hotels', eventName: 'Aureon Wedding Series', amount: 680000, taxAmount: 122400, paymentMethod: 'upi', status: 'overdue', issuedOffset: -35, dueOffset: -5 },
  ].map((p, idx) => ({
    id: `payment_seed_${idx + 1}`,
    createdAt: daysFromNow(p.issuedOffset),
    invoiceNumber: p.invoiceNumber,
    clientName: p.clientName,
    eventName: p.eventName,
    amount: p.amount,
    taxAmount: p.taxAmount,
    paymentMethod: p.paymentMethod,
    status: p.status,
    issuedAt: isoDateOnly(p.issuedOffset),
    dueAt: isoDateOnly(p.dueOffset),
    notes: '',
  }))

  const payroll = [
    { staffName: 'Ayesha Khan', staffRole: 'Hostess', eventName: 'Aureon Annual Gala', hoursWorked: 18, overtimeHours: 2, hourlyRate: 450, deductions: 0, status: 'approved', periodOffset: -3 },
    { staffName: 'Rohit Sharma', staffRole: 'Event Coordinator', eventName: 'Northstar Tech Summit', hoursWorked: 28, overtimeHours: 4, hourlyRate: 700, deductions: 500, status: 'draft', periodOffset: 0 },
    { staffName: 'Karthik Iyer', staffRole: 'Security Lead', eventName: 'Aureon Annual Gala', hoursWorked: 20, overtimeHours: 3, hourlyRate: 900, deductions: 0, status: 'approved', periodOffset: -3 },
    { staffName: 'Pooja Nair', staffRole: 'Registration Staff', eventName: 'Summit Expo Spring', hoursWorked: 24, overtimeHours: 0, hourlyRate: 380, deductions: 0, status: 'draft', periodOffset: 0 },
    { staffName: 'Arjun Mehta', staffRole: 'AV Technician', eventName: 'Northstar Tech Summit', hoursWorked: 26, overtimeHours: 5, hourlyRate: 850, deductions: 300, status: 'paid', periodOffset: -10 },
    { staffName: 'Sneha Reddy', staffRole: 'Brand Ambassador', eventName: 'BluePeak Product Launch', hoursWorked: 10, overtimeHours: 0, hourlyRate: 520, deductions: 0, status: 'draft', periodOffset: 0 },
    { staffName: 'Divya Pillai', staffRole: 'Hospitality Lead', eventName: 'Aureon Wedding Series', hoursWorked: 22, overtimeHours: 2, hourlyRate: 780, deductions: 0, status: 'approved', periodOffset: -1 },
  ].map((p, idx) => {
    const grossPay = p.hoursWorked * p.hourlyRate + p.overtimeHours * p.hourlyRate * 1.5
    return {
      id: `payroll_seed_${idx + 1}`,
      createdAt: daysFromNow(p.periodOffset - 2),
      staffName: p.staffName,
      staffRole: p.staffRole,
      eventName: p.eventName,
      hoursWorked: p.hoursWorked,
      overtimeHours: p.overtimeHours,
      hourlyRate: p.hourlyRate,
      deductions: p.deductions,
      grossPay,
      netPay: grossPay - p.deductions,
      status: p.status,
      periodStart: isoDateOnly(p.periodOffset - 7),
      periodEnd: isoDateOnly(p.periodOffset),
    }
  })

  const attendance = [
    { staffName: 'Ayesha Khan', eventName: 'Aureon Annual Gala', checkOffset: 0, hours: 9, method: 'qr', status: 'present' },
    { staffName: 'Rohit Sharma', eventName: 'Northstar Tech Summit', checkOffset: 0, hours: 8, method: 'gps', status: 'on_shift' },
    { staffName: 'Karthik Iyer', eventName: 'Aureon Annual Gala', checkOffset: 0, hours: 10, method: 'qr', status: 'present' },
    { staffName: 'Pooja Nair', eventName: 'Summit Expo Spring', checkOffset: -1, hours: 7, method: 'qr', status: 'late' },
    { staffName: 'Divya Pillai', eventName: 'Aureon Wedding Series', checkOffset: -1, hours: 9, method: 'qr', status: 'present' },
    { staffName: 'Arjun Mehta', eventName: 'Northstar Tech Summit', checkOffset: -2, hours: 8, method: 'gps', status: 'present' },
    { staffName: 'Imran Qureshi', eventName: 'Summit Expo Spring', checkOffset: 0, hours: 0, method: 'manual', status: 'absent' },
  ].map((a, idx) => {
    const checkIn = daysFromNow(a.checkOffset)
    const checkOutDate = new Date(checkIn)
    checkOutDate.setHours(checkOutDate.getHours() + a.hours)
    return {
      id: `attendance_seed_${idx + 1}`,
      createdAt: checkIn,
      staffName: a.staffName,
      eventName: a.eventName,
      checkIn,
      checkOut: a.status === 'absent' || a.status === 'on_shift' ? null : checkOutDate.toISOString(),
      method: a.method,
      status: a.status,
      notes: '',
    }
  })

  const notifications = [
    { title: 'Roster pending approval', message: '3 staff swaps awaiting your approval for Summit Expo Spring.', channel: 'push', audience: 'Operations', read: false, offset: 0 },
    { title: 'Invoice INV-1037 is overdue', message: 'Aureon Hotels invoice is 5 days past due.', channel: 'email', audience: 'Finance', read: false, offset: -1 },
    { title: 'Payroll batch ready', message: '14 payroll records are ready to process for this week.', channel: 'push', audience: 'Finance', read: false, offset: -1 },
    { title: 'New candidate applications', message: '6 new candidates applied to the recruitment desk.', channel: 'push', audience: 'Recruitment', read: true, offset: -2 },
    { title: 'WhatsApp broadcast delivered', message: 'Pre-event briefing sent to 52 staff for Northstar Tech Summit.', channel: 'whatsapp', audience: 'Operations', read: true, offset: -2 },
  ].map((n, idx) => ({
    id: `notification_seed_${idx + 1}`,
    createdAt: daysFromNow(n.offset),
    ...n,
  }))

  return {
    ...store,
    clients,
    vendors,
    staff: staffList,
    events,
    payments,
    payroll,
    attendance,
    notifications,
    seeded: true,
  }
}

let mutationQueue = Promise.resolve()

async function ensureFilesystem() {
  await mkdir(DATA_DIR, { recursive: true })
  await mkdir(UPLOADS_DIR, { recursive: true })
  try {
    await readFile(STORE_PATH, 'utf8')
  } catch {
    await writeFile(STORE_PATH, JSON.stringify(seedStore(defaultStore()), null, 2), 'utf8')
  }
}

async function readStore() {
  try {
    const file = await readFile(STORE_PATH, 'utf8')
    const parsed = JSON.parse(file)
    const merged = { ...defaultStore(), ...parsed }
    for (const key of Object.keys(defaultStore())) {
      if (key === 'seeded') continue
      if (!Array.isArray(merged[key])) merged[key] = []
    }
    if (!merged.seeded) {
      return seedStore(merged)
    }
    return merged
  } catch {
    return seedStore(defaultStore())
  }
}

async function writeStore(store) {
  await writeFile(STORE_PATH, JSON.stringify(store, null, 2), 'utf8')
}

function mutateStore(mutator) {
  mutationQueue = mutationQueue.then(async () => {
    const store = await readStore()
    const result = await mutator(store)
    await writeStore(store)
    return result
  })
  return mutationQueue
}

function createId(prefix) {
  return `${prefix}_${Date.now()}_${randomUUID().slice(0, 8)}`
}

function sanitizeFilename(filename) {
  return filename.replace(/[^a-zA-Z0-9.-]+/g, '-').replace(/-+/g, '-').toLowerCase()
}

function signToken(payload) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const signature = createHmac('sha256', ADMIN_TOKEN_SECRET).update(encoded).digest('base64url')
  return `${encoded}.${signature}`
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null
  const [encoded, signature] = token.split('.')
  const expected = createHmac('sha256', ADMIN_TOKEN_SECRET).update(encoded).digest('base64url')
  if (signature !== expected) return null
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'))
    if (payload.exp < Date.now()) return null
    return payload
  } catch {
    return null
  }
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null
  const payload = verifyToken(token)
  if (!payload) {
    res.status(401).json({ message: 'Unauthorized' })
    return
  }
  req.admin = payload
  next()
}

function logActivity(store, adminEmail, action, entity = null, entityId = null) {
  store.activityLogs.unshift({
    id: createId('log'),
    createdAt: new Date().toISOString(),
    adminEmail,
    action,
    entity,
    entityId,
  })
  if (store.activityLogs.length > 200) store.activityLogs.length = 200
}

function daysUntil(dateString) {
  const today = new Date()
  const target = new Date(dateString)
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

function recentItems(items, count = 3) {
  return [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, count)
}

// ---------- Overview aggregation ----------
function buildOverview(store) {
  const now = new Date()
  const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

  const activeEvents = store.events.filter((e) => ['planning', 'staffing', 'active'].includes(e.status)).length
  const totalClients = store.clients.length
  const totalStaff = store.staff.length
  const vendorsActive = store.vendors.filter((v) => v.status === 'active').length
  const pendingRequests = store.hireRequests.length
  const pendingPayments = store.payments.filter((p) => ['pending', 'overdue', 'partial'].includes(p.status)).reduce((sum, p) => sum + Number(p.amount ?? 0), 0)
  const monthlyRevenue = store.payments
    .filter((p) => p.status === 'paid' && monthKey(new Date(p.issuedAt)) === monthKey(now))
    .reduce((sum, p) => sum + Number(p.amount ?? 0), 0)
  const payrollPending = store.payroll.filter((p) => p.status !== 'paid').reduce((sum, p) => sum + Number(p.netPay ?? 0), 0)

  const revenueSeries = []
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = monthKey(d)
    const monthRevenue = store.payments
      .filter((p) => p.status === 'paid' && monthKey(new Date(p.issuedAt)) === key)
      .reduce((sum, p) => sum + Number(p.amount ?? 0), 0)
    revenueSeries.push({
      month: d.toLocaleString('en-US', { month: 'short' }),
      revenue: monthRevenue,
    })
  }

  const eventStatusBreakdown = ['planning', 'staffing', 'active', 'completed', 'closed'].map((status) => ({
    status,
    count: store.events.filter((e) => e.status === status).length,
  }))

  const staffUtilization = ['available', 'assigned', 'busy', 'inactive'].map((status) => ({
    status,
    count: store.staff.filter((s) => s.status === status).length,
  }))

  const upcomingEvents = store.events
    .filter((e) => daysUntil(e.startDate) >= 0 && e.status !== 'closed')
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
    .slice(0, 5)

  const recentStaffingRequests = recentItems(store.hireRequests, 5)
  const recentNotifications = store.notifications.slice(0, 5)

  return {
    stats: {
      activeEvents,
      totalClients,
      totalStaff,
      vendorsActive,
      pendingRequests,
      pendingPayments,
      monthlyRevenue,
      payrollPending,
    },
    revenueSeries,
    eventStatusBreakdown,
    staffUtilization,
    upcomingEvents,
    recentStaffingRequests,
    recentNotifications,
  }
}

await ensureFilesystem()

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, UPLOADS_DIR),
    filename: (_req, file, callback) => {
      const extension = path.extname(file.originalname)
      const base = path.basename(file.originalname, extension)
      callback(null, `${Date.now()}-${sanitizeFilename(base)}${extension.toLowerCase()}`)
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
})

const app = express()

app.use(
  cors((req, callback) => {
    const origin = req.header('origin')
    const requestOrigin = getRequestOrigin(req)

    if (
      !origin ||
      origin === requestOrigin ||
      allowedOrigins.has(origin) ||
      allowedOriginPatterns.some((pattern) => pattern.test(origin))
    ) {
      callback(null, { origin: true })
      return
    }

    callback(new Error('Origin not allowed by CORS'))
  }),
)
app.use(express.json({ limit: '1mb' }))
app.use('/api/uploads', express.static(UPLOADS_DIR))
app.use('/uploads', express.static(UPLOADS_DIR))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'elite-staffing-network-api' })
})

// ---------- Public form endpoints ----------
app.post('/api/hire-requests', async (req, res, next) => {
  try {
    const payload = hireRequestSchema.parse(req.body)
    const record = { id: createId('hire'), createdAt: new Date().toISOString(), status: 'new', priority: 'medium', ...payload }
    await mutateStore((store) => {
      store.hireRequests.unshift(record)
      store.notifications.unshift({
        id: createId('notification'),
        createdAt: new Date().toISOString(),
        title: 'New staffing request',
        message: `${record.company} requested ${record.staffCount} staff for ${record.eventType} in ${record.location}.`,
        channel: 'push',
        audience: 'Operations',
        read: false,
      })
      return record
    })
    res.status(201).json({ message: 'Staffing request submitted successfully.', request: record })
  } catch (error) {
    next(error)
  }
})

app.post('/api/candidates', upload.single('resume'), async (req, res, next) => {
  try {
    const payload = candidateSchema.parse(req.body)
    const record = {
      id: createId('candidate'),
      createdAt: new Date().toISOString(),
      status: 'new',
      ...payload,
      resume: req.file
        ? {
            originalName: req.file.originalname,
            storedName: req.file.filename,
            size: req.file.size,
            path: `/api/uploads/${req.file.filename}`,
            url: `/api/uploads/${req.file.filename}`,
          }
        : null,
    }
    await mutateStore((store) => {
      store.candidates.unshift(record)
      return record
    })
    res.status(201).json({ message: 'Candidate application submitted successfully.', candidate: mapCandidateForResponse(record, req) })
  } catch (error) {
    next(error)
  }
})

app.post('/api/contact-requests', async (req, res, next) => {
  try {
    const payload = contactSchema.parse(req.body)
    const record = { id: createId('contact'), createdAt: new Date().toISOString(), ...payload }
    await mutateStore((store) => {
      store.contactRequests.unshift(record)
      return record
    })
    res.status(201).json({ message: 'Contact request submitted successfully.', inquiry: record })
  } catch (error) {
    next(error)
  }
})

// ---------- Admin auth ----------
app.post('/api/admin/login', async (req, res, next) => {
  try {
    const payload = adminLoginSchema.parse(req.body)
    if (payload.email !== ADMIN_EMAIL || payload.password !== ADMIN_PASSWORD) {
      res.status(401).json({ message: 'Invalid admin credentials.' })
      return
    }
    const token = signToken({
      sub: ADMIN_EMAIL,
      name: ADMIN_NAME,
      role: 'Super Admin',
      exp: Date.now() + 1000 * 60 * 60 * 8,
    })
    res.json({
      token,
      user: { email: ADMIN_EMAIL, name: ADMIN_NAME, role: 'Super Admin' },
    })
  } catch (error) {
    next(error)
  }
})

app.get('/api/admin/session', authMiddleware, (req, res) => {
  res.json({ user: { email: req.admin.sub, name: req.admin.name, role: req.admin.role } })
})

// ---------- Aggregated overview ----------
app.get('/api/admin/overview', authMiddleware, async (_req, res, next) => {
  try {
    const store = await readStore()
    res.json({ generatedAt: new Date().toISOString(), ...buildOverview(store) })
  } catch (error) {
    next(error)
  }
})

// ---------- Legacy compatibility ----------
function legacyView(store) {
  return {
    intro: 'Live operations command view.',
    metrics: [
      { label: 'Live events', value: String(store.events.filter((e) => ['active', 'staffing'].includes(e.status)).length), detail: 'Active deployments', icon: 'CalendarRange' },
      { label: 'Staff requested', value: String(store.hireRequests.reduce((sum, item) => sum + Number(item.staffCount ?? 0), 0)), detail: 'Headcount across requests', icon: 'Users' },
      { label: 'Open escalations', value: String(store.contactRequests.filter((item) => /(urgent|asap|today|immediately)/i.test(item.requirement)).length), detail: 'Urgent inquiries flagged', icon: 'MonitorCog' },
    ],
    queue: recentItems(store.hireRequests).map((item) => ({ title: `${item.eventType} request`, meta: `${item.company} · ${item.location}`, status: 'Needs review' })),
    alerts: [],
    actions: ['Approve roster changes', 'Send staff broadcast', 'Download dispatch sheet', 'Open incident log'],
  }
}

app.get('/api/admin/dashboard', authMiddleware, async (req, res, next) => {
  try {
    const store = await readStore()
    const view = legacyView(store)
    res.json({
      user: { email: req.admin.sub, name: req.admin.name, role: req.admin.role },
      generatedAt: new Date().toISOString(),
      totals: {
        hireRequests: store.hireRequests.length,
        candidates: store.candidates.length,
        contactRequests: store.contactRequests.length,
      },
      views: { Operations: view, Recruitment: view, Finance: view },
    })
  } catch (error) {
    next(error)
  }
})

app.post('/api/admin/actions', authMiddleware, async (req, res, next) => {
  try {
    const payload = adminActionSchema.parse(req.body)
    const actionLog = { id: createId('action'), createdAt: new Date().toISOString(), adminEmail: req.admin.sub, ...payload }
    await mutateStore((store) => {
      store.adminActions.unshift(actionLog)
      logActivity(store, req.admin.sub, `${payload.action} (${payload.view})`)
      return actionLog
    })
    res.status(201).json({ message: `${payload.action} recorded for ${payload.view}.`, action: actionLog })
  } catch (error) {
    next(error)
  }
})

// ---------- Generic admin CRUD factory ----------
function registerCrud(resource, collectionKey, schema, idPrefix, options = {}) {
  const url = `/api/admin/${resource}`

  app.get(url, authMiddleware, async (_req, res, next) => {
    try {
      const store = await readStore()
      res.json({ items: store[collectionKey], total: store[collectionKey].length })
    } catch (error) {
      next(error)
    }
  })

  app.post(url, authMiddleware, async (req, res, next) => {
    try {
      const payload = schema.parse(req.body)
      const base = { id: createId(idPrefix), createdAt: new Date().toISOString(), ...payload }
      const record = options.transform ? options.transform(base) : base
      await mutateStore((store) => {
        store[collectionKey].unshift(record)
        logActivity(store, req.admin.sub, `Created ${resource}`, resource, record.id)
        return record
      })
      res.status(201).json({ item: record })
    } catch (error) {
      next(error)
    }
  })

  app.patch(`${url}/:id`, authMiddleware, async (req, res, next) => {
    try {
      const partial = schema.partial().parse(req.body)
      const result = await mutateStore((store) => {
        const idx = store[collectionKey].findIndex((item) => item.id === req.params.id)
        if (idx === -1) return null
        const merged = { ...store[collectionKey][idx], ...partial }
        store[collectionKey][idx] = options.transform ? options.transform(merged) : merged
        logActivity(store, req.admin.sub, `Updated ${resource}`, resource, req.params.id)
        return store[collectionKey][idx]
      })
      if (!result) {
        res.status(404).json({ message: `${resource} not found.` })
        return
      }
      res.json({ item: result })
    } catch (error) {
      next(error)
    }
  })

  app.delete(`${url}/:id`, authMiddleware, async (req, res, next) => {
    try {
      const removed = await mutateStore((store) => {
        const before = store[collectionKey].length
        store[collectionKey] = store[collectionKey].filter((item) => item.id !== req.params.id)
        const wasRemoved = store[collectionKey].length < before
        if (wasRemoved) logActivity(store, req.admin.sub, `Deleted ${resource}`, resource, req.params.id)
        return wasRemoved
      })
      if (!removed) {
        res.status(404).json({ message: `${resource} not found.` })
        return
      }
      res.status(204).end()
    } catch (error) {
      next(error)
    }
  })
}

registerCrud('events', 'events', eventSchema, 'event')
registerCrud('clients', 'clients', clientSchema, 'client')
registerCrud('vendors', 'vendors', vendorSchema, 'vendor')
registerCrud('staff', 'staff', staffSchema, 'staff')
registerCrud('payments', 'payments', paymentSchema, 'payment')
registerCrud('payroll', 'payroll', payrollSchema, 'payroll', {
  transform: (record) => {
    const grossPay = Number(record.hoursWorked ?? 0) * Number(record.hourlyRate ?? 0) + Number(record.overtimeHours ?? 0) * Number(record.hourlyRate ?? 0) * 1.5
    return { ...record, grossPay, netPay: grossPay - Number(record.deductions ?? 0) }
  },
})
registerCrud('attendance', 'attendance', attendanceSchema, 'attendance')
registerCrud('notifications', 'notifications', notificationSchema, 'notification')

// ---------- Read-only / specialised endpoints ----------
app.get('/api/admin/hire-requests', authMiddleware, async (_req, res, next) => {
  try {
    const store = await readStore()
    res.json({ items: store.hireRequests, total: store.hireRequests.length })
  } catch (error) {
    next(error)
  }
})

app.patch('/api/admin/hire-requests/:id', authMiddleware, async (req, res, next) => {
  try {
    const partial = z.object({
      status: z.enum(['new', 'under_review', 'approved', 'staff_assigned', 'event_active', 'completed', 'closed', 'rejected']).optional(),
      notes: z.string().optional(),
      priority: z.enum(['low', 'medium', 'high']).optional(),
    }).parse(req.body)
    const result = await mutateStore((store) => {
      const idx = store.hireRequests.findIndex((item) => item.id === req.params.id)
      if (idx === -1) return null
      store.hireRequests[idx] = { ...store.hireRequests[idx], ...partial }
      logActivity(store, req.admin.sub, `Updated hire request → ${partial.status ?? 'note'}`, 'hire-request', req.params.id)
      return store.hireRequests[idx]
    })
    if (!result) {
      res.status(404).json({ message: 'Hire request not found.' })
      return
    }
    res.json({ item: result })
  } catch (error) {
    next(error)
  }
})

app.get('/api/admin/candidates', authMiddleware, async (_req, res, next) => {
  try {
    const store = await readStore()
    res.json({ items: store.candidates.map((candidate) => mapCandidateForResponse(candidate, _req)), total: store.candidates.length })
  } catch (error) {
    next(error)
  }
})

app.patch('/api/admin/candidates/:id', authMiddleware, async (req, res, next) => {
  try {
    const partial = jobApplicationStatusSchema.partial().parse(req.body)
    const result = await mutateStore((store) => {
      const idx = store.candidates.findIndex((item) => item.id === req.params.id)
      if (idx === -1) return null
      store.candidates[idx] = { ...store.candidates[idx], ...partial }
      logActivity(store, req.admin.sub, `Updated candidate → ${partial.status ?? ''}`, 'candidate', req.params.id)
      return store.candidates[idx]
    })
    if (!result) {
      res.status(404).json({ message: 'Candidate not found.' })
      return
    }
    res.json({ item: mapCandidateForResponse(result, req) })
  } catch (error) {
    next(error)
  }
})

app.get('/api/admin/contact-requests', authMiddleware, async (_req, res, next) => {
  try {
    const store = await readStore()
    res.json({ items: store.contactRequests, total: store.contactRequests.length })
  } catch (error) {
    next(error)
  }
})

app.get('/api/admin/activity-logs', authMiddleware, async (_req, res, next) => {
  try {
    const store = await readStore()
    res.json({ items: store.activityLogs.slice(0, 50), total: store.activityLogs.length })
  } catch (error) {
    next(error)
  }
})

app.post('/api/admin/notifications/:id/read', authMiddleware, async (req, res, next) => {
  try {
    const result = await mutateStore((store) => {
      const idx = store.notifications.findIndex((n) => n.id === req.params.id)
      if (idx === -1) return null
      store.notifications[idx].read = true
      return store.notifications[idx]
    })
    if (!result) {
      res.status(404).json({ message: 'Notification not found.' })
      return
    }
    res.json({ item: result })
  } catch (error) {
    next(error)
  }
})

// ---------- Reports ----------
app.get('/api/admin/reports/summary', authMiddleware, async (_req, res, next) => {
  try {
    const store = await readStore()
    const totalRevenue = store.payments.filter((p) => p.status === 'paid').reduce((s, p) => s + Number(p.amount ?? 0), 0)
    const totalPayroll = store.payroll.reduce((s, p) => s + Number(p.netPay ?? 0), 0)
    const profitMargin = totalRevenue === 0 ? 0 : Math.round(((totalRevenue - totalPayroll) / totalRevenue) * 100)

    const topClients = [...store.clients].sort((a, b) => (b.revenue ?? 0) - (a.revenue ?? 0)).slice(0, 5)

    const eventsByCity = store.events.reduce((acc, e) => {
      acc[e.city] = (acc[e.city] ?? 0) + 1
      return acc
    }, {})

    const attendanceRate = store.attendance.length === 0
      ? 0
      : Math.round((store.attendance.filter((a) => a.status === 'present' || a.status === 'on_shift').length / store.attendance.length) * 100)

    res.json({
      totalRevenue,
      totalPayroll,
      profitMargin,
      attendanceRate,
      topClients,
      eventsByCity: Object.entries(eventsByCity).map(([city, count]) => ({ city, count })),
    })
  } catch (error) {
    next(error)
  }
})

// ---------- Error handler ----------
app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError) {
    res.status(400).json({ message: error.code === 'LIMIT_FILE_SIZE' ? 'Resume file must be 5 MB or smaller.' : error.message })
    return
  }
  if (error instanceof z.ZodError) {
    const firstIssue = error.issues[0]
    res.status(400).json({ message: firstIssue?.message ?? 'Validation failed.' })
    return
  }
  if (error instanceof Error && error.message === 'Origin not allowed by CORS') {
    res.status(403).json({ message: error.message })
    return
  }
  console.error(error)
  res.status(500).json({ message: 'Something went wrong on the server.' })
})

const isDirectRun = process.argv[1] ? path.resolve(process.argv[1]) === __filename : false

if (isDirectRun) {
  app.listen(PORT, () => {
    console.log(`Elite Staffing Network API running on http://localhost:${PORT}`)
  })
}

export default app
