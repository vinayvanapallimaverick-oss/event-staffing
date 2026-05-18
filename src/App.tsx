import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  BellRing,
  BriefcaseBusiness,
  Building2,
  CalendarRange,
  ChevronDown,
  CircleHelp,
  Clock3,
  DollarSign,
  GraduationCap,
  Handshake,
  Headphones,
  Hotel,
  Landmark,
  LayoutDashboard,
  Mail,
  MapPin,
  Megaphone,
  MessageCircle,
  MonitorCog,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Truck,
  Upload,
  Users,
} from 'lucide-react'
import { startTransition, useDeferredValue, useEffect, useRef, useState } from 'react'
import type { FieldPath } from 'react-hook-form'
import { useForm, useWatch } from 'react-hook-form'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { z } from 'zod'
import { generatedHomeImages } from './assets/generated-home-images'

const routes = [
  {
    path: '/',
    label: 'Home',
    title: 'Professional Temporary Staffing for Every Event',
    description:
      'Premium temporary event staffing for corporate events, conferences, exhibitions, hospitality, brand promotions, weddings, and large-scale gatherings.',
  },
  {
    path: '/services',
    label: 'Services',
    title: 'Event staffing services designed for fast-moving event operations',
    description:
      'Explore event staffing, hospitality staffing, promotional staffing, technical support staffing, security and logistics staffing, and contract staffing.',
  },
  {
    path: '/industries',
    label: 'Industries',
    title: 'Event-ready staffing support across corporate, hospitality, and public environments',
    description:
      'Flexible temporary staffing for corporate events, conferences, weddings, concerts, sports events, exhibitions, college events, hotel events, and brand promotions.',
  },
  {
    path: '/hire-staff',
    label: 'Hire Staff',
    title: 'Request temporary event staffing with a guided multi-step workflow',
    description:
      'Share your event type, staff count, location, date, budget, skills, and contact details to request professional temporary staffing.',
  },
  {
    path: '/careers',
    label: 'Careers',
    title: 'Join the temporary event staffing network',
    description:
      'Browse current event staffing openings, filter by category and location, and apply with your profile and resume.',
  },
  {
    path: '/portal',
    label: 'Portal',
    title: 'Vendor, recruiter, and client portal built for staffing visibility',
    description:
      'Preview a premium partner dashboard with analytics, staffing status, job requests, notifications, and quick actions for recruiters, vendors, and clients.',
  },
  {
    path: '/about',
    label: 'About',
    title: 'Reliable staffing partner for successful events',
    description:
      'Learn about the story, mission, operating model, achievements, and delivery team behind the temporary event staffing brand.',
  },
  {
    path: '/contact',
    label: 'Contact',
    title: 'Contact the temporary event staffing team',
    description:
      'Get in touch for temporary staffing support, callback requests, partnership inquiries, and event workforce planning.',
  },
] as const

const audienceSegments = [
  'Corporate companies',
  'Event organizers',
  'Hotels & resorts',
  'Startups',
  'Colleges',
  'Government event organizers',
  'Staffing partners',
]

const heroStats = [
  { value: 2500, suffix: '+', label: 'Staff deployed for live events and hospitality operations' },
  { value: 48, suffix: ' hrs', label: 'Average turnaround for urgent staffing requirements' },
  { value: 96, suffix: '%', label: 'Repeat business from corporate and venue partners' },
  { value: 12, suffix: '+', label: 'Event formats supported every single week' },
]

const clientLogos = [
  'Aureon Hotels',
  'Northstar Events',
  'Summit Expo',
  'BluePeak Brands',
  'City Convention',
  'Velocity Startups',
  'Premier Venues',
]

const visualStoryboards = [
  {
    title: 'Control room visibility',
    description: 'Live staffing leads monitor venue zones, reporting status, and contingency notes from one premium command view.',
    image: generatedHomeImages.hero,
    alt: 'Photograph of event operations managers reviewing schedules while a live venue runs in the background.',
  },
  {
    title: 'Guest-experience standards',
    description: 'Reception, hospitality, and service teams are briefed around polished guest journeys and venue-ready etiquette.',
    image: generatedHomeImages.hospitality,
    alt: 'Photograph of premium hospitality staff welcoming guests at a formal event entrance.',
  },
  {
    title: 'Multi-venue network coverage',
    description: 'Briefs, supervisors, travel coordination, and on-ground updates stay connected across cities and event formats.',
    image: generatedHomeImages.coverage,
    alt: 'Photograph of an event floor supervisor coordinating staffing activity across a large exhibition space.',
  },
] as const

type ServiceItem = {
  title: string
  description: string
  deliverables: string[]
  icon: LucideIcon
  cta: string
}

const serviceCatalog: ServiceItem[] = [
  {
    title: 'Event Staffing',
    description:
      'Professional staffing support for corporate events, exhibitions, conferences, weddings, sports events, and public gatherings.',
    deliverables: [
      'Event Coordinators',
      'Registration Staff',
      'Guest Relation Executives',
      'Floor Managers',
      'Backstage Support Teams',
    ],
    icon: CalendarRange,
    cta: 'Plan event staffing',
  },
  {
    title: 'Hospitality Staffing',
    description:
      'Delivering exceptional guest experiences with trained hospitality professionals.',
    deliverables: ['Hosts & Hostesses', 'Waiters & Servers', 'Bartenders', 'Catering Staff', 'Housekeeping Teams'],
    icon: Hotel,
    cta: 'Book hospitality staff',
  },
  {
    title: 'Promotional Staffing',
    description:
      'Boost brand visibility and audience engagement with experienced promotional teams.',
    deliverables: [
      'Brand Ambassadors',
      'Product Promoters',
      'Sampling Staff',
      'Sales Executives',
      'Marketing Representatives',
    ],
    icon: Megaphone,
    cta: 'Launch a promotion team',
  },
  {
    title: 'Technical Support Staffing',
    description: 'Skilled technical professionals to ensure smooth event execution.',
    deliverables: [
      'AV Technicians',
      'Lighting Technicians',
      'Sound Engineers',
      'IT Support Staff',
      'Stage Technical Teams',
    ],
    icon: MonitorCog,
    cta: 'Request technical support',
  },
  {
    title: 'Security & Logistics Staffing',
    description:
      'Safe and organized event operations with professional security and logistics teams.',
    deliverables: [
      'Security Guards',
      'Bouncers',
      'Parking Management Staff',
      'Drivers',
      'Loading & Unloading Staff',
    ],
    icon: ShieldCheck,
    cta: 'Secure event operations',
  },
  {
    title: 'Contract Staffing',
    description:
      'Flexible temporary staffing support for event peaks, seasonal activity, and project-based business requirements.',
    deliverables: [
      'Project Coordinators',
      'On-call Supervisors',
      'Event Office Support',
      'Seasonal Workforce Teams',
      'Short-term Admin Staff',
    ],
    icon: BriefcaseBusiness,
    cta: 'Discuss contract staffing',
  },
]

const eventSupport = [
  'Corporate Events',
  'Conferences & Seminars',
  'Trade Shows & Exhibitions',
  'Weddings & Receptions',
  'Concerts & Festivals',
  'Sports Events',
  'Product Launches',
  'College & University Events',
  'Hotel & Hospitality Events',
  'Government Events',
  'Brand Activation Campaigns',
  'Private Parties',
]

const whyChooseUs = [
  {
    title: 'Experienced Professionals',
    description:
      'We provide trained and event-ready staff with strong communication and operational skills.',
    icon: BadgeCheck,
  },
  {
    title: 'Quick Staffing Support',
    description: 'Get manpower support quickly for urgent and large-scale event requirements.',
    icon: Clock3,
  },
  {
    title: 'Flexible Workforce',
    description: 'Scale your staffing requirements based on event size and duration.',
    icon: Users,
  },
  {
    title: 'Cost-Effective Solutions',
    description: 'Avoid permanent hiring costs with temporary staffing solutions.',
    icon: DollarSign,
  },
  {
    title: 'Reliable Operations',
    description: 'Our staffing teams are managed professionally to ensure smooth event execution.',
    icon: ShieldCheck,
  },
  {
    title: 'End-to-End Event Support',
    description: 'From guest management to technical operations, we support every stage of your event.',
    icon: Target,
  },
] as const

const howItWorks = [
  {
    title: 'Step 1 - Submit Requirement',
    description:
      'Share your staffing requirements including event type, location, dates, and staff count.',
  },
  {
    title: 'Step 2 - Staffing Consultation',
    description:
      'Our team analyzes your requirements and recommends suitable staffing solutions.',
  },
  {
    title: 'Step 3 - Staff Deployment',
    description:
      'Professional staff are assigned and deployed based on your event schedule.',
  },
  {
    title: 'Step 4 - Event Execution',
    description:
      'Our trained teams support smooth event operations from start to finish.',
  },
] as const

const industriesServed = [
  { label: 'Corporate Companies', icon: Building2 },
  { label: 'Event Management Companies', icon: CalendarRange },
  { label: 'Hotels & Resorts', icon: Hotel },
  { label: 'Startups', icon: Sparkles },
  { label: 'Educational Institutions', icon: GraduationCap },
  { label: 'Government Organizations', icon: Landmark },
  { label: 'Marketing Agencies', icon: Megaphone },
  { label: 'Entertainment Industry', icon: Star },
  { label: 'Hospitality Industry', icon: Headphones },
]

