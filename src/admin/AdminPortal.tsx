import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminAuthProvider, useAdminAuth } from './lib/AdminAuthContext'
import { AdminLayout } from './components/AdminLayout'
import { AdminLoginPage } from './pages/AdminLoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { StaffingRequestsPage } from './pages/StaffingRequestsPage'
import { EventsPage } from './pages/EventsPage'
import { StaffPage } from './pages/StaffPage'
import { VendorsPage } from './pages/VendorsPage'
import { ClientsPage } from './pages/ClientsPage'
import { BudgetsPage } from './pages/BudgetsPage'
import { PaymentsPage } from './pages/PaymentsPage'
import { PayrollPage } from './pages/PayrollPage'
import { AttendancePage } from './pages/AttendancePage'
import { JobApplicationsPage } from './pages/JobApplicationsPage'
import { ReportsPage } from './pages/ReportsPage'
import { NotificationsPage } from './pages/NotificationsPage'
import { CMSPage } from './pages/CMSPage'
import { SettingsPage } from './pages/SettingsPage'
import './admin.css'

function AdminPortalInner() {
  const { token, status } = useAdminAuth()

  if (status === 'loading' && !token) {
    return (
      <div className="admin-login-shell">
        <div className="admin-skeleton" style={{ width: 280, height: 60 }} />
      </div>
    )
  }

  if (!token || status === 'unauthenticated' || status === 'error') {
    return <AdminLoginPage />
  }

  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="staffing-requests" element={<StaffingRequestsPage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="staff" element={<StaffPage />} />
        <Route path="vendors" element={<VendorsPage />} />
        <Route path="clients" element={<ClientsPage />} />
        <Route path="budgets" element={<BudgetsPage />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="payroll" element={<PayrollPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="job-applications" element={<JobApplicationsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="cms" element={<CMSPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>
    </Routes>
  )
}

export function AdminPortal() {
  return (
    <AdminAuthProvider>
      <AdminPortalInner />
    </AdminAuthProvider>
  )
}
