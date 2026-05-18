import { useState } from 'react'
import { Globe, KeyRound, Mail, ShieldCheck, UserCog } from 'lucide-react'
import { PageHeader } from '../components/shared'
import { useAdminAuth } from '../lib/AdminAuthContext'
import { WHATSAPP_DISPLAY_NUMBER, WHATSAPP_ENABLED } from '../../lib/whatsapp'

export function SettingsPage() {
  const { user } = useAdminAuth()
  const [tab, setTab] = useState<'profile' | 'security' | 'integrations' | 'preferences'>('profile')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader title="Settings" subtitle="Manage your workspace profile, security and integrations." />

      <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ display: 'flex', borderBottom: '1px solid var(--admin-border)', overflowX: 'auto' }}>
          {[
            { id: 'profile', label: 'Profile', icon: UserCog },
            { id: 'security', label: 'Security', icon: ShieldCheck },
            { id: 'integrations', label: 'Integrations', icon: Globe },
            { id: 'preferences', label: 'Preferences', icon: Mail },
          ].map((item) => {
            const Icon = item.icon
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '14px 22px',
                  background: active ? 'var(--admin-surface-2)' : 'transparent',
                  border: 'none',
                  borderBottom: active ? '2px solid var(--admin-electric)' : '2px solid transparent',
                  color: active ? 'var(--admin-electric)' : 'var(--admin-ink-soft)',
                  fontSize: 13.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Icon size={16} /> {item.label}
              </button>
            )
          })}
        </div>

        <div style={{ padding: 24 }}>
          {tab === 'profile' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 560 }}>
              <div className="admin-field">
                <label>Full name</label>
                <input defaultValue={user?.name ?? ''} />
              </div>
              <div className="admin-field">
                <label>Email</label>
                <input defaultValue={user?.email ?? ''} disabled />
              </div>
              <div className="admin-field">
                <label>Role</label>
                <input defaultValue={user?.role ?? 'Super Admin'} disabled />
              </div>
              <div>
                <button type="button" className="admin-btn admin-btn-primary">Save profile</button>
              </div>
            </div>
          )}

          {tab === 'security' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 560 }}>
              <div className="admin-field">
                <label>Current password</label>
                <input type="password" />
              </div>
              <div className="admin-field">
                <label>New password</label>
                <input type="password" />
              </div>
              <div className="admin-field">
                <label>Two-factor authentication</label>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', border: '1px solid var(--admin-border)', borderRadius: 12 }}>
                  <span style={{ fontSize: 13 }}>Authenticator app + backup codes</span>
                  <button type="button" className="admin-btn admin-btn-secondary"><KeyRound size={14} /> Configure</button>
                </div>
              </div>
              <div>
                <button type="button" className="admin-btn admin-btn-primary">Update security</button>
              </div>
            </div>
          )}

          {tab === 'integrations' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <IntegrationRow name="Razorpay" status="connected" description="Process invoice payments and refunds." />
              <IntegrationRow name="Stripe" status="connected" description="Accept international card payments." />
              <IntegrationRow
                name="WhatsApp Business"
                status={WHATSAPP_ENABLED ? 'connected' : 'pending'}
                description={WHATSAPP_ENABLED ? `Live support and staffing notifications routed to ${WHATSAPP_DISPLAY_NUMBER}.` : 'Set VITE_WHATSAPP_NUMBER to enable live WhatsApp support and broadcasts.'}
              />
              <IntegrationRow name="SendGrid" status="connected" description="Transactional email delivery." />
            </div>
          )}

          {tab === 'preferences' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 560 }}>
              <div className="admin-field">
                <label>Default timezone</label>
                <select defaultValue="Asia/Kolkata">
                  <option>Asia/Kolkata</option>
                  <option>UTC</option>
                  <option>America/New_York</option>
                  <option>Europe/London</option>
                </select>
              </div>
              <div className="admin-field">
                <label>Email digests</label>
                <select defaultValue="daily">
                  <option value="daily">Daily summary</option>
                  <option value="weekly">Weekly summary</option>
                  <option value="off">Off</option>
                </select>
              </div>
              <div className="admin-field">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, textTransform: 'none', letterSpacing: 0 }}>
                  <input type="checkbox" defaultChecked /> Notify me on new staffing requests
                </label>
              </div>
              <div>
                <button type="button" className="admin-btn admin-btn-primary">Save preferences</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function IntegrationRow({ name, status, description }: { name: string; status: 'connected' | 'pending' | 'disabled'; description: string }) {
  return (
    <div className="admin-activity-item">
      <div className="admin-activity-icon">{name.charAt(0)}</div>
      <div style={{ flex: 1 }}>
        <strong>{name}</strong>
        <div className="admin-activity-meta">{description}</div>
      </div>
      <span className="admin-pill" data-tone={status === 'connected' ? 'success' : status === 'pending' ? 'warning' : 'neutral'}>
        {status}
      </span>
    </div>
  )
}