const industrySpotlights = [
  {
    title: 'Corporate Events',
    description: 'Registration desks, guest services, VIP support, and event coordination for premium business gatherings.',
    icon: Building2,
    background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 48%, #102c5a 100%)',
  },
  {
    title: 'Conferences',
    description: 'Speaker management, attendee flow, backstage support, and help desk staffing for high-volume conferences.',
    icon: CalendarRange,
    background: 'linear-gradient(135deg, #60a5fa 0%, #4f46e5 48%, #1e3a8a 100%)',
  },
  {
    title: 'Weddings',
    description: 'Elegant guest management, hospitality crews, usher teams, and event-floor coordination for private celebrations.',
    icon: Handshake,
    background: 'linear-gradient(135deg, #f9a8d4 0%, #fbbf24 48%, #f97316 100%)',
  },
  {
    title: 'Concerts',
    description: 'Front-of-house teams, artist support, entry flow control, and fast backstage coordination.',
    icon: BellRing,
    background: 'linear-gradient(135deg, #22c55e 0%, #0ea5e9 48%, #0f766e 100%)',
  },
  {
    title: 'Sports Events',
    description: 'Crowd movement, hospitality enclosures, ticket desk staffing, and operational support for sporting venues.',
    icon: BarChart3,
    background: 'linear-gradient(135deg, #2dd4bf 0%, #0ea5e9 48%, #155e75 100%)',
  },
  {
    title: 'Exhibitions',
    description: 'Exhibitor assistance, registration, lead capture desks, and visitor guidance for trade and expo environments.',
    icon: BriefcaseBusiness,
    background: 'linear-gradient(135deg, #f59e0b 0%, #fb7185 48%, #be123c 100%)',
  },
  {
    title: 'College Events',
    description: 'Campus festival teams, crowd management, information desks, and event activation support for institutions.',
    icon: GraduationCap,
    background: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 48%, #7c3aed 100%)',
  },
  {
    title: 'Brand Promotions',
    description: 'Brand ambassadors, product demonstrators, sampling crews, and engagement teams for promotional campaigns.',
    icon: Megaphone,
    background: 'linear-gradient(135deg, #fb7185 0%, #f97316 48%, #ea580c 100%)',
  },
  {
    title: 'Hotel Events',
    description: 'Banquet crews, concierge support, guest hospitality, and premium service staff for hotel-led occasions.',
    icon: Hotel,
    background: 'linear-gradient(135deg, #38bdf8 0%, #2563eb 48%, #1e293b 100%)',
  },
]

const testimonials = [
  {
    quote:
      'The staffing support was excellent, and the team handled our corporate event professionally from start to finish.',
    role: 'Corporate Event Director',
  },
  {
    quote: 'We received trained hospitality staff within a short time for our exhibition event.',
    role: 'Exhibition Operations Lead',
  },
  {
    quote: 'Excellent coordination, professional behavior, and smooth event execution.',
    role: 'Brand Experience Manager',
  },
]

const partnershipRoles = [
  'Event Coordinators',
  'Hospitality Professionals',
  'Promoters',
  'Technical Staff',
  'Security Teams',
  'Freelance Event Staff',
]

const faqs = [
  {
    question: 'How quickly can you deploy temporary staff for an event?',
    answer:
      'For many requirements we can respond within hours and mobilize teams within 24 to 48 hours, depending on event size, role complexity, and location.',
  },
  {
    question: 'Can you support multi-day and multi-venue events?',
    answer:
      'Yes. Our operating model is designed for one-day events, recurring campaigns, and multi-day programs across single or multiple venues.',
  },
  {
    question: 'Do you cover hospitality, technical, and logistics roles in one brief?',
    answer:
      'Yes. We can combine guest-facing, hospitality, technical, security, and logistics crews within one staffing plan.',
  },
  {
    question: 'Is this suitable for hotels, startups, colleges, and government events?',
    answer:
      'Yes. We support a broad client base including corporate teams, hotels, startups, educational institutions, and government-led event environments.',
  },
  {
    question: 'Can vendors and recruiters join the staffing partner network?',
    answer:
      'Yes. We actively work with recruiters, freelance professionals, and staffing vendors who can deliver trained event-ready talent.',
  },
]

const storyTimeline = [
  {
    step: '01',
    title: 'Responsive staffing beginnings',
    description: 'We built the service around fast support for organizers facing urgent staffing gaps during live events.',
  },
  {
    step: '02',
    title: 'Training-led network growth',
    description: 'We expanded into hospitality, promotions, technical crews, and logistics with a quality-first staffing network.',
  },
  {
    step: '03',
    title: 'Operational playbooks',
    description: 'We standardized event staffing workflows for brief intake, deployment, reporting, and onsite supervision.',
  },
  {
    step: '04',
    title: 'Enterprise delivery model',
    description: 'Today the platform supports premium corporate, venue, hotel, startup, and public-sector staffing requirements at scale.',
  },
]

const teamProfiles = [
  {
    title: 'Client Strategy & Planning',
    description: 'Translates event objectives into staffing plans, shift structures, and service-level commitments.',
    icon: Target,
  },
  {
    title: 'Field Operations Control',
    description: 'Coordinates attendance, shift readiness, escalation handling, and live event deployment quality.',
    icon: ShieldCheck,
  },
  {
    title: 'Hospitality & Guest Experience',
    description: 'Focuses on front-desk, guest flow, service etiquette, and premium hospitality execution.',
    icon: Hotel,
  },
  {
    title: 'Technical & Logistics Coordination',
    description: 'Supports AV, backstage, transport, loading, and operational movement requirements.',
    icon: Truck,
  },
]

const contactCards = [
  {
    title: 'Sales Hotline',
    value: 'Phone Number',
    note: 'For urgent staffing requirements and callback requests.',
    icon: PhoneCall,
  },
  {
    title: 'Business Email',
    value: 'Email Address',
    note: 'For proposals, client inquiries, and service discussions.',
    icon: Mail,
  },
  {
    title: 'Office Presence',
    value: 'Office Location',
    note: 'Replace with your main city office or operations desk.',
    icon: MapPin,
  },
  {
    title: 'WhatsApp Support',
    value: 'WhatsApp Support',
    note: 'Quick connect for live staffing needs and partner conversations.',
    icon: MessageCircle,
  },
]

const socialLinks = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com' },
  { label: 'Instagram', href: 'https://www.instagram.com' },
  { label: 'WhatsApp', href: 'https://api.whatsapp.com/send?text=I%20need%20temporary%20event%20staffing%20support' },
]

const jobBoard = [
  {
    title: 'Freelance Event Coordinator',
    category: 'Event Staffing',
    location: 'Hyderabad',
    type: 'On-site',
    summary: 'Coordinate registration, guest movement, and shift briefings for corporate conferences and exhibitions.',
  },
  {
    title: 'Hospitality Host / Hostess',
    category: 'Hospitality Staffing',
    location: 'Bengaluru',
    type: 'Shift-based',
    summary: 'Support guest welcome, seating flow, and premium venue hospitality standards.',
  },
  {
    title: 'Brand Promotion Executive',
    category: 'Promotional Staffing',
    location: 'Mumbai',
    type: 'Campaign',
    summary: 'Represent brands during mall activations, sampling drives, and experiential events.',
  },
  {
    title: 'AV Support Technician',
    category: 'Technical Support Staffing',
    location: 'Delhi NCR',
    type: 'Project-based',
    summary: 'Assist with audio-visual setup, testing, and live event support for conferences and launches.',
  },
  {
    title: 'Security Supervisor',
    category: 'Security & Logistics Staffing',
    location: 'Chennai',
    type: 'Event-day',
    summary: 'Lead crowd flow, access management, and venue perimeter coordination during large gatherings.',
  },
  {
    title: 'Staffing Partner Executive',
    category: 'Contract Staffing',
    location: 'Remote / Hybrid',
    type: 'Full-time',
    summary: 'Manage partner outreach, vendor coordination, and candidate readiness for rapid staffing briefs.',
  },
]

const portalRoles = ['Recruiter', 'Vendor', 'Client'] as const
type PortalRole = (typeof portalRoles)[number]

type PortalMetric = {
  label: string
  value: string
  detail: string
  icon: LucideIcon
}

type PortalRequest = {
  title: string
  account: string
  city: string
  status: string
}

type PortalStage = {
  label: string
  count: string
  width: string
}

type PortalContent = {
  summary: string
  metrics: PortalMetric[]
  requests: PortalRequest[]
  stages: PortalStage[]
  notifications: string[]
  actions: string[]
}

const portalContent: Record<PortalRole, PortalContent> = {
  Recruiter: {
    summary:
      'Track candidate pipelines, shortlist progress, attendance confirmations, and recruiter response times in one premium dashboard.',
    metrics: [
      {
        label: 'Open job requests',
        value: '24',
        detail: 'Across 6 active event clients',
        icon: BriefcaseBusiness,
      },
      {
        label: 'Candidates in review',
        value: '186',
        detail: 'Profile screening in progress',
        icon: Users,
      },
      {
        label: 'Fill rate',
        value: '92%',
        detail: 'For current week staffing slots',
        icon: BarChart3,
      },
    ],
    requests: [
      { title: 'Guest Relation Executives', account: 'Summit Expo', city: 'Bengaluru', status: 'Shortlisting' },
      { title: 'Registration Desk Crew', account: 'Northstar Events', city: 'Mumbai', status: 'Interviewing' },
      { title: 'VIP Hospitality Hosts', account: 'Aureon Hotels', city: 'Hyderabad', status: 'Confirmed' },
    ],
    stages: [
      { label: 'Brief received', count: '24', width: '96%' },
      { label: 'Shortlisted', count: '18', width: '78%' },
      { label: 'Confirmed', count: '11', width: '58%' },
      { label: 'Deployed', count: '7', width: '42%' },
    ],
    notifications: [
      '10 candidates awaiting final confirmation',
      '3 urgent briefs need same-day outreach',
      '2 client scorecards updated in the last hour',
    ],
    actions: ['Upload candidate sheet', 'Share shortlist', 'Mark attendance', 'Request approvals'],
  },
  Vendor: {
    summary:
      'Monitor vendor assignments, staffing status, SLA health, and payout-related activity across all active staffing requests.',
    metrics: [
      {
        label: 'Assigned briefs',
        value: '14',
        detail: 'Multi-location event support',
        icon: LayoutDashboard,
      },
      {
        label: 'Staff ready',
        value: '128',
        detail: 'Profiles approved and verified',
        icon: BadgeCheck,
      },
      {
        label: 'On-time reporting',
        value: '97%',
        detail: 'Vendor compliance this month',
        icon: ShieldCheck,
      },
    ],
    requests: [
      { title: 'Concert Entry Management', account: 'City Convention', city: 'Chennai', status: 'Deployment Ready' },
      { title: 'Brand Ambassador Teams', account: 'BluePeak Brands', city: 'Delhi NCR', status: 'Roster Pending' },
      { title: 'Housekeeping Support', account: 'Premier Venues', city: 'Goa', status: 'Confirmed' },
    ],
    stages: [
      { label: 'Assigned', count: '14', width: '94%' },
      { label: 'Roster locked', count: '10', width: '74%' },
      { label: 'Transit ready', count: '8', width: '55%' },
      { label: 'On ground', count: '5', width: '36%' },
    ],
    notifications: [
      'Roster upload due for 2 campaigns',
      'Venue reporting sheet shared by operations',
      'Payout summary ready for review',
    ],
    actions: ['Upload roster', 'Download brief', 'Share invoices', 'Raise support ticket'],
  },
  Client: {
    summary:
      'Review staffing status, deployment health, analytics, and service notifications with real-time visibility before event day.',
    metrics: [
      {
        label: 'Active events',
        value: '9',
        detail: 'Across hospitality and brand programs',
        icon: CalendarRange,
      },
      {
        label: 'Confirmed staff',
        value: '342',
        detail: 'Mapped to current event calendars',
        icon: Users,
      },
      {
        label: 'Service score',
        value: '4.9/5',
        detail: 'Client satisfaction benchmark',
        icon: Star,
      },
    ],
    requests: [
      { title: 'Corporate Summit Staffing', account: 'Velocity Startups', city: 'Hyderabad', status: 'Live Tracking' },
      { title: 'Hotel Banquet Team', account: 'Aureon Hotels', city: 'Bengaluru', status: 'Confirmed' },
      { title: 'Promo Activation Crew', account: 'BluePeak Brands', city: 'Mumbai', status: 'In Progress' },
    ],
    stages: [
      { label: 'Requested', count: '12', width: '100%' },
      { label: 'Confirmed', count: '9', width: '76%' },
      { label: 'Supervised', count: '6', width: '52%' },
      { label: 'Closed', count: '4', width: '32%' },
    ],
    notifications: [
      'Deployment sheet shared for tomorrow’s conference',
      'Supervisor contact added for the hotel event',
      'Post-event feedback form ready for review',
    ],
    actions: ['Create new request', 'Download staffing plan', 'Review analytics', 'Message account manager'],
  },
}

