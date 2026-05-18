import { useEffect, useMemo, useState, type ChangeEvent, type ReactNode } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useAdminAuth } from '../lib/AdminAuthContext'
import { EmptyState, Modal, PageHeader, StatusPill } from './shared'

export type ColumnDef<T> = {
  key: string
  header: string
  render: (item: T) => ReactNode
  width?: string
}

export type FieldDef<T> = {
  key: keyof T & string
  label: string
  type?: 'text' | 'number' | 'date' | 'textarea' | 'select' | 'email' | 'checkbox' | 'tags'
  options?: string[]
  placeholder?: string
  rowHalf?: boolean
  defaultValue?: string | number | boolean | string[]
}

type ResourceApi<T extends { id: string }> = {
  list: (token: string) => Promise<{ items: T[]; total: number }>
  create?: (token: string, body: Partial<T>) => Promise<{ item: T }>
  update?: (token: string, id: string, body: Partial<T>) => Promise<{ item: T }>
  remove?: (token: string, id: string) => Promise<void>
}

export type ResourcePageProps<T extends { id: string }> = {
  title: string
  subtitle?: string
  api: ResourceApi<T>
  columns: ColumnDef<T>[]
  fields?: FieldDef<T>[]
  searchKeys?: Array<keyof T & string>
  statusKey?: keyof T & string
  statusOptions?: string[]
  noun?: string
  defaultValues?: Partial<T>
  /** When set, hides Create/Edit/Delete actions */
  readOnly?: boolean
  /** Optional row action override */
  rowActions?: (item: T, ctx: { refresh: () => void; token: string }) => ReactNode
  /** Optional toolbar extras */
  toolbarExtras?: ReactNode
}

function buildEmptyForm<T>(fields: FieldDef<T>[], item?: Partial<T>) {
  const out: Record<string, unknown> = {}
  for (const field of fields) {
    const existing = item ? (item as Record<string, unknown>)[field.key] : undefined
    if (existing !== undefined && existing !== null) {
      if (field.type === 'tags' && Array.isArray(existing)) {
        out[field.key] = (existing as string[]).join(', ')
      } else if (field.type === 'checkbox') {
        out[field.key] = Boolean(existing)
      } else {
        out[field.key] = String(existing)
      }
    } else if (field.defaultValue !== undefined) {
      out[field.key] = Array.isArray(field.defaultValue) ? field.defaultValue.join(', ') : field.defaultValue
    } else if (field.type === 'checkbox') {
      out[field.key] = false
    } else {
      out[field.key] = ''
    }
  }
  return out
}

function coerceField<T>(field: FieldDef<T>, raw: unknown) {
  if (field.type === 'number') return raw === '' || raw === null ? 0 : Number(raw)
  if (field.type === 'checkbox') return Boolean(raw)
  if (field.type === 'tags') {
    if (typeof raw !== 'string') return []
    return raw.split(',').map((s) => s.trim()).filter(Boolean)
  }
  return raw
}

