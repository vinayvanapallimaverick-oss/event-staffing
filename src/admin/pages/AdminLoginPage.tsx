import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { Activity, BarChart3, Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react'
import { useAdminAuth } from '../lib/AdminAuthContext'

const FEATURES = [
  { icon: ShieldCheck, label: 'SOC 2-aligned access control' },
  { icon: BarChart3, label: 'Live revenue & utilization analytics' },
  { icon: Activity, label: 'Real-time event operations console' },
  { icon: Sparkles, label: 'AI-assisted staffing intelligence' },
]

export function AdminLoginPage() {
  const { login, status, errorMessage, clearError } = useAdminAuth()
  const [email, setEmail] = useState('admin@elitestaffingnetwork.in')
  const [password, setPassword] = useState('Admin@12345')
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    try {
      await login(email, password)
    } catch {
      /* handled via context */
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="admin-login-shell">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="admin-login-card"
      >
        <div className="admin-login-info">
          <div>
            <div className="admin-brand" style={{ borderBottom: 'none', padding: 0 }}>
              <div className="admin-brand-mark">E</div>
              <div className="admin-brand-text">
                <div className="admin-brand-title">Elite Staffing Network</div>
                <div className="admin-brand-sub">Super Admin Console</div>
              </div>
            </div>
            <div className="admin-login-eyebrow" style={{ marginTop: 24 }}>Enterprise SaaS Console</div>
            <div className="admin-login-title">
              The operations <em>command centre</em><br />for India&apos;s premier event staffing network.
            </div>
            <p className="admin-login-pitch">
              Orchestrate clients, vendors, staffing rosters, payroll, attendance and finance from one premium dashboard
              engineered for high-velocity event teams.
            </p>
          </div>
          <div className="admin-login-features">
            {FEATURES.map((feature) => (
              <div key={feature.label} className="admin-login-feature">
                <feature.icon size={18} />
                <span>{feature.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-login-form-wrap">
          <div>
            <div className="admin-login-form-title">Sign in to your workspace</div>
            <div className="admin-login-form-hint">Use your Super Admin credentials to continue.</div>
          </div>

          {errorMessage ? (
            <div className="admin-login-error" role="alert">
              {errorMessage}
            </div>
          ) : null}

          <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }} onChange={clearError}>
            <div className="admin-field">
              <label>Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--admin-ink-muted)' }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  style={{ paddingLeft: 34 }}
                />
              </div>
            </div>
            <div className="admin-field">
              <label>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--admin-ink-muted)' }} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  style={{ paddingLeft: 34 }}
                />
              </div>
            </div>
            <div className="admin-login-meta">
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--admin-ink-soft)' }}>
                <input type="checkbox" defaultChecked /> Stay signed in
              </label>
              <button type="button" className="admin-btn admin-btn-ghost" style={{ padding: '4px 8px', fontSize: 12 }}>
                Forgot password?
              </button>
            </div>
            <button
              type="submit"
              className="admin-btn admin-btn-primary"
              disabled={submitting || status === 'loading'}
              style={{ justifyContent: 'center', padding: '12px 16px', fontSize: 14 }}
            >
              {submitting || status === 'loading' ? 'Authenticating…' : 'Sign in to Admin Portal'}
            </button>
          </form>
          <div className="admin-login-helper">
            Demo credentials prefilled — <strong>admin@elitestaffingnetwork.in</strong> / <strong>Admin@12345</strong>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
