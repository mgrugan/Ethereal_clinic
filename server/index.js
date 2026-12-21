// Small API server. It exists so the fal.ai key never reaches the browser.
import 'dotenv/config'
import express from 'express'
import { fal } from '@fal-ai/client'
import { fileURLToPath } from 'node:url'
import { Readable } from 'node:stream'

const PORT = process.env.PORT || 8787
const KEY = process.env.FAL_KEY
const IMAGE_MODEL = process.env.IMAGE_MODEL || 'fal-ai/flux-pro/v1.1-ultra'
const VIDEO_MODEL = process.env.VIDEO_MODEL || 'fal-ai/kling-video/v2.5-turbo/pro/image-to-video'

if (KEY) fal.config({ credentials: KEY })

const app = express()
app.use(express.json({ limit: '20mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ fal: Boolean(KEY), imageModel: IMAGE_MODEL, videoModel: VIDEO_MODEL })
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
  const sizes = { '4:5': { width: 1080, height: 1350 }, '9:16': { width: 1080, height: 1920 } }
  return { prompt, image_size: sizes[aspect] || sizes['4:5'], output_format: 'jpeg', num_images: 1 }
}

app.post('/api/image', async (req, res) => {
  if (!requireKey(res)) return
  try {
    const { prompt, aspect = '4:5' } = req.body
    const result = await fal.subscribe(IMAGE_MODEL, { input: imageInput(prompt, aspect) })
    const url = result.data?.images?.[0]?.url
    if (!url) throw new Error('No image returned')
    res.json({ url, src: `/api/media?u=${encodeURIComponent(url)}` })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.body?.detail?.[0]?.msg || err.message })
  }
})

// Video takes a minute or more, so submit to the queue and let the app poll.
app.post('/api/video', async (req, res) => {
  if (!requireKey(res)) return
  try {
    const { prompt, imageUrl } = req.body
    const { request_id } = await fal.queue.submit(VIDEO_MODEL, {
      input: { prompt, image_url: imageUrl, duration: '5', negative_prompt: 'text, letters, watermark, blur, distortion, morphing face' },
    })
    res.json({ id: request_id })
  } catch (err) {
    console.error(err)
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
    res.json({ status: 'COMPLETED', url, src: `/api/media?u=${encodeURIComponent(url)}` })
  } catch (err) {
    console.error(err)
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
