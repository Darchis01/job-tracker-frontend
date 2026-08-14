import { useEffect, useState } from 'react'
import { api } from './api'

const COLUMNS = [
  { key: 'applied', label: 'Applied' },
  { key: 'interviewing', label: 'Interviewing' },
  { key: 'offer', label: 'Offer' },
  { key: 'rejected', label: 'Rejected' },
]

const EMPTY_FORM = { company: '', role: '', link: '', date_applied: '', notes: '' }

export default function App() {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)

  async function load() {
    try {
      setError('')
      const data = await api.list()
      setApps(data.results ?? data)
    } catch (e) {
      setError('Could not reach the API. Is the backend running / VITE_API_URL set correctly?')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.company.trim() || !form.role.trim()) return
    setSubmitting(true)
    try {
      const created = await api.create({ ...form, date_applied: form.date_applied || null, status: 'applied' })
      setApps((prev) => [created, ...prev])
      setForm(EMPTY_FORM)
    } catch (e) {
      setError('Could not save that application. Check the API is running.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleStatusChange(id, status) {
    const prev = apps
    setApps((cur) => cur.map((a) => (a.id === id ? { ...a, status } : a)))
    try {
      await api.update(id, { status })
    } catch (e) {
      setApps(prev)
      setError('Could not update status.')
    }
  }

  async function handleDelete(id) {
    const prev = apps
    setApps((cur) => cur.filter((a) => a.id !== id))
    try {
      await api.remove(id)
    } catch (e) {
      setApps(prev)
      setError('Could not delete that entry.')
    }
  }

  return (
    <>
      <header className="app-header">
        <h1 className="mono">$ job-tracker --status</h1>
        <p>Track every application in one place — add, move between stages, delete when it's dead.</p>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-row">
          <input
            placeholder="Company"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            required
          />
          <input
            placeholder="Role"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            required
          />
          <input
            type="date"
            value={form.date_applied}
            onChange={(e) => setForm({ ...form, date_applied: e.target.value })}
          />
          <input
            placeholder="Link (optional)"
            value={form.link}
            onChange={(e) => setForm({ ...form, link: e.target.value })}
          />
        </div>
        <div className="form-row-2">
          <textarea
            placeholder="Notes (optional)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <div style={{ display: 'flex', alignItems: 'flex-start' }}>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'adding…' : '+ add application'}
            </button>
          </div>
        </div>
      </form>

      {loading ? (
        <p className="empty">loading…</p>
      ) : (
        <div className="board">
          {COLUMNS.map((col) => {
            const items = apps.filter((a) => a.status === col.key)
            return (
              <div className="column" key={col.key}>
                <p className="column-title">
                  <span>{col.label}</span>
                  <span>{items.length}</span>
                </p>
                {items.length === 0 && <p className="empty">nothing here</p>}
                {items.map((a) => (
                  <div className="card" key={a.id}>
                    <h3>{a.role}</h3>
                    <p className="company">{a.company}</p>
                    {a.date_applied && <p className="meta">applied {a.date_applied}</p>}
                    {a.notes && <p className="notes">{a.notes}</p>}
                    <div className="card-actions">
                      <select value={a.status} onChange={(e) => handleStatusChange(a.id, e.target.value)}>
                        {COLUMNS.map((c) => (
                          <option key={c.key} value={c.key}>{c.label}</option>
                        ))}
                      </select>
                      {a.link && (
                        <a className="icon-btn" href={a.link} target="_blank" rel="noreferrer">link↗</a>
                      )}
                      <button className="icon-btn" onClick={() => handleDelete(a.id)}>delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}
