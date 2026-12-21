async function call(path, opts) {
  const res = await fetch(path, opts)
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`)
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
