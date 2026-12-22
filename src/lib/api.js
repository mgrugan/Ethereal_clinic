const PASS_KEY = 'ethereal-studio-password'
export const getPassword = () => localStorage.getItem(PASS_KEY) || ''
export const setPassword = (p) => (p ? localStorage.setItem(PASS_KEY, p) : localStorage.removeItem(PASS_KEY))

async function call(path, opts = {}) {
  const res = await fetch(path, { ...opts, headers: { ...(opts.headers || {}), 'x-app-password': getPassword() } })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(body.error || `Request failed (${res.status})`), { status: res.status })
  return body
}

const post = (path, data) =>
  call(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })

// The GitHub Pages build has no server, so it always runs in preview mode.
export const getHealth = () =>
  import.meta.env.VITE_STATIC
    ? Promise.resolve({ fal: false, static: true })
    : call('/api/health').catch(() => ({ fal: false, offline: true }))
export const getUsage = () => call('/api/usage')
// Generation runs on the server as a job, so it finishes even if this page
// is closed. Every job is saved in the library.
export const startJob = (body) => post('/api/jobs', body)
export const getLibrary = () => call('/api/library')
export const getEntry = (id) => call(`/api/library/${id}`)
export const saveEntryText = (id, text) =>
  call(`/api/library/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(text) })
export const deleteEntry = (id) => call(`/api/library/${id}`, { method: 'DELETE' })
