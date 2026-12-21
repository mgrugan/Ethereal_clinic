// Small API server. It exists so the fal.ai key never reaches the browser.
import 'dotenv/config'
import express from 'express'
import { fal } from '@fal-ai/client'
import { fileURLToPath } from 'node:url'
import { Readable } from 'node:stream'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { timingSafeEqual, createHash } from 'node:crypto'

const PORT = process.env.PORT || 8787
const KEY = process.env.FAL_KEY
const IMAGE_MODEL = process.env.IMAGE_MODEL || 'fal-ai/flux-pro/v1.1-ultra'
const VIDEO_MODEL = process.env.VIDEO_MODEL || 'fal-ai/kling-video/v2.5-turbo/pro/image-to-video'

if (KEY) fal.config({ credentials: KEY })

// ---------- Monthly spending cap ----------
// Every paid call reserves its cost first. If it would take this month over
// the budget, the call is refused before anything is sent to fal.ai.
// Failed calls are refunded (fal does not charge for errors).
// Costs are fal.ai list prices; update them in .env if fal changes pricing.
const BUDGET = Number(process.env.BUDGET_USD || 50)
const COST = {
  image: Number(process.env.IMAGE_COST || 0.06), // FLUX 1.1 Pro Ultra, per image
  clip: Number(process.env.VIDEO_CLIP_COST || 0.35), // Kling 2.5 Turbo Pro, per 5 s clip
}
const USAGE_FILE = process.env.USAGE_FILE || 'data/usage.json'
const thisMonth = () => new Date().toISOString().slice(0, 7)

let usage = { month: thisMonth(), spent: 0 }
try {
  usage = JSON.parse(readFileSync(USAGE_FILE, 'utf8'))
} catch {}

function current() {
  if (usage.month !== thisMonth()) usage = { month: thisMonth(), spent: 0 }
  return usage
}
function save() {
  mkdirSync(dirname(USAGE_FILE), { recursive: true })
  writeFileSync(USAGE_FILE, JSON.stringify(usage))
}
const round = (n) => Math.round(n * 100) / 100
function reserve(amount) {
  const u = current()
  if (u.spent + amount > BUDGET + 1e-9) return false
  u.spent = round(u.spent + amount)
  save()
  return true
}
function refund(amount) {
  const u = current()
  u.spent = round(Math.max(0, u.spent - amount))
  save()
}
const usageInfo = () => ({ month: current().month, spent: current().spent, budget: BUDGET, costs: COST })
function overBudget(res) {
  const u = current()
  res.status(402).json({
    error: `Monthly budget reached ($${u.spent.toFixed(2)} of $${BUDGET} used). It resets on the 1st.`,
    usage: usageInfo(),
  })
}
const pendingVideos = new Map() // request id -> reserved cost, refunded if the job fails

const app = express()
// Render (and most hosts) put the app behind a proxy. Trust the first hop so
// req.ip is the visitor's address, not the proxy's, for the password lockout.
app.set('trust proxy', 1)
app.use(express.json({ limit: '20mb' }))

// ---------- Password ----------
// With APP_PASSWORD set, every request that costs money (or shows spend)
// needs the password, so someone who finds the URL cannot run up the bill.
// Repeated wrong guesses from one address are locked out for 15 minutes.
const PASSWORD = process.env.APP_PASSWORD || ''
const digest = (v) => createHash('sha256').update(String(v)).digest()
const failures = new Map() // ip -> { count, until }
app.use('/api', (req, res, next) => {
  if (!PASSWORD || req.path === '/health' || req.path === '/media') return next()
  const ip = req.ip
  const f = failures.get(ip)
  if (f && f.until > Date.now()) return res.status(429).json({ error: 'Too many wrong passwords. Try again in 15 minutes.' })
  if (timingSafeEqual(digest(req.get('x-app-password') || ''), digest(PASSWORD))) {
    failures.delete(ip)
    return next()
  }
  const count = (f?.count || 0) + 1
  failures.set(ip, { count, until: count >= 10 ? Date.now() + 15 * 60_000 : 0 })
  res.status(401).json({ error: 'Wrong password.', needsPassword: true })
})

app.get('/api/health', (_req, res) => {
  res.json({ fal: Boolean(KEY), locked: Boolean(PASSWORD) })
})