const hireStaffSchema = z.object({
  eventType: z.string().min(1, 'Select an event type'),
  staffCount: z.number().min(1, 'Enter at least 1 staff member'),
  location: z.string().min(2, 'Enter the event location'),
  eventDate: z.string().min(1, 'Select an event date'),
  budget: z.string().min(1, 'Select a budget range'),
  skills: z.string().min(10, 'Describe the required skills or profile mix'),
  notes: z.string().optional(),
  company: z.string().min(2, 'Enter your company or organizer name'),
  contactName: z.string().min(2, 'Enter your full name'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().min(8, 'Enter a valid phone number'),
})

type HireStaffFormValues = z.infer<typeof hireStaffSchema>

const hireSteps: Array<{
  title: string
  description: string
  fields: FieldPath<HireStaffFormValues>[]
}> = [
  {
    title: 'Event basics',
    description: 'Tell us what the event looks like and when it happens.',
    fields: ['eventType', 'staffCount', 'location', 'eventDate'],
  },
  {
    title: 'Staffing scope',
    description: 'Define budget range, skill profile, and special notes.',
    fields: ['budget', 'skills', 'notes'],
  },
  {
    title: 'Contact details',
    description: 'Share your organizer details so we can respond quickly.',
    fields: ['company', 'contactName', 'email', 'phone'],
  },
]

const candidateSchema = z.object({
  fullName: z.string().min(2, 'Enter your full name'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().min(8, 'Enter a valid phone number'),
  category: z.string().min(1, 'Choose a staffing category'),
  location: z.string().min(2, 'Enter your preferred location'),
  availability: z.string().min(2, 'Tell us when you can work'),
  summary: z.string().min(20, 'Share a short summary of your event experience'),
  resume: z.any().optional(),
})

type CandidateFormValues = z.infer<typeof candidateSchema>

const contactSchema = z.object({
  name: z.string().min(2, 'Enter your name'),
  company: z.string().min(2, 'Enter your company or organization'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().min(8, 'Enter a valid phone number'),
  requirement: z.string().min(20, 'Tell us about your staffing requirement'),
})

type ContactFormValues = z.infer<typeof contactSchema>

const easing: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98]

const revealUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.6, ease: easing },
}

function SeoManager() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)

    const activeRoute = routes.find((route) => route.path === location.pathname) ?? routes[0]

    document.title = `${activeRoute.title} | TempEvent Staffing`

    const descriptionTag = document.querySelector('meta[name="description"]')
    if (descriptionTag) {
      descriptionTag.setAttribute('content', activeRoute.description)
    }
  }, [location.pathname])

  return null
}

function AnimatedCounter({ value, suffix = '', prefix = '' }: { value: number; suffix?: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement | null>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    if (!inView) {
      return
    }

    let frame = 0
    const totalFrames = 36
    const timer = window.setInterval(() => {
      frame += 1
      const progress = frame / totalFrames
      const eased = 1 - (1 - progress) ** 3
      setDisplayValue(Math.round(value * eased))

      if (frame >= totalFrames) {
        window.clearInterval(timer)
      }
    }, 30)

    return () => {
      window.clearInterval(timer)
    }
  }, [inView, value])

  return (
    <span ref={ref}>
      {prefix}
      {displayValue.toLocaleString()}
      {suffix}
    </span>
  )
}

function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
  inverted = false,
}: {
  eyebrow: string
  title: string
  description: string
  centered?: boolean
  inverted?: boolean
}) {
  return (
    <motion.div
      {...revealUp}
      className={centered ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}
    >
      <p className={`section-kicker ${inverted ? 'text-[var(--color-gold-soft)]' : ''}`}>{eyebrow}</p>
      <h2 className={`mt-4 font-display text-3xl font-semibold tracking-[-0.04em] sm:text-4xl ${inverted ? 'text-white' : 'text-[var(--color-navy-deep)]'}`}>
        {title}
      </h2>
      <p className={`mt-4 text-base leading-8 sm:text-lg ${inverted ? 'text-white/72' : 'text-slate-600'}`}>
        {description}
      </p>
    </motion.div>
  )
}

function PageHero({
  eyebrow,
  title,
  description,
  highlights,
}: {
  eyebrow: string
  title: string
  description: string
  highlights: string[]
}) {
  return (
    <section className="section-shell pb-12 pt-10 sm:pt-14">
      <motion.div {...revealUp} className="surface-panel overflow-hidden p-6 sm:p-8 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="section-kicker">{eyebrow}</p>
            <h1 className="mt-4 max-w-3xl font-display text-4xl font-semibold tracking-[-0.05em] text-[var(--color-navy-deep)] sm:text-5xl lg:text-6xl">
              {title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">{description}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link className="primary-cta" to="/hire-staff">
                Hire Staff Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link className="secondary-cta" to="/contact">
                Request Callback
              </Link>
            </div>
          </div>
          <div className="dark-panel p-6 sm:p-8">
            <p className="section-kicker text-[var(--color-gold-soft)]">Delivery advantages</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {highlights.map((item) => (
                <div key={item} className="rounded-[1.5rem] border border-white/12 bg-white/8 p-4 text-sm leading-7 text-white/78">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  )
}

function ServiceCard({ service, compact = false }: { service: ServiceItem; compact?: boolean }) {
  const Icon = service.icon
  const items = compact ? service.deliverables.slice(0, 3) : service.deliverables

  return (
    <motion.article
      {...revealUp}
      whileHover={{ y: -8 }}
      className="surface-card flex h-full flex-col p-6 sm:p-7"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-[1.35rem] bg-[linear-gradient(135deg,rgba(79,140,255,0.18),rgba(253,226,167,0.45))] text-[var(--color-navy-deep)]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-6 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--color-navy-deep)]">{service.title}</h3>
      <p className="mt-3 text-sm leading-7 text-slate-600">{service.description}</p>
      <ul className="mt-6 space-y-3 text-sm text-slate-600">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-electric)]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <Link className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-electric)]" to="/hire-staff">
        {service.cta}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </motion.article>
  )
}

function IndustryCard({
  title,
  description,
  icon: Icon,
  background,
}: {
  title: string
  description: string
  icon: LucideIcon
  background: string
}) {
  return (
    <motion.article
      {...revealUp}
      whileHover={{ y: -8 }}
      style={{ backgroundImage: background }}
      className="group relative overflow-hidden rounded-[2rem] p-6 text-white shadow-[0_34px_90px_-42px_rgba(24,48,84,0.4)]"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.22),transparent_38%)] opacity-80 transition duration-500 group-hover:opacity-100" />
      <div className="relative z-10 flex min-h-[240px] flex-col justify-between">
        <div className="flex h-14 w-14 items-center justify-center rounded-[1.4rem] border border-white/18 bg-white/10 backdrop-blur-sm">
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <h3 className="font-display text-2xl font-semibold tracking-[-0.03em]">{title}</h3>
          <p className="mt-3 text-sm leading-7 text-white/82">{description}</p>
        </div>
      </div>
    </motion.article>
  )
}

function ContactCard({
  title,
  value,
  note,
  icon: Icon,
}: {
  title: string
  value: string
  note: string
  icon: LucideIcon
}) {
  return (
    <motion.div {...revealUp} className="surface-card p-5 sm:p-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-[1.1rem] bg-[linear-gradient(135deg,rgba(79,140,255,0.16),rgba(253,226,167,0.32))] text-[var(--color-navy-deep)]">
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">{title}</p>
      <p className="mt-2 font-display text-xl font-semibold tracking-[-0.03em] text-[var(--color-navy-deep)]">{value}</p>
      <p className="mt-2 text-sm leading-7 text-slate-600">{note}</p>
    </motion.div>
  )
}

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null
  }

  return <p className="field-error">{message}</p>
}

