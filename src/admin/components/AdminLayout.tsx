import { useMemo, useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Banknote,
  BarChart3,
  BellRing,
  BriefcaseBusiness,
  Building2,
  CalendarRange,
  ClipboardCheck,
  CreditCard,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  Truck,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { useAdminAuth } from '../lib/AdminAuthContext'
import { initials } from './shared'

type NavSection = {
  label: string
  items: Array<{ to: string; label: string; icon: LucideIcon }>
}

const NAV_SECTIONS: NavSection[] = [
  {
    label: 'Overview',
    items: [
      { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/admin/staffing-requests', label: 'Staffing Requests', icon: Inbox },
      { to: '/admin/events', label: 'Events', icon: CalendarRange },
    ],
  },
  {
    label: 'Network',
    items: [
      { to: '/admin/staff', label: 'Staff', icon: Users },
      { to: '/admin/vendors', label: 'Vendors', icon: Truck },
      { to: '/admin/clients', label: 'Clients', icon: Building2 },
    ],
  },
  {
    label: 'Finance',
    items: [
      { to: '/admin/budgets', label: 'Budgets', icon: Wallet },
      { to: '/admin/payments', label: 'Payments', icon: CreditCard },
      { to: '/admin/payroll', label: 'Payroll', icon: Banknote },
    ],
  },
  {
    label: 'Operations',
    items: [
      { to: '/admin/attendance', label: 'Attendance', icon: ClipboardCheck },
      { to: '/admin/job-applications', label: 'Job Applications', icon: BriefcaseBusiness },
      { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
      { to: '/admin/notifications', label: 'Notifications', icon: BellRing },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/admin/cms', label: 'CMS', icon: FileText },
      { to: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
]

export function AdminLayout() {
  const { user, logout } = useAdminAuth()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const activePage = useMemo(() => {
    for (const section of NAV_SECTIONS) {
      const match = section.items.find((item) => location.pathname.startsWith(item.to))
      if (match) return { ...match, section: section.label }
    }
    return { label: 'Admin Portal', section: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard }
  }, [location.pathname])

  return (
    <div className="admin-shell">
      <div className="admin-layout" data-collapsed={collapsed ? 'true' : 'false'}>
        {mobileOpen ? <div className="admin-mobile-overlay" onClick={() => setMobileOpen(false)} /> : null}
        <aside className="admin-sidebar" data-open={mobileOpen ? 'true' : 'false'}>
          <Link to="/admin/dashboard" className="admin-brand" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none' }}>
            <div className="admin-brand-mark">E</div>
            <div className="admin-brand-text">
              <div className="admin-brand-title">Elite Staffing</div>
              <div className="admin-brand-sub">Network Admin</div>
            </div>
          </Link>
          <nav className="admin-nav">
            {NAV_SECTIONS.map((section) => (
              <div key={section.label} className="admin-nav-group">
                <div className="admin-nav-label">{section.label}</div>
                {section.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="admin-nav-link"
                    end={false}
                  >
                    {({ isActive }) => (
                      <span data-active={isActive ? 'true' : 'false'} style={{ display: 'contents' }}>
                        <NavInner icon={item.icon} label={item.label} active={isActive} />
                      </span>
                    )}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>
          <div className="admin-sidebar-footer">
            <button type="button" onClick={logout}>
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </aside>
        <div className="admin-main">
          <header className="admin-topbar">
            <div className="admin-topbar-left">
              <button
                type="button"
                className="admin-icon-button admin-mobile-toggle"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle menu"
              >
                <Menu size={18} />
              </button>
              <button
                type="button"
                className="admin-icon-button"
                onClick={() => setCollapsed((v) => !v)}
                aria-label="Toggle sidebar"
                style={{ display: 'inline-grid' }}
              >
                <Menu size={18} />
              </button>
              <div>
                <div className="admin-topbar-breadcrumb">{activePage.section}</div>
                <div className="admin-topbar-page-title">{activePage.label}</div>
              </div>
            </div>
            <div className="admin-topbar-right">
              <div className="admin-search" style={{ width: 320 }}>
                <Search size={16} color="var(--admin-ink-muted)" />
                <input placeholder="Search events, staff, invoices…" />
              </div>
              <button type="button" className="admin-icon-button" aria-label="Notifications">
                <BellRing size={18} />
                <span className="admin-notif-dot" />
              </button>
              <div className="admin-user-chip">
                <div className="admin-user-avatar">{initials(user?.name ?? 'Admin User')}</div>
                <div className="admin-user-text">
                  <div className="admin-user-name">{user?.name ?? 'Admin'}</div>
                  <div className="admin-user-role">{user?.role ?? 'Super Admin'}</div>
                </div>
              </div>
            </div>
          </header>
          <main className="admin-content">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}

function NavInner({ icon: Icon, label, active }: { icon: LucideIcon; label: string; active: boolean }) {
  return (
    <div
      data-active={active ? 'true' : 'false'}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        width: '100%',
        padding: '10px 12px',
        borderRadius: 12,
        background: active
          ? 'linear-gradient(135deg, rgba(37, 99, 235, 0.32), rgba(245, 158, 11, 0.18))'
          : 'transparent',
        color: active ? 'white' : 'rgba(226, 232, 240, 0.85)',
        boxShadow: active ? 'inset 0 0 0 1px rgba(255, 255, 255, 0.08)' : 'none',
        marginLeft: -12,
        fontWeight: 500,
        fontSize: 13.5,
      }}
    >
      <Icon size={18} />
      <span>{label}</span>
    </div>
  )
}

export function PageShell({ children }: { children: ReactNode }) {
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>{children}</div>
}