export function ResourcePage<T extends { id: string }>(props: ResourcePageProps<T>) {
  const {
    title,
    subtitle,
    api,
    columns,
    fields = [],
    searchKeys = [],
    statusKey,
    statusOptions,
    noun = 'record',
    readOnly,
    rowActions,
    toolbarExtras,
  } = props

  const { token } = useAdminAuth()
  const [items, setItems] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<T | null>(null)
  const [formState, setFormState] = useState<Record<string, unknown>>({})
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const refresh = useMemo(
    () => async () => {
      if (!token) return
      setLoading(true)
      try {
        const data = await api.list(token)
        setItems(data.items)
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data')
      } finally {
        setLoading(false)
      }
    },
    [api, token],
  )

  useEffect(() => {
    void refresh()
  }, [refresh])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return items.filter((item) => {
      const record = item as unknown as Record<string, unknown>
      if (statusFilter !== 'all' && statusKey && record[statusKey] !== statusFilter) return false
      if (!term) return true
      if (searchKeys.length === 0) return true
      return searchKeys.some((key) => {
        const value = record[key]
        if (typeof value === 'string') return value.toLowerCase().includes(term)
        if (typeof value === 'number') return String(value).includes(term)
        if (Array.isArray(value)) return value.some((v) => typeof v === 'string' && v.toLowerCase().includes(term))
        return false
      })
    })
  }, [items, search, statusFilter, statusKey, searchKeys])

  function openCreate() {
    setEditing(null)
    setFormState(buildEmptyForm(fields, props.defaultValues))
    setFormError(null)
    setModalOpen(true)
  }

  function openEdit(item: T) {
    setEditing(item)
    setFormState(buildEmptyForm(fields, item))
    setFormError(null)
    setModalOpen(true)
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault()
    if (!token) return
    setSaving(true)
    setFormError(null)
    try {
      const body: Record<string, unknown> = {}
      for (const field of fields) {
        body[field.key] = coerceField(field, formState[field.key])
      }
      if (editing && api.update) {
        await api.update(token, editing.id, body as Partial<T>)
      } else if (!editing && api.create) {
        await api.create(token, body as Partial<T>)
      }
      setModalOpen(false)
      await refresh()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(item: T) {
    if (!token || !api.remove) return
    if (!window.confirm(`Delete this ${noun}? This action cannot be undone.`)) return
    try {
      await api.remove(token, item.id)
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed')
    }
  }

  const showActionsCol = !readOnly || rowActions

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          !readOnly && api.create ? (
            <button type="button" className="admin-btn admin-btn-primary" onClick={openCreate}>
              <Plus size={16} /> Add {noun}
            </button>
          ) : null
        }
      />

      <div className="admin-table-wrap">
        <div className="admin-table-toolbar">
          <div className="admin-search">
            <Search size={15} color="var(--admin-ink-muted)" />
            <input
              placeholder={`Search ${noun}…`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {statusKey && statusOptions ? (
              <select
                className="admin-filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All statuses</option>
                {statusOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            ) : null}
            {toolbarExtras}
          </div>
        </div>

        {error ? <div className="admin-table-empty" style={{ color: 'var(--admin-error)' }}>{error}</div> : null}

        {loading ? (
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="admin-skeleton" style={{ height: 40 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 16 }}>
            <EmptyState
              title={`No ${noun}s found`}
              description={items.length === 0 ? `Once data flows in, ${noun}s will appear here.` : 'Try a different filter or search term.'}
            />
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  {columns.map((col) => (
                    <th key={col.key} style={col.width ? { width: col.width } : undefined}>
                      {col.header}
                    </th>
                  ))}
                  {showActionsCol ? <th style={{ width: 120, textAlign: 'right' }}>Actions</th> : null}
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    {columns.map((col) => (
                      <td key={col.key}>{col.render(item)}</td>
                    ))}
                    {showActionsCol ? (
                      <td>
                        <div className="admin-table-actions">
                          {rowActions ? rowActions(item, { refresh, token: token ?? '' }) : null}
                          {!readOnly && api.update ? (
                            <button type="button" className="admin-icon-btn" onClick={() => openEdit(item)} aria-label={`Edit ${noun}`}>
                              <Pencil size={14} />
                            </button>
                          ) : null}
                          {!readOnly && api.remove ? (
                            <button type="button" className="admin-icon-btn" data-tone="danger" onClick={() => handleDelete(item)} aria-label={`Delete ${noun}`}>
                              <Trash2 size={14} />
                            </button>
                          ) : null}
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${noun}` : `Create ${noun}`}
        subtitle={editing ? 'Update the details below and save.' : 'Fill in the required details to add a new record.'}
        footer={
          <>
            <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="resource-form" className="admin-btn admin-btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : `Create ${noun}`}
            </button>
          </>
        }
      >
        <form id="resource-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {formError ? (
            <div className="admin-login-error">{formError}</div>
          ) : null}
          <FieldsRenderer fields={fields} state={formState} onChange={setFormState} />
        </form>
      </Modal>
    </div>
  )
}

function FieldsRenderer<T>({
  fields,
  state,
  onChange,
}: {
  fields: FieldDef<T>[]
  state: Record<string, unknown>
  onChange: (next: Record<string, unknown>) => void
}) {
  const update = (key: string, value: unknown) => onChange({ ...state, [key]: value })

  const rows: ReactNode[] = []
  let buffer: FieldDef<T>[] = []
  const flush = () => {
    if (buffer.length === 0) return
    rows.push(
      <div key={`row-${rows.length}`} className={buffer.length === 1 ? '' : 'admin-field-row'}>
        {buffer.map((field) => (
          <FieldControl key={field.key} field={field} value={state[field.key]} onChange={(v) => update(field.key, v)} />
        ))}
      </div>,
    )
    buffer = []
  }

  for (const field of fields) {
    if (field.rowHalf) {
      buffer.push(field)
      if (buffer.length === 2) flush()
    } else {
      flush()
      rows.push(<FieldControl key={field.key} field={field} value={state[field.key]} onChange={(v) => update(field.key, v)} />)
    }
  }
  flush()

  return <>{rows}</>
}

function FieldControl<T>({
  field,
  value,
  onChange,
}: {
  field: FieldDef<T>
  value: unknown
  onChange: (next: unknown) => void
}) {
  const handle = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (field.type === 'checkbox' && 'checked' in e.target) {
      onChange((e.target as HTMLInputElement).checked)
    } else {
      onChange(e.target.value)
    }
  }

  if (field.type === 'textarea') {
    return (
      <div className="admin-field">
        <label>{field.label}</label>
        <textarea value={(value as string) ?? ''} onChange={handle} placeholder={field.placeholder} />
      </div>
    )
  }

  if (field.type === 'select') {
    return (
      <div className="admin-field">
        <label>{field.label}</label>
        <select value={(value as string) ?? ''} onChange={handle}>
          <option value="">Select…</option>
          {(field.options ?? []).map((opt) => (
            <option key={opt} value={opt}>
              {opt.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      </div>
    )
  }

  if (field.type === 'checkbox') {
    return (
      <div className="admin-field">
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, textTransform: 'none', letterSpacing: 0 }}>
          <input type="checkbox" checked={Boolean(value)} onChange={handle} />
          {field.label}
        </label>
      </div>
    )
  }

  return (
    <div className="admin-field">
      <label>{field.label}</label>
      <input
        type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : field.type === 'email' ? 'email' : 'text'}
        value={(value as string) ?? ''}
        onChange={handle}
        placeholder={field.placeholder}
      />
    </div>
  )
}

export { StatusPill }
