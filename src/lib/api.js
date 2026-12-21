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
export const generateImage = (prompt, aspect) => post('/api/image', { prompt, aspect })

export async function generateVideo(prompt, imageUrl, onStatus) {
  const { id } = await post('/api/video', { prompt, imageUrl })
  for (;;) {
    await new Promise((r) => setTimeout(r, 5000))
    const s = await call(`/api/video/${id}`)
    onStatus?.(s.status)
    if (s.status === 'COMPLETED') return s
  }
}
