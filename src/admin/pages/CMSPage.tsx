import { useEffect, useState } from 'react'
import { PageHeader } from '../components/shared'
import { useAdminAuth } from '../lib/AdminAuthContext'
import { activityLogsApi, contactRequestsApi, type ActivityLog, type AdminContact } from '../lib/adminApi'
import { formatDateTime } from '../components/shared'

const CMS_SECTIONS = [
  { id: 'hero', title: 'Homepage Hero', description: 'Hero headline, sub-headline and CTA copy.', value: 'Premier Event Staffing Network' },
  { id: 'about', title: 'About Section', description: 'Mission, vision and company story.', value: 'Crafting unforgettable experiences with a vetted talent network.' },
  { id: 'services', title: 'Services Listing', description: 'Showcase staffing capabilities and verticals.', value: '6 active service tiles.' },
  { id: 'testimonials', title: 'Testimonials', description: 'Client quotes and social proof.', value: '12 published testimonials.' },
  { id: 'careers', title: 'Careers Page', description: 'Career portal headline and open roles section.', value: 'Career portal live.' },
]

export function CMSPage() {
  const { token } = useAdminAuth()
  const [contacts, setContacts] = useState<AdminContact[]>([])
  const [activity, setActivity] = useState<ActivityLog[]>([])

  useEffect(() => {
    if (!token) return
    contactRequestsApi.list(token).then((data) => setContacts(data.items.slice(0, 6))).catch(() => undefined)
    activityLogsApi.list(token).then((data) => setActivity(data.items.slice(0, 10))).catch(() => undefined)
  }, [token])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader title="Content Management" subtitle="Manage website content sections, inbound contact inquiries and audit trail." />

      <div className="admin-grid-2">
        <div className="admin-card">
          <div className="admin-section-head">
            <div>
              <div className="admin-section-title">Website Content Sections</div>
              <div className="admin-section-subtitle">Editable content blocks across the public site</div>
            </div>
          </div>
          <div className="admin-activity">
            {CMS_SECTIONS.map((section) => (
              <div key={section.id} className="admin-activity-item">
                <div className="admin-activity-icon">{section.title.charAt(0)}</div>
                <div style={{ flex: 1 }}>
                  <strong>{section.title}</strong>
                  <div className="admin-activity-meta">{section.description}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--admin-ink-soft)', marginTop: 4 }}>{section.value}</div>
                </div>
                <button type="button" className="admin-btn admin-btn-secondary">Edit</button>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-card">
          <div className="admin-section-head">
            <div>
              <div className="admin-section-title">Contact Inquiries</div>
              <div className="admin-section-subtitle">Latest contact-form submissions</div>
            </div>
          </div>
          {contacts.length === 0 ? (
            <div className="admin-empty">No contact inquiries yet.</div>
          ) : (
            <div className="admin-activity">
              {contacts.map((c) => (
                <div key={c.id} className="admin-activity-item">
                  <div className="admin-activity-icon">{c.name.charAt(0)}</div>
                  <div style={{ flex: 1 }}>
                    <strong>{c.name} — {c.company}</strong>
                    <div className="admin-activity-meta">{c.email} · {c.phone}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--admin-ink-soft)', marginTop: 4 }}>{c.requirement.slice(0, 140)}{c.requirement.length > 140 ? '…' : ''}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-section-head">
          <div>
            <div className="admin-section-title">Activity Log</div>
            <div className="admin-section-subtitle">Audit trail of admin actions</div>
          </div>
        </div>
        {activity.length === 0 ? (
          <div className="admin-empty">No admin actions logged yet.</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>When</th>
                <th>Admin</th>
                <th>Action</th>
                <th>Entity</th>
              </tr>
            </thead>
            <tbody>
              {activity.map((log) => (
                <tr key={log.id}>
                  <td>{formatDateTime(log.createdAt)}</td>
                  <td>{log.adminEmail}</td>
                  <td>{log.action}</td>
                  <td style={{ color: 'var(--admin-ink-muted)' }}>{log.entity ?? '—'} {log.entityId ? `(${log.entityId.slice(-6)})` : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