app.get('/api/usage', (_req, res) => {
  res.json(usageInfo())
})

function requireKey(res) {
  if (KEY) return true
  res.status(503).json({ error: 'FAL_KEY is not set. Add it to .env and restart.' })
  return false
}

// Models take size in different shapes. FLUX Ultra wants aspect_ratio and has
// a "raw" mode that looks far less processed; most others want image_size.
function imageInput(prompt, aspect) {
  if (IMAGE_MODEL.includes('ultra')) {
    return { prompt, aspect_ratio: aspect, raw: true, output_format: 'jpeg', num_images: 1 }
  }
  const sizes = { '4:5': { width: 1080, height: 1350 }, '9:16': { width: 1080, height: 1920 }, '16:9': { width: 1920, height: 1080 } }
  return { prompt, image_size: sizes[aspect] || sizes['4:5'], output_format: 'jpeg', num_images: 1 }
}

app.post('/api/image', async (req, res) => {
  if (!requireKey(res)) return
  if (!reserve(COST.image)) return overBudget(res)
  try {
    const { prompt, aspect = '4:5' } = req.body
    const result = await fal.subscribe(IMAGE_MODEL, { input: imageInput(prompt, aspect) })
    const url = result.data?.images?.[0]?.url
    if (!url) throw new Error('No image returned')
    res.json({ url, src: `/api/media?u=${encodeURIComponent(url)}`, usage: usageInfo() })
  } catch (err) {
    console.error(err)
    refund(COST.image)
    res.status(500).json({ error: err.body?.detail?.[0]?.msg || err.message })
  }
})

// Video takes a minute or more, so submit to the queue and let the app poll.
app.post('/api/video', async (req, res) => {
  if (!requireKey(res)) return
  if (!reserve(COST.clip)) return overBudget(res)
  try {
    const { prompt, imageUrl } = req.body
    const { request_id } = await fal.queue.submit(VIDEO_MODEL, {
      input: { prompt, image_url: imageUrl, duration: '5', negative_prompt: 'text, letters, watermark, blur, distortion, morphing face' },
    })
    pendingVideos.set(request_id, COST.clip)
    res.json({ id: request_id, usage: usageInfo() })
  } catch (err) {
    console.error(err)
    refund(COST.clip)
    res.status(500).json({ error: err.message })
  }
})

app.get('/api/video/:id', async (req, res) => {
  if (!requireKey(res)) return
  try {
    const { id } = req.params
    const status = await fal.queue.status(VIDEO_MODEL, { requestId: id })
    if (status.status !== 'COMPLETED') return res.json({ status: status.status })
    const result = await fal.queue.result(VIDEO_MODEL, { requestId: id })
    const url = result.data?.video?.url
    if (!url) throw new Error('No video returned')
    pendingVideos.delete(id)
    res.json({ status: 'COMPLETED', url, src: `/api/media?u=${encodeURIComponent(url)}` })
  } catch (err) {
    console.error(err)
    const cost = pendingVideos.get(req.params.id)
    if (cost) {
      pendingVideos.delete(req.params.id)
      refund(cost)
    }
    res.status(500).json({ error: err.message })
  }
})

// Same-origin proxy for generated media, so the browser can draw it to a
// canvas and export it without CORS errors. Only fal's own hosts are allowed.
app.get('/api/media', async (req, res) => {
  try {
    const u = new URL(req.query.u)
    if (u.protocol !== 'https:' || !/(^|\.)fal\.(media|run|ai)$/.test(u.hostname)) {
      return res.status(400).end()
    }
    const upstream = await fetch(u)
    if (!upstream.ok) return res.status(upstream.status).end()
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/octet-stream')
    res.setHeader('Cache-Control', 'public, max-age=86400')
    Readable.fromWeb(upstream.body).pipe(res)
  } catch {
    res.status(400).end()
  }
})

if (process.env.NODE_ENV === 'production') {
  const dist = fileURLToPath(new URL('../dist', import.meta.url))
  app.use(express.static(dist))
  app.get(/.*/, (_req, res) => res.sendFile('index.html', { root: dist }))
}

app.listen(PORT, () => console.log(`API on http://localhost:${PORT} (fal key: ${KEY ? 'set' : 'missing'})`))