function HomePage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(0)
  const heroVisual = visualStoryboards[0]
  const aboutVisual = visualStoryboards[1]
  const coverageVisual = visualStoryboards[2]

  return (
    <>
      <section className="section-shell grid gap-10 pb-16 pt-10 sm:pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <motion.div {...revealUp} className="space-y-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[rgba(79,140,255,0.18)] bg-white/80 px-4 py-2 text-sm font-semibold tracking-[0.18em] text-[var(--color-azure-soft)] uppercase backdrop-blur-md">
            Premium temporary event staffing solutions
          </span>
          <div className="space-y-4">
            <h1 className="max-w-4xl font-display text-5xl font-semibold tracking-[-0.05em] text-[var(--color-navy-deep)] sm:text-6xl lg:text-7xl">
              Professional Temporary Staffing for Every Event
            </h1>
            <p className="max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
              We provide trained, reliable, and professional temporary staff for corporate events, conferences, exhibitions, weddings, hospitality events, brand promotions, concerts, and large-scale gatherings.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link className="primary-cta" to="/hire-staff">
              Hire Staff Now
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link className="secondary-cta" to="/hire-staff">
              Request Staffing
            </Link>
            <Link className="secondary-cta" to="/careers">
              Become a Partner
            </Link>
          </div>
          <div className="flex flex-wrap gap-3">
            {audienceSegments.map((item) => (
              <span key={item} className="pill-chip">
                {item}
              </span>
            ))}
          </div>
        </motion.div>

        <motion.div {...revealUp} className="surface-panel overflow-hidden p-5 sm:p-6">
          <div className="illustration-shell illustration-shell--photo p-3 sm:p-4">
            <img
              src={heroVisual.image}
              alt={heroVisual.alt}
              className="illustration-image illustration-image--hero h-[23rem] object-cover sm:h-[27rem]"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-white/82 via-white/24 to-transparent" />
            <div className="illustration-note absolute inset-x-5 bottom-5 sm:inset-x-6 sm:bottom-6">
              <div className="flex items-center justify-between gap-4">
                <p className="section-kicker">Live staffing command desk</p>
                <span className="rounded-full border border-[rgba(79,140,255,0.18)] bg-[rgba(255,255,255,0.78)] px-3 py-1 text-xs font-semibold tracking-[0.18em] text-[var(--color-azure-soft)] uppercase">
                  24/7 response
                </span>
              </div>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-[-0.04em] text-[var(--color-navy-deep)] sm:text-3xl">
                Scale event teams fast without compromising guest experience.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600 sm:text-[0.95rem]">
                {heroVisual.description}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="surface-card p-5">
              <p className="text-xs font-semibold tracking-[0.18em] text-slate-400 uppercase">Coverage</p>
              <p className="mt-2 text-sm leading-7 text-slate-600">Corporate events, hospitality programs, activations, concerts, exhibitions, and public gatherings.</p>
            </div>
            <div className="surface-card p-5">
              <p className="text-xs font-semibold tracking-[0.18em] text-slate-400 uppercase">Support model</p>
              <p className="mt-2 text-sm leading-7 text-slate-600">Brief intake, staffing consultation, deployment, on-ground support, and post-event reporting.</p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {heroStats.map((stat) => (
              <div key={stat.label} className="surface-card p-5">
                <p className="font-display text-3xl font-semibold tracking-[-0.04em] text-[var(--color-navy-deep)]">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-2 text-sm leading-7 text-slate-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      <section className="section-shell pb-18">
        <div className="logo-marquee rounded-[1.8rem] border border-[rgba(79,140,255,0.12)] bg-white/68 px-4 py-5 backdrop-blur-sm sm:px-6">
          <div className="logo-track">
            {[...clientLogos, ...clientLogos].map((logo, index) => (
              <span key={`${logo}-${index}`} className="logo-pill">
                {logo}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="section-shell py-8">
        <SectionHeading
          eyebrow="Operations In Focus"
          title="Detailed visual proof of how the staffing experience is delivered"
          description="The strongest brand signal for this category is visible execution, so the landing page now shows the operating environment clients are actually buying."
        />
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
          <motion.article {...revealUp} className="surface-panel overflow-hidden p-4 sm:p-5">
            <div className="illustration-shell illustration-shell--photo p-3">
              <img
                src={aboutVisual.image}
                alt={aboutVisual.alt}
                className="illustration-image illustration-image--glide h-[21rem] object-cover sm:h-[25rem]"
                loading="lazy"
              />
            </div>
            <div className="mt-5 px-2 pb-2">
              <p className="section-kicker">{aboutVisual.title}</p>
              <h3 className="mt-3 font-display text-3xl font-semibold tracking-[-0.04em] text-[var(--color-navy-deep)]">
                Hospitality teams briefed for premium arrival moments.
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
                {aboutVisual.description}
              </p>
            </div>
          </motion.article>

          <div className="grid gap-6">
            <motion.article {...revealUp} className="surface-card overflow-hidden p-4 sm:p-5">
              <div className="illustration-shell illustration-shell--photo p-3">
                <img
                  src={coverageVisual.image}
                  alt={coverageVisual.alt}
                  className="illustration-image illustration-image--drift h-[14rem] object-cover sm:h-[16rem]"
                  loading="lazy"
                />
              </div>
              <div className="mt-5 px-2 pb-2">
                <p className="section-kicker">{coverageVisual.title}</p>
                <p className="mt-3 text-sm leading-7 text-slate-600">{coverageVisual.description}</p>
              </div>
            </motion.article>

            <motion.article {...revealUp} className="surface-card p-6 sm:p-7">
              <p className="section-kicker">Professional finish</p>
              <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--color-navy-deep)]">
                Less template-like, more operator-grade.
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Stronger imagery, clearer depth, and richer panels make the site feel closer to a serious staffing brand than a text-first brochure.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-[1.3rem] border border-[rgba(79,140,255,0.14)] bg-[rgba(79,140,255,0.06)] px-4 py-3 text-sm font-semibold text-[var(--color-navy)]">
                  Venue-ready visuals
                </div>
                <div className="rounded-[1.3rem] border border-[rgba(79,140,255,0.14)] bg-[rgba(242,184,75,0.1)] px-4 py-3 text-sm font-semibold text-[var(--color-navy)]">
                  Premium service cues
                </div>
              </div>
            </motion.article>
          </div>
        </div>
      </section>

      <section className="section-shell py-6">
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <SectionHeading
            eyebrow="About Us"
            title="Reliable Staffing Partner for Successful Events"
            description="We specialize in providing temporary staffing solutions for all kinds of events and business requirements. Our goal is to help event organizers, companies, hotels, and brands manage events smoothly with highly trained and experienced professionals."
          />

          <motion.div {...revealUp} className="surface-panel p-6 sm:p-8">
            <div className="illustration-shell illustration-shell--photo mb-6 p-3 sm:p-4">
              <img
                src={aboutVisual.image}
                alt={aboutVisual.alt}
                className="illustration-image illustration-image--glide h-[15rem] object-cover sm:h-[18rem]"
                loading="lazy"
              />
            </div>
            <div className="space-y-5 text-base leading-8 text-slate-600">
              <p>
                From front desk management to hospitality, promotions, technical support, and event operations, we deliver skilled manpower tailored to your event needs.
              </p>
              <p>
                Whether it is a one-day corporate seminar or a large multi-day exhibition, our staffing solutions are flexible, scalable, and cost-effective.
              </p>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="surface-card p-5">
                <p className="text-xs font-semibold tracking-[0.18em] text-slate-400 uppercase">Premium control</p>
                <p className="mt-2 text-sm leading-7 text-slate-600">Structured supervisors, attendance coordination, and event-ready briefing standards.</p>
              </div>
              <div className="surface-card p-5">
                <p className="text-xs font-semibold tracking-[0.18em] text-slate-400 uppercase">Flexible scale</p>
                <p className="mt-2 text-sm leading-7 text-slate-600">From intimate seminars to city-wide exhibitions, the workforce scales with your requirement.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="section-shell py-20">
        <SectionHeading
          eyebrow="Our Services"
          title="Specialized staffing lines for every part of event delivery"
          description="The service mix covers guest-facing roles, hospitality operations, technical crews, promotional activations, logistics, and short-term workforce needs."
          centered
        />
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {serviceCatalog.map((service) => (
            <ServiceCard key={service.title} service={service} compact />
          ))}
        </div>
      </section>

      <section className="section-shell pb-20">
        <motion.div {...revealUp} className="surface-panel p-6 sm:p-8 lg:p-10">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <SectionHeading
                eyebrow="Types of Events We Support"
                title="A staffing network prepared for every live event category"
                description="Support is available across corporate, hospitality, entertainment, academic, and public-event formats with the right role mix for each requirement."
              />
              <div className="mt-8 flex flex-wrap gap-3">
                {eventSupport.map((item) => (
                  <span key={item} className="pill-chip">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="illustration-shell illustration-shell--photo p-3 sm:p-4">
                <img
                  src={coverageVisual.image}
                  alt={coverageVisual.alt}
                  className="illustration-image illustration-image--drift h-[20rem] object-cover sm:h-[24rem]"
                  loading="lazy"
                />
                <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/70 via-white/20 to-transparent" />
                <div className="illustration-note absolute left-5 top-5 max-w-[14rem] sm:left-6 sm:top-6">
                  <p className="section-kicker">Multi-city response</p>
                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    One network coordinating venues, supervisors, transport windows, and reporting across event formats.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="bg-[var(--color-navy-deep)] py-20 text-white">
        <div className="section-shell">
          <SectionHeading
            eyebrow="Why Choose Us"
            title="The staffing model is built for reliability, speed, and service quality"
            description="Every deployment is designed to reduce operational gaps, protect guest experience, and give organizers confidence under event-day pressure."
            inverted
            centered
          />
          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {whyChooseUs.map((item) => {
              const Icon = item.icon

              return (
                <motion.div key={item.title} {...revealUp} className="rounded-[1.8rem] border border-white/10 bg-white/5 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-[1.1rem] bg-white/8 text-[var(--color-gold-soft)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.03em]">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-white/72">{item.description}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section-shell py-20">
        <SectionHeading
          eyebrow="How It Works"
          title="A clear four-step journey from request to event execution"
          description="The process is intentionally simple so staffing briefs move quickly, with clear consultation and controlled deployment from the start."
          centered
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-4">
          {howItWorks.map((step, index) => (
            <motion.div key={step.title} {...revealUp} className="surface-card p-6 sm:p-7">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--color-electric),var(--color-electric-soft))] text-sm font-semibold text-white">
                0{index + 1}
              </span>
              <h3 className="mt-6 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--color-navy-deep)]">{step.title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="section-shell pb-20">
        <SectionHeading
          eyebrow="Industries We Serve"
          title="Trusted across corporate, hospitality, startup, institutional, and public-sector event ecosystems"
          description="The workforce model is flexible enough for premium venues, brand activations, educational campuses, entertainment formats, and enterprise-led experiences."
          centered
        />
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {industriesServed.map((item) => {
            const Icon = item.icon

            return (
              <motion.div key={item.label} {...revealUp} className="surface-card flex items-start gap-4 p-6">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[1.1rem] bg-[linear-gradient(135deg,rgba(79,140,255,0.16),rgba(253,226,167,0.3))] text-[var(--color-navy-deep)]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold tracking-[-0.03em] text-[var(--color-navy-deep)]">{item.label}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">Event-ready staffing for this industry segment with scalable manpower and structured supervision.</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </section>

      <section className="section-shell pb-20">
        <SectionHeading
          eyebrow="Client Testimonials"
          title="Professional, responsive, and dependable under event-day pressure"
          description="The strongest proof of service quality comes from organizers who needed reliable delivery when timing, guest experience, and operations mattered most."
          centered
        />
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {testimonials.map((item) => (
            <motion.blockquote key={item.quote} {...revealUp} className="surface-card flex h-full flex-col p-6 sm:p-7">
              <div className="flex gap-1 text-[var(--color-gold)]">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-5 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--color-navy-deep)]">“{item.quote}”</p>
              <footer className="mt-6 text-sm font-medium text-slate-500">{item.role}</footer>
            </motion.blockquote>
          ))}
        </div>
      </section>

      <section className="section-shell pb-20">
        <motion.div {...revealUp} className="dark-panel overflow-hidden p-6 sm:p-8 lg:p-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="section-kicker text-[var(--color-gold-soft)]">Become a Staffing Partner</p>
              <h2 className="mt-4 max-w-3xl font-display text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
                Join our growing network of staffing professionals and vendors.
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-8 text-white/72">
                Opportunities are open for event coordinators, hospitality professionals, promoters, technical staff, security teams, and freelance event talent.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:max-w-md lg:justify-end">
              {partnershipRoles.map((role) => (
                <span key={role} className="rounded-full border border-white/12 bg-white/8 px-4 py-2 text-sm text-white/78">
                  {role}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link className="primary-cta" to="/careers">
              Become a Partner
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link className="secondary-cta border-white/20 bg-white/10 text-white hover:bg-white/14" to="/portal">
              Explore Partner Portal
            </Link>
          </div>
        </motion.div>
      </section>

      <section className="section-shell pb-20">
        <SectionHeading
          eyebrow="FAQ"
          title="Answers to the questions event teams ask before staffing goes live"
          description="This covers common questions about turnaround time, event types, staffing combinations, and partner support."
          centered
        />
        <div className="mx-auto mt-10 max-w-4xl space-y-4">
          {faqs.map((item, index) => {
            const isOpen = activeFaq === index

            return (
              <motion.div key={item.question} {...revealUp} className="surface-card overflow-hidden p-2">
                <button
                  type="button"
                  onClick={() => setActiveFaq(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 rounded-[1.4rem] px-4 py-4 text-left sm:px-5"
                >
                  <span className="font-display text-xl font-semibold tracking-[-0.03em] text-[var(--color-navy-deep)]">{item.question}</span>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-[var(--color-navy-deep)] transition ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: easing }}
                    >
                      <div className="px-4 pb-5 pt-1 text-sm leading-7 text-slate-600 sm:px-5">{item.answer}</div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>
      </section>

      <section className="section-shell pb-24">
        <div className="grid gap-6 lg:grid-cols-[1fr_0.95fr] lg:items-start">
          <motion.div {...revealUp} className="surface-panel p-6 sm:p-8">
            <p className="section-kicker">Contact Us</p>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.04em] text-[var(--color-navy-deep)] sm:text-4xl">
              Need temporary staffing for your upcoming event?
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
              Our team is ready to provide professional staffing solutions for events of all sizes.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link className="primary-cta" to="/contact">
                Hire Professional Event Staff Today
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                className="secondary-cta"
                href="https://api.whatsapp.com/send?text=I%20need%20temporary%20event%20staffing%20support"
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp Support
              </a>
            </div>
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-2">
            {contactCards.map((item) => (
              <ContactCard key={item.title} {...item} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title="Professional staffing lines for events, hospitality, promotions, technical operations, and flexible contract support"
        description="Each service line is built to cover a specific operational layer while still working as one coordinated event workforce plan."
        highlights={[
          'Specialized service teams by role and event format',
          'Fast deployment for urgent and large-scale requirements',
          'Guest-facing and backend operational support in one brief',
          'Integration-ready workflows for CRM and reporting systems',
        ]}
      />

      <section className="section-shell pb-20">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {serviceCatalog.map((service) => (
            <ServiceCard key={service.title} service={service} />
          ))}
        </div>
      </section>

      <section className="section-shell pb-24">
        <motion.div {...revealUp} className="dark-panel p-6 sm:p-8 lg:p-10">
          <SectionHeading
            eyebrow="Service Delivery Model"
            title="The workflow is built for speed, accountability, and event-day control"
            description="Every service line is supported by structured consultation, curated talent allocation, live supervision, and clear staffing visibility for the client team."
            inverted
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {[
              'Requirement review and staffing consultation',
              'Role mapping and profile selection',
              'Shift planning, attendance, and deployment control',
              'Live support, escalation handling, and reporting',
            ].map((item) => (
              <div key={item} className="rounded-[1.6rem] border border-white/10 bg-white/5 p-5 text-sm leading-7 text-white/76">
                {item}
              </div>
            ))}
          </div>
        </motion.div>
      </section>
    </>
  )
}

function IndustriesPage() {
  return (
    <>
      <PageHero
        eyebrow="Events & Industries"
        title="Attractive staffing support for premium event environments across every audience type"
        description="From corporate gatherings to hotel banquets and from college festivals to branded activations, each environment gets a role mix designed for guest flow, service quality, and operational control."
        highlights={[
          'Corporate events, conferences, and premium summits',
          'Weddings, hotel events, and hospitality-led occasions',
          'Concerts, exhibitions, sports events, and public gatherings',
          'College events, government programs, and brand promotions',
        ]}
      />

      <section className="section-shell pb-20">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {industrySpotlights.map((item) => (
            <IndustryCard key={item.title} {...item} />
          ))}
        </div>
      </section>

      <section className="section-shell pb-20">
        <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <motion.div {...revealUp} className="surface-panel p-6 sm:p-8">
            <SectionHeading
              eyebrow="Types of Events We Support"
              title="Coverage across every major event category"
              description="These are the event formats the staffing network is structured to support with reliable, trained, and role-specific manpower."
            />
            <div className="mt-8 flex flex-wrap gap-3">
              {eventSupport.map((item) => (
                <span key={item} className="pill-chip">
                  {item}
                </span>
              ))}
            </div>
          </motion.div>

          <motion.div {...revealUp} className="surface-panel p-6 sm:p-8">
            <SectionHeading
              eyebrow="Industries We Serve"
              title="Built for clients who run complex guest-facing operations"
              description="The operating model is ready for venues, organizers, institutions, and brands that need dependable temporary workforce support."
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {industriesServed.map((item) => {
                const Icon = item.icon

                return (
                  <div key={item.label} className="surface-card flex items-center gap-4 p-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[1rem] bg-[linear-gradient(135deg,rgba(79,140,255,0.18),rgba(253,226,167,0.35))] text-[var(--color-navy-deep)]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-medium text-[var(--color-navy)]">{item.label}</span>
                  </div>
                )
              })}
            </div>
          </motion.div>
        </div>
      </section>
    </>
  )
}

function HireStaffPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const [submitted, setSubmitted] = useState(false)

  const {
    control,
    register,
    handleSubmit,
    trigger,
    reset,
    formState: { errors },
  } = useForm<HireStaffFormValues>({
    resolver: zodResolver(hireStaffSchema),
    mode: 'onTouched',
    defaultValues: {
      eventType: '',
      staffCount: 10,
      location: '',
      eventDate: '',
      budget: '',
      skills: '',
      notes: '',
      company: '',
      contactName: '',
      email: '',
      phone: '',
    },
  })

  const values = useWatch({ control })
  const progress = ((currentStep + 1) / hireSteps.length) * 100

  const goNext = async () => {
    const isValid = await trigger(hireSteps[currentStep].fields)
    if (isValid) {
      setCurrentStep((step) => Math.min(step + 1, hireSteps.length - 1))
    }
  }

  const onSubmit = handleSubmit(() => {
    setSubmitted(true)
    setCurrentStep(0)
    reset({
      eventType: '',
      staffCount: 10,
      location: '',
      eventDate: '',
      budget: '',
      skills: '',
      notes: '',
      company: '',
      contactName: '',
      email: '',
      phone: '',
    })
  })

  return (
    <>
      <PageHero
        eyebrow="Hire Staff"
        title="Create a premium staffing request with the exact event details our team needs"
        description="Share the event type, staff volume, location, schedule, budget, skill mix, and contact information. The form is structured to make follow-up faster and more accurate."
        highlights={[
          'Multi-step staffing request with validation',
          'Sticky summary panel and quick WhatsApp connect',
          'Designed for CRM, Sheets, and API-ready integrations',
          'Ideal for urgent staffing briefs and multi-day events',
        ]}
      />

      <section className="section-shell pb-24">
        <div className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr]">
          <motion.section {...revealUp} className="surface-panel p-6 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="section-kicker">Staffing request form</p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.04em] text-[var(--color-navy-deep)]">
                  {hireSteps[currentStep].title}
                </h2>
                <p className="mt-2 text-sm leading-7 text-slate-600">{hireSteps[currentStep].description}</p>
              </div>
              <div className="rounded-full bg-[rgba(79,140,255,0.12)] px-4 py-2 text-sm font-semibold text-[var(--color-navy)]">
                Step {currentStep + 1} of {hireSteps.length}
              </div>
            </div>

            <div className="mt-6 h-2 rounded-full bg-[rgba(79,140,255,0.12)]">
              <div
                className="h-full rounded-full bg-[linear-gradient(135deg,var(--color-electric),var(--color-electric-soft))] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            {submitted ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 rounded-[1.8rem] border border-[rgba(79,140,255,0.18)] bg-[rgba(79,140,255,0.08)] p-6"
              >
                <p className="section-kicker">Request captured</p>
                <h3 className="mt-3 font-display text-3xl font-semibold tracking-[-0.04em] text-[var(--color-navy-deep)]">
                  Your staffing request is ready for follow-up.
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  The structure is now ready for CRM or Google Sheets integration. Replace the submit handler with your preferred API when you are ready to connect the backend.
                </p>
                <button type="button" onClick={() => setSubmitted(false)} className="primary-cta mt-6">
                  Submit another request
                </button>
              </motion.div>
            ) : (
              <form className="mt-8" onSubmit={onSubmit}>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.25, ease: easing }}
                    className="grid gap-5"
                  >
                    {currentStep === 0 ? (
                      <>
                        <label className="grid gap-2">
                          <span className="field-label">Event type</span>
                          <select className="field-input" {...register('eventType')}>
                            <option value="">Select event type</option>
                            {eventSupport.map((item) => (
                              <option key={item} value={item}>
                                {item}
                              </option>
                            ))}
                          </select>
                          <FieldError message={errors.eventType?.message} />
                        </label>

                        <div className="grid gap-5 sm:grid-cols-2">
                          <label className="grid gap-2">
                            <span className="field-label">Number of staff</span>
                            <input className="field-input" type="number" min={1} {...register('staffCount', { valueAsNumber: true })} />
                            <FieldError message={errors.staffCount?.message} />
                          </label>

                          <label className="grid gap-2">
                            <span className="field-label">Event date</span>
                            <input className="field-input" type="date" {...register('eventDate')} />
                            <FieldError message={errors.eventDate?.message} />
                          </label>
                        </div>

                        <label className="grid gap-2">
                          <span className="field-label">Event location</span>
                          <input className="field-input" placeholder="City, venue, or region" {...register('location')} />
                          <FieldError message={errors.location?.message} />
                        </label>
                      </>
                    ) : null}

                    {currentStep === 1 ? (
                      <>
                        <label className="grid gap-2">
                          <span className="field-label">Budget range</span>
                          <select className="field-input" {...register('budget')}>
                            <option value="">Select budget range</option>
                            <option value="Under 50k">Under 50k</option>
                            <option value="50k - 1L">50k - 1L</option>
                            <option value="1L - 3L">1L - 3L</option>
                            <option value="3L+">3L+</option>
                          </select>
                          <FieldError message={errors.budget?.message} />
                        </label>

                        <label className="grid gap-2">
                          <span className="field-label">Required skills</span>
                          <textarea
                            className="field-textarea"
                            placeholder="Example: registration staff with fluent English, hospitality leads, AV support, crowd management"
                            {...register('skills')}
                          />
                          <FieldError message={errors.skills?.message} />
                        </label>

                        <label className="grid gap-2">
                          <span className="field-label">Additional notes</span>
                          <textarea
                            className="field-textarea"
                            placeholder="Special dress code, reporting time, shift duration, VIP handling, backstage access, or venue notes"
                            {...register('notes')}
                          />
                          <FieldError message={errors.notes?.message} />
                        </label>
                      </>
                    ) : null}

                    {currentStep === 2 ? (
                      <>
                        <label className="grid gap-2">
                          <span className="field-label">Company / organizer name</span>
                          <input className="field-input" placeholder="Your company or event organization" {...register('company')} />
                          <FieldError message={errors.company?.message} />
                        </label>

                        <div className="grid gap-5 sm:grid-cols-2">
                          <label className="grid gap-2">
                            <span className="field-label">Contact name</span>
                            <input className="field-input" placeholder="Full name" {...register('contactName')} />
                            <FieldError message={errors.contactName?.message} />
                          </label>

                          <label className="grid gap-2">
                            <span className="field-label">Phone</span>
                            <input className="field-input" placeholder="Primary contact number" {...register('phone')} />
                            <FieldError message={errors.phone?.message} />
                          </label>
                        </div>

                        <label className="grid gap-2">
                          <span className="field-label">Email</span>
                          <input className="field-input" type="email" placeholder="name@company.com" {...register('email')} />
                          <FieldError message={errors.email?.message} />
                        </label>
                      </>
                    ) : null}
                  </motion.div>
                </AnimatePresence>

                <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-sm leading-7 text-slate-500">
                    {currentStep === 0 ? 'Need a faster route? Use WhatsApp quick connect from the sticky panel.' : 'Every step is validated before moving forward.'}
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {currentStep > 0 ? (
                      <button
                        type="button"
                        onClick={() => setCurrentStep((step) => Math.max(step - 1, 0))}
                        className="secondary-cta"
                      >
                        Back
                      </button>
                    ) : null}

                    {currentStep < hireSteps.length - 1 ? (
                      <button type="button" onClick={goNext} className="primary-cta">
                        Continue
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button type="submit" className="primary-cta">
                        Submit Request
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </form>
            )}
          </motion.section>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <motion.div {...revealUp} className="dark-panel p-6 sm:p-8">
              <p className="section-kicker text-[var(--color-gold-soft)]">Quick connect</p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.04em] text-white">
                Talk to the staffing desk right now.
              </h2>
              <p className="mt-3 text-sm leading-7 text-white/72">
                Use the floating CTA or message the team directly for urgent requirements, callback requests, and rapid staffing support.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a
                  className="primary-cta"
                  href="https://api.whatsapp.com/send?text=I%20need%20temporary%20event%20staffing%20support"
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Quick Connect
                </a>
                <Link className="secondary-cta border-white/20 bg-white/10 text-white hover:bg-white/14" to="/contact">
                  Request Callback
                </Link>
              </div>
            </motion.div>

            <motion.div {...revealUp} className="surface-card p-6">
              <p className="section-kicker">Request snapshot</p>
              <div className="mt-6 space-y-4 text-sm leading-7 text-slate-600">
                <div>
                  <p className="text-xs font-semibold tracking-[0.18em] text-slate-400 uppercase">Event type</p>
                  <p className="mt-1 font-medium text-[var(--color-navy)]">{values.eventType || 'Select an event type'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-[0.18em] text-slate-400 uppercase">Staff count</p>
                  <p className="mt-1 font-medium text-[var(--color-navy)]">{values.staffCount || 0} staff</p>
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-[0.18em] text-slate-400 uppercase">Location</p>
                  <p className="mt-1 font-medium text-[var(--color-navy)]">{values.location || 'Venue not added yet'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-[0.18em] text-slate-400 uppercase">Budget</p>
                  <p className="mt-1 font-medium text-[var(--color-navy)]">{values.budget || 'Choose a range'}</p>
                </div>
              </div>
            </motion.div>

            <motion.div {...revealUp} className="surface-card p-6">
              <p className="section-kicker">Integration ready</p>
              <div className="mt-5 flex flex-wrap gap-3">
                {['CRM Ready', 'Sheets Ready', 'API Friendly'].map((item) => (
                  <span key={item} className="pill-chip">
                    {item}
                  </span>
                ))}
              </div>
            </motion.div>
          </aside>
        </div>
      </section>
    </>
  )
}

function CareersPage() {
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [locationFilter, setLocationFilter] = useState('All')
  const [submitted, setSubmitted] = useState(false)
  const deferredSearch = useDeferredValue(search)

  const categories = ['All', ...new Set(jobBoard.map((job) => job.category))]
  const locations = ['All', ...new Set(jobBoard.map((job) => job.location))]

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<CandidateFormValues>({
    resolver: zodResolver(candidateSchema),
    mode: 'onTouched',
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      category: '',
      location: '',
      availability: '',
      summary: '',
      resume: undefined,
    },
  })

  const filteredJobs = jobBoard.filter((job) => {
    const searchText = deferredSearch.trim().toLowerCase()
    const matchesSearch =
      searchText.length === 0 ||
      `${job.title} ${job.category} ${job.location} ${job.summary}`.toLowerCase().includes(searchText)
    const matchesCategory = categoryFilter === 'All' || job.category === categoryFilter
    const matchesLocation = locationFilter === 'All' || job.location === locationFilter

    return matchesSearch && matchesCategory && matchesLocation
  })

  const onSubmit = handleSubmit(() => {
    setSubmitted(true)
    reset({
      fullName: '',
      email: '',
      phone: '',
      category: '',
      location: '',
      availability: '',
      summary: '',
      resume: undefined,
    })
  })

  const handleQuickApply = (job: (typeof jobBoard)[number]) => {
    setSubmitted(false)
    setValue('category', job.category)
    setValue('location', job.location)
    document.getElementById('candidate-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <PageHero
        eyebrow="Careers / Job Board"
        title="Modern job listings and candidate registration for flexible event staffing roles"
        description="Browse staffing roles by category and location, then submit your profile to join the event staffing network with resume upload support."
        highlights={[
          'Job filters by category and location',
          'Candidate registration form with resume upload',
          'Flexible gigs for event, hospitality, promo, and tech teams',
          'Clean application experience ready for ATS integration',
        ]}
      />

      <section className="section-shell pb-24">
        <div className="grid gap-8 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            <motion.div {...revealUp} className="surface-panel p-6 sm:p-8">
              <div className="grid gap-4 md:grid-cols-3">
                <label className="grid gap-2">
                  <span className="field-label">Search roles</span>
                  <input
                    className="field-input"
                    placeholder="Search title or keyword"
                    value={search}
                    onChange={(event) => {
                      const value = event.target.value
                      startTransition(() => {
                        setSearch(value)
                      })
                    }}
                  />
                </label>
                <label className="grid gap-2">
                  <span className="field-label">Category</span>
                  <select className="field-input" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-2">
                  <span className="field-label">Location</span>
                  <select className="field-input" value={locationFilter} onChange={(event) => setLocationFilter(event.target.value)}>
                    {locations.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <p className="mt-4 text-sm leading-7 text-slate-500">{filteredJobs.length} roles currently match your filters.</p>
            </motion.div>

            <div className="grid gap-5">
              {filteredJobs.map((job) => (
                <motion.article key={`${job.title}-${job.location}`} {...revealUp} className="surface-card p-6 sm:p-7">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="section-kicker">{job.category}</p>
                      <h2 className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--color-navy-deep)]">
                        {job.title}
                      </h2>
                    </div>
                    <span className="rounded-full bg-[rgba(79,140,255,0.12)] px-4 py-2 text-sm font-semibold text-[var(--color-navy)]">
                      {job.type}
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-500">
                    <span className="pill-chip">{job.location}</span>
                    <span className="pill-chip">Flexible staffing role</span>
                  </div>
                  <p className="mt-4 text-sm leading-7 text-slate-600">{job.summary}</p>
                  <button type="button" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-electric)]" onClick={() => handleQuickApply(job)}>
                    Apply now
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </motion.article>
              ))}
            </div>
          </div>

          <motion.section id="candidate-form" {...revealUp} className="surface-panel p-6 sm:p-8 xl:sticky xl:top-28 xl:self-start">
            <p className="section-kicker">Candidate registration</p>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.04em] text-[var(--color-navy-deep)]">
              Register for upcoming staffing opportunities.
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Share your experience, preferred category, location, and resume to join the active staffing network.
            </p>

            {submitted ? (
              <div className="mt-8 rounded-[1.8rem] border border-[rgba(79,140,255,0.18)] bg-[rgba(79,140,255,0.08)] p-6">
                <p className="section-kicker">Profile captured</p>
                <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--color-navy-deep)]">
                  Your registration is ready for recruiter review.
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Connect this form to your ATS, CRM, or staffing workflow to start receiving applications in production.
                </p>
                <button type="button" className="primary-cta mt-6" onClick={() => setSubmitted(false)}>
                  Register another candidate
                </button>
              </div>
            ) : (
              <form className="mt-8 grid gap-5" onSubmit={onSubmit}>
                <label className="grid gap-2">
                  <span className="field-label">Full name</span>
                  <input className="field-input" placeholder="Your full name" {...register('fullName')} />
                  <FieldError message={errors.fullName?.message} />
                </label>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="grid gap-2">
                    <span className="field-label">Email</span>
                    <input className="field-input" type="email" placeholder="name@email.com" {...register('email')} />
                    <FieldError message={errors.email?.message} />
                  </label>

                  <label className="grid gap-2">
                    <span className="field-label">Phone</span>
                    <input className="field-input" placeholder="Primary phone number" {...register('phone')} />
                    <FieldError message={errors.phone?.message} />
                  </label>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="grid gap-2">
                    <span className="field-label">Preferred category</span>
                    <select className="field-input" {...register('category')}>
                      <option value="">Select category</option>
                      {serviceCatalog.map((service) => (
                        <option key={service.title} value={service.title}>
                          {service.title}
                        </option>
                      ))}
                    </select>
                    <FieldError message={errors.category?.message} />
                  </label>

                  <label className="grid gap-2">
                    <span className="field-label">Preferred location</span>
                    <input className="field-input" placeholder="City or region" {...register('location')} />
                    <FieldError message={errors.location?.message} />
                  </label>
                </div>

                <label className="grid gap-2">
                  <span className="field-label">Availability</span>
                  <input className="field-input" placeholder="Weekends, full-time, shift-based, immediate join" {...register('availability')} />
                  <FieldError message={errors.availability?.message} />
                </label>

                <label className="grid gap-2">
                  <span className="field-label">Experience summary</span>
                  <textarea className="field-textarea" placeholder="Share your event, hospitality, promotion, technical, or logistics experience" {...register('summary')} />
                  <FieldError message={errors.summary?.message} />
                </label>

                <label className="grid gap-2">
                  <span className="field-label">Upload resume</span>
                  <div className="field-input flex items-center gap-3">
                    <Upload className="h-4 w-4 text-[var(--color-electric)]" />
                    <input className="w-full bg-transparent text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-[rgba(79,140,255,0.12)] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[var(--color-navy)]" type="file" accept=".pdf,.doc,.docx" {...register('resume')} />
                  </div>
                </label>

                <button type="submit" className="primary-cta mt-2">
                  Submit Profile
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </motion.section>
        </div>
      </section>
    </>
  )
}

function PortalPage() {
  const [activeRole, setActiveRole] = useState<PortalRole>('Recruiter')
  const activeContent = portalContent[activeRole]

  return (
    <>
      <PageHero
        eyebrow="Vendor / Recruiter Login"
        title="A clean enterprise dashboard for recruiters, vendors, and clients"
        description="The portal view is designed to give every stakeholder clear access to job requests, candidate tracking, staffing status, notifications, and analytics."
        highlights={[
          'Role-based dashboard views for recruiters, vendors, and clients',
          'Analytics cards, staffing status, and quick actions',
          'Operational visibility for live event requests and deployment health',
          'Ready to connect with secure auth, CRM, ATS, and reporting systems',
        ]}
      />

      <section className="section-shell pb-24">
        <div className="grid gap-8 xl:grid-cols-[0.92fr_1.08fr]">
          <motion.section {...revealUp} className="surface-panel p-6 sm:p-8">
            <p className="section-kicker">Secure access</p>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.04em] text-[var(--color-navy-deep)]">
              Role-based portal login design
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Select the dashboard perspective you want to preview. The login form is ready for SSO or secure authentication integration.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              {portalRoles.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setActiveRole(role)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${activeRole === role ? 'bg-[var(--color-electric)] text-white shadow-[0_16px_35px_-18px_rgba(79,140,255,0.8)]' : 'bg-[rgba(79,140,255,0.08)] text-[var(--color-navy)] hover:bg-[rgba(79,140,255,0.14)]'}`}
                >
                  {role}
                </button>
              ))}
            </div>

            <div className="mt-8 grid gap-5">
              <label className="grid gap-2">
                <span className="field-label">Work email</span>
                <input className="field-input" placeholder="name@company.com" />
              </label>
              <label className="grid gap-2">
                <span className="field-label">Password</span>
                <input className="field-input" type="password" placeholder="Enter password" />
              </label>
            </div>

            <button type="button" className="primary-cta mt-6 w-full justify-center">
              <LayoutDashboard className="h-4 w-4" />
              Secure Login
            </button>

            <div className="mt-8 rounded-[1.6rem] border border-[rgba(79,140,255,0.14)] bg-[rgba(79,140,255,0.06)] p-5 text-sm leading-7 text-slate-600">
              {activeContent.summary}
            </div>
          </motion.section>

          <div className="space-y-6">
            <div className="grid gap-5 md:grid-cols-3">
              {activeContent.metrics.map((metric) => {
                const Icon = metric.icon

                return (
                  <motion.div key={metric.label} {...revealUp} className="surface-card p-5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-[1rem] bg-[linear-gradient(135deg,rgba(79,140,255,0.16),rgba(253,226,167,0.32))] text-[var(--color-navy-deep)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className="mt-5 font-display text-3xl font-semibold tracking-[-0.04em] text-[var(--color-navy-deep)]">{metric.value}</p>
                    <p className="mt-2 text-sm font-semibold text-[var(--color-navy)]">{metric.label}</p>
                    <p className="mt-2 text-sm leading-7 text-slate-600">{metric.detail}</p>
                  </motion.div>
                )
              })}
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.06fr_0.94fr]">
              <motion.div {...revealUp} className="surface-panel p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="section-kicker">Job requests</p>
                    <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--color-navy-deep)]">
                      Active request tracker
                    </h3>
                  </div>
                  <span className="rounded-full bg-[rgba(79,140,255,0.12)] px-4 py-2 text-sm font-semibold text-[var(--color-navy)]">{activeRole} view</span>
                </div>

                <div className="mt-6 space-y-4">
                  {activeContent.requests.map((item) => (
                    <div key={`${item.title}-${item.account}`} className="surface-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-display text-xl font-semibold tracking-[-0.03em] text-[var(--color-navy-deep)]">{item.title}</p>
                        <p className="mt-1 text-sm text-slate-500">{item.account} • {item.city}</p>
                      </div>
                      <span className="rounded-full bg-[rgba(79,140,255,0.12)] px-4 py-2 text-sm font-semibold text-[var(--color-navy)]">
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div {...revealUp} className="dark-panel p-6 sm:p-8">
                <p className="section-kicker text-[var(--color-gold-soft)]">Staffing status</p>
                <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-white">
                  Pipeline visibility
                </h3>
                <div className="mt-6 space-y-4">
                  {activeContent.stages.map((stage) => (
                    <div key={stage.label}>
                      <div className="flex items-center justify-between text-sm text-white/74">
                        <span>{stage.label}</span>
                        <span>{stage.count}</span>
                      </div>
                      <div className="mt-2 h-2 rounded-full bg-white/10">
                        <div className="h-full rounded-full bg-[linear-gradient(135deg,var(--color-gold),var(--color-gold-soft))]" style={{ width: stage.width }} />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              <motion.div {...revealUp} className="surface-panel p-6 sm:p-8">
                <p className="section-kicker">Notifications</p>
                <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--color-navy-deep)]">Operational updates</h3>
                <div className="mt-6 space-y-4">
                  {activeContent.notifications.map((item) => (
                    <div key={item} className="surface-card flex gap-3 p-4">
                      <BellRing className="mt-1 h-4 w-4 shrink-0 text-[var(--color-electric)]" />
                      <p className="text-sm leading-7 text-slate-600">{item}</p>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div {...revealUp} className="surface-panel p-6 sm:p-8">
                <p className="section-kicker">Quick actions</p>
                <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--color-navy-deep)]">Move the workflow faster</h3>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {activeContent.actions.map((item) => (
                    <button key={item} type="button" className="surface-card flex items-center justify-between gap-3 p-4 text-left text-sm font-semibold text-[var(--color-navy)]">
                      <span>{item}</span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[var(--color-electric)]" />
                    </button>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="Reliable staffing partner for successful events with flexible, scalable, and cost-effective support"
        description="The business is built around trained manpower, premium operational discipline, and staffing plans that adapt to event size, format, and complexity."
        highlights={[
          'Guest-facing, hospitality, technical, and logistics expertise',
          'Flexible support for one-day briefs and multi-day programs',
          'Quality-led staffing network with structured supervision',
          'Enterprise-ready operations for high-visibility event environments',
        ]}
      />

      <section className="section-shell pb-20">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <motion.div {...revealUp} className="surface-panel p-6 sm:p-8">
            <h2 className="font-display text-3xl font-semibold tracking-[-0.04em] text-[var(--color-navy-deep)]">
              Reliable Staffing Partner for Successful Events
            </h2>
            <div className="mt-5 space-y-5 text-base leading-8 text-slate-600">
              <p>
                We specialize in providing temporary staffing solutions for all kinds of events and business requirements. Our goal is to help event organizers, companies, hotels, and brands manage events smoothly with highly trained and experienced professionals.
              </p>
              <p>
                From front desk management to hospitality, promotions, technical support, and event operations, we deliver skilled manpower tailored to your event needs.
              </p>
              <p>
                Whether it is a one-day corporate seminar or a large multi-day exhibition, our staffing solutions are flexible, scalable, and cost-effective.
              </p>
            </div>
          </motion.div>

          <div className="grid gap-5">
            {[
              {
                title: 'Vision',
                description: 'To become the trusted temporary staffing partner for event-led brands, venues, organizers, and institutions.',
                icon: Sparkles,
              },
              {
                title: 'Mission',
                description: 'To deliver trained, professional, and event-ready manpower that protects service quality and operational confidence.',
                icon: Target,
              },
              {
                title: 'Operating promise',
                description: 'Fast response, flexible workforce planning, dependable supervision, and premium delivery standards across every assignment.',
                icon: ShieldCheck,
              },
            ].map((item) => {
              const Icon = item.icon

              return (
                <motion.div key={item.title} {...revealUp} className="surface-card p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-[1.1rem] bg-[linear-gradient(135deg,rgba(79,140,255,0.16),rgba(253,226,167,0.32))] text-[var(--color-navy-deep)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--color-navy-deep)]">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section-shell pb-20">
        <SectionHeading
          eyebrow="Company Story Timeline"
          title="Built to solve staffing gaps in environments where service quality cannot slip"
          description="The story moves from urgent event support to a premium staffing platform with structured training, operating controls, and enterprise visibility."
          centered
        />
        <div className="mt-10 grid gap-6 lg:grid-cols-4">
          {storyTimeline.map((item) => (
            <motion.div key={item.step} {...revealUp} className="surface-card p-6 sm:p-7">
              <span className="text-sm font-semibold tracking-[0.18em] text-[var(--color-electric)] uppercase">{item.step}</span>
              <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--color-navy-deep)]">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="section-shell pb-20">
        <SectionHeading
          eyebrow="Team Structure"
          title="Operational leadership across planning, guest experience, and execution"
          description="The team model is designed so every staffing brief has ownership across planning, field supervision, hospitality, and technical logistics."
          centered
        />
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {teamProfiles.map((item) => {
            const Icon = item.icon

            return (
              <motion.div key={item.title} {...revealUp} className="surface-card p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-[1.1rem] bg-[linear-gradient(135deg,rgba(79,140,255,0.16),rgba(253,226,167,0.32))] text-[var(--color-navy-deep)]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--color-navy-deep)]">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
              </motion.div>
            )
          })}
        </div>
      </section>

      <section className="section-shell pb-24">
        <motion.div {...revealUp} className="dark-panel p-6 sm:p-8 lg:p-10">
          <SectionHeading
            eyebrow="Achievements"
            title="Event statistics that reinforce capability and scale"
            description="These high-level metrics position the brand as a professional temporary staffing partner for premium event operations."
            inverted
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {heroStats.map((stat) => (
              <div key={stat.label} className="rounded-[1.6rem] border border-white/10 bg-white/5 p-5">
                <p className="font-display text-3xl font-semibold tracking-[-0.04em] text-white">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-2 text-sm leading-7 text-white/72">{stat.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>
    </>
  )
}

function ContactPage() {
  const [submitted, setSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      company: '',
      email: '',
      phone: '',
      requirement: '',
    },
  })

  const onSubmit = handleSubmit(() => {
    setSubmitted(true)
    reset({ name: '', company: '', email: '', phone: '', requirement: '' })
  })

  return (
    <>
      <PageHero
        eyebrow="Contact Us"
        title="Need temporary staffing for your upcoming event?"
        description="Our team is ready to provide professional staffing solutions for events of all sizes, with quick support across planning, deployment, and partner coordination."
        highlights={[
          'Premium inquiry form for client and partner conversations',
          'Google Maps-ready location area for your office presence',
          'WhatsApp support and callback-friendly contact flow',
          'Business contact cards for quick trust and conversion',
        ]}
      />

      <section className="section-shell pb-24">
        <div className="grid gap-8 xl:grid-cols-[0.95fr_1.05fr]">
          <motion.section {...revealUp} className="surface-panel p-6 sm:p-8">
            <p className="section-kicker">Premium inquiry form</p>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.04em] text-[var(--color-navy-deep)]">
              Hire Professional Event Staff Today
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Share your requirement and the structure is ready to connect with your CRM, lead capture pipeline, or API workflow.
            </p>

            {submitted ? (
              <div className="mt-8 rounded-[1.8rem] border border-[rgba(79,140,255,0.18)] bg-[rgba(79,140,255,0.08)] p-6">
                <p className="section-kicker">Inquiry captured</p>
                <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--color-navy-deep)]">
                  Your contact request is ready for follow-up.
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Replace the submit handler with your preferred backend endpoint to route leads directly into your sales process.
                </p>
                <button type="button" className="primary-cta mt-6" onClick={() => setSubmitted(false)}>
                  Submit another inquiry
                </button>
              </div>
            ) : (
              <form className="mt-8 grid gap-5" onSubmit={onSubmit}>
                <label className="grid gap-2">
                  <span className="field-label">Name</span>
                  <input className="field-input" placeholder="Your name" {...register('name')} />
                  <FieldError message={errors.name?.message} />
                </label>

                <label className="grid gap-2">
                  <span className="field-label">Company / organization</span>
                  <input className="field-input" placeholder="Company or event organizer" {...register('company')} />
                  <FieldError message={errors.company?.message} />
                </label>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="grid gap-2">
                    <span className="field-label">Email</span>
                    <input className="field-input" type="email" placeholder="name@company.com" {...register('email')} />
                    <FieldError message={errors.email?.message} />
                  </label>
                  <label className="grid gap-2">
                    <span className="field-label">Phone</span>
                    <input className="field-input" placeholder="Contact number" {...register('phone')} />
                    <FieldError message={errors.phone?.message} />
                  </label>
                </div>

                <label className="grid gap-2">
                  <span className="field-label">Requirement details</span>
                  <textarea className="field-textarea" placeholder="Tell us about your event, expected headcount, city, timeline, and staffing mix" {...register('requirement')} />
                  <FieldError message={errors.requirement?.message} />
                </label>

                <div className="flex flex-wrap gap-4">
                  <button type="submit" className="primary-cta">
                    Send Inquiry
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <a
                    className="secondary-cta"
                    href="https://api.whatsapp.com/send?text=I%20need%20temporary%20event%20staffing%20support"
                    target="_blank"
                    rel="noreferrer"
                  >
                    WhatsApp Support
                  </a>
                </div>
              </form>
            )}
          </motion.section>

          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              {contactCards.map((item) => (
                <ContactCard key={item.title} {...item} />
              ))}
            </div>

            <motion.div {...revealUp} className="surface-panel overflow-hidden p-4 sm:p-5">
              <div className="flex items-center justify-between gap-4 px-3 pb-4 pt-2 sm:px-4">
                <div>
                  <p className="section-kicker">Google Maps integration</p>
                  <p className="mt-2 text-sm leading-7 text-slate-600">Replace the map query with your exact office coordinates or city address.</p>
                </div>
                <CircleHelp className="h-5 w-5 text-[var(--color-electric)]" />
              </div>
              <iframe
                className="map-frame"
                title="Office location map preview"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src="https://www.google.com/maps?q=India&output=embed"
              />
            </motion.div>
          </div>
        </div>
      </section>
    </>
  )
}

function FloatingActions() {
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-40 flex max-w-[300px] flex-col items-end gap-3">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: easing }}
        className="pointer-events-auto hidden rounded-[1.6rem] border border-[rgba(79,140,255,0.14)] bg-white/92 p-4 shadow-[0_22px_60px_-34px_rgba(79,140,255,0.38)] backdrop-blur-sm md:block"
      >
        <p className="text-sm font-semibold text-[var(--color-navy)]">Need a callback?</p>
        <p className="mt-1 text-sm leading-6 text-slate-600">Talk to the staffing team in minutes for urgent event requirements.</p>
      </motion.div>
      <div className="pointer-events-auto flex flex-col gap-3 sm:flex-row">
        <Link className="primary-cta shadow-[0_24px_60px_-30px_rgba(79,140,255,0.75)]" to="/hire-staff">
          Hire Staff Now
        </Link>
        <a
          className="secondary-cta border-[rgba(79,140,255,0.18)] bg-white/92 text-[var(--color-navy)] shadow-[0_20px_50px_-34px_rgba(79,140,255,0.38)]"
          href="https://api.whatsapp.com/send?text=I%20need%20temporary%20event%20staffing%20support"
          target="_blank"
          rel="noreferrer"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </a>
      </div>
    </div>
  )
}

function Footer() {
  return (
    <footer className="mt-8 bg-[var(--color-navy-deep)] text-white">
      <div className="section-shell grid gap-10 py-14 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--color-electric),var(--color-gold-soft))] font-display text-lg font-bold text-white shadow-[0_20px_45px_-22px_rgba(79,140,255,0.55)]">
              TE
            </span>
            <div>
              <strong className="block font-display text-lg font-semibold tracking-[-0.03em]">TempEvent</strong>
              <span className="block text-xs tracking-[0.24em] text-white/46 uppercase">Elite staffing network</span>
            </div>
          </div>
          <p className="mt-6 max-w-md text-sm leading-7 text-white/70">
            Premium temporary event staffing for corporate clients, hotels, organizers, startups, institutions, and staffing partners across multiple event categories.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {socialLinks.map((link) => (
              <a key={link.label} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/78 transition hover:bg-white/10" href={link.href} target="_blank" rel="noreferrer">
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <div>
          <p className="section-kicker text-[var(--color-gold-soft)]">Navigate</p>
          <div className="mt-5 grid gap-3">
            {routes.map((route) => (
              <Link key={route.path} className="text-sm text-white/72 transition hover:text-white" to={route.path}>
                {route.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <p className="section-kicker text-[var(--color-gold-soft)]">Contact</p>
          <div className="mt-5 space-y-4 text-sm leading-7 text-white/72">
            <p>Phone Number</p>
            <p>Email Address</p>
            <p>Office Location</p>
            <p>WhatsApp Support</p>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="section-shell flex flex-col gap-3 py-5 text-sm text-white/52 sm:flex-row sm:items-center sm:justify-between">
          <p>Temporary Event Staffing Solutions</p>
          <p>Designed for vendors, event organizers, clients, hotels, startups, and staffing partners.</p>
        </div>
      </div>
    </footer>
  )
}

function AppShell() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(143,194,255,0.34),_transparent_28%),radial-gradient(circle_at_82%_14%,_rgba(253,226,167,0.34),_transparent_18%),linear-gradient(180deg,#f7fbff_0%,#edf5ff_46%,#ffffff_100%)] text-slate-950">
      <SeoManager />

      <header className="sticky top-0 z-30 border-b border-[rgba(79,140,255,0.12)] bg-[rgba(255,255,255,0.82)] backdrop-blur-xl">
        <div className="section-shell flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
          <Link className="flex items-center gap-3 text-[var(--color-navy-deep)]" to="/">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--color-electric),var(--color-gold-soft))] font-display text-lg font-bold text-white shadow-[0_20px_45px_-22px_rgba(79,140,255,0.55)]">
              TE
            </span>
            <span>
              <strong className="block font-display text-lg font-semibold tracking-[-0.03em]">TempEvent</strong>
              <span className="block text-xs tracking-[0.24em] text-slate-500 uppercase">Elite staffing network</span>
            </span>
          </Link>

          <nav className="hidden-scrollbar flex gap-2 overflow-x-auto pb-1 md:pb-0">
            {routes.map((route) => (
              <NavLink
                key={route.path}
                to={route.path}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${isActive ? 'bg-[var(--color-electric)] text-white shadow-[0_16px_35px_-18px_rgba(79,140,255,0.8)]' : 'text-slate-600 hover:bg-white hover:text-[var(--color-navy-deep)]'}`
                }
              >
                {route.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/industries" element={<IndustriesPage />} />
        <Route path="/hire-staff" element={<HireStaffPage />} />
        <Route path="/careers" element={<CareersPage />} />
        <Route path="/portal" element={<PortalPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>

      <Footer />
      <FloatingActions />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}
