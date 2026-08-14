const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`API error ${res.status}: ${text}`)
  }
  if (res.status === 204) return null
  return res.json()
}

export const api = {
  list: () => request('/api/applications/'),
  create: (data) => request('/api/applications/', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/api/applications/${id}/`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: (id) => request(`/api/applications/${id}/`, { method: 'DELETE' }),
}
