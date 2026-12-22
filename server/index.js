// Small API server. It exists so the fal.ai key never reaches the browser.
import 'dotenv/config'
import express from 'express'
import { fal } from '@fal-ai/client'
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { Readable } from 'node:stream'
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { timingSafeEqual, createHash, randomUUID } from 'node:crypto'

const PORT = process.env.PORT || 8787
// Strip spaces, line breaks and stray quotes that sneak in when a key is
// pasted into a dashboard; any of them makes the key an invalid header.
const KEY = (process.env.FAL_KEY || '').replace(/\s+/g, '').replace(/^["']|["']$/g, '')
const IMAGE_MODEL = process.env.IMAGE_MODEL || 'fal-ai/flux-pro/v1.1-ultra'
const VIDEO_MODEL = process.env.VIDEO_MODEL || 'fal-ai/kling-video/v2.5-turbo/pro/image-to-video'
// One very wide photo for a whole carousel, made at the strip's exact size.
const PANORAMA_MODEL = process.env.PANORAMA_MODEL || 'fal-ai/bytedance/seedream/v4/text-to-image'
// Cuts the subject out of a photo (transparent PNG) so headlines can sit behind people.
const CUTOUT_MODEL = process.env.CUTOUT_MODEL || 'fal-ai/bria/background/remove'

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
  cutout: Number(process.env.CUTOUT_COST || 0.018), // Bria RMBG 2.0, per image
  panorama: Number(process.env.PANORAMA_COST || 0.03), // Seedream 4, per image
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

// ---------- Errors ----------
// The browser never sees a raw error from fal or Node: those can contain the
// key (a bad key ends up inside the error text). The full detail is logged on
// the server, with the key blanked out, and the browser gets a plain message.
const redact = (text) => {
  let t = String(text ?? '')
  if (KEY) t = t.split(KEY).join('[hidden]')
  return t.replace(/fal_sk_[A-Za-z0-9_-]+/g, '[hidden]').replace(/Key\s+[A-Za-z0-9:_-]{16,}/g, 'Key [hidden]')
}
function logError(where, err) {
  console.error(`[${where}]`, redact(err?.stack || err?.message || err), err?.status ? `status ${err.status}` : '')
  if (err?.body) console.error(`[${where}] body`, redact(JSON.stringify(err.body)))
}
function publicError(err) {
  const status = err?.status
  if (status === 401 || status === 403) return 'The image service rejected the API key. Check FAL_KEY on the server.'
  if (status === 402) return 'The image service account is out of credit.'
  if (status === 422) return 'The image service could not use that description. Try wording it differently.'
  if (status === 429) return 'The image service is busy. Try again in a minute.'
  if (/header/i.test(String(err?.message))) return 'The API key on the server is not valid. Paste it again in the host settings, with no spaces or line breaks.'
  return 'Something went wrong while generating. Try again; nothing was charged.'
}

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
  // /files serves saved library media to <img> and <video> tags, which can't
  // send the password; the file names are random and can't be guessed.
  if (!PASSWORD || req.path === '/health' || req.path === '/media' || req.path.startsWith('/files/')) return next()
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

// ---------- Library and jobs ----------
// Each Generate click becomes one job per option. Jobs run here on the server,
// so they finish even if the page is closed, and every result is saved to the
// library (media files on disk, details in index.json) to download later.
const LIB_DIR = process.env.LIBRARY_DIR || join(dirname(USAGE_FILE), 'library')
const LIB_INDEX = join(LIB_DIR, 'index.json')
const LIB_MAX = Number(process.env.LIBRARY_MAX || 40) // oldest are removed past this
mkdirSync(LIB_DIR, { recursive: true })

let library = []
try {
  library = JSON.parse(readFileSync(LIB_INDEX, 'utf8'))
} catch {}
// Jobs that were running when the server stopped can't resume.
for (const e of library) {
  if (e.status === 'working') Object.assign(e, { status: 'ready', progress: '', error: 'Interrupted by a server restart. The photos that finished are kept.' })
}
const saveLibrary = () => writeFileSync(LIB_INDEX, JSON.stringify(library))
saveLibrary()

const fileOf = (src) => src?.startsWith('/api/files/') && join(LIB_DIR, src.slice('/api/files/'.length))
function removeEntry(e) {
  for (const src of [...(e.photos || []), e.cutout, ...(e.cutouts || []), ...(e.clips || [])]) {
    const f = fileOf(src)
    if (f && existsSync(f)) rmSync(f)
  }
  library = library.filter((x) => x !== e)
}
function prune() {
  const done = library.filter((e) => e.status !== 'working')
  while (library.length > LIB_MAX && done.length) removeEntry(done.pop()) // library is newest first
}

// Copy a generated file from fal to the disk, so it outlives fal's links.
async function keep(url, name) {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`download failed ${r.status}`)
  const type = r.headers.get('content-type') || ''
  const ext = type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : type.includes('mp4') || type.includes('video') ? 'mp4' : 'jpg'
  const file = `${name}.${ext}`
  await writeFile(join(LIB_DIR, file), Buffer.from(await r.arrayBuffer()))
  return `/api/files/${file}`
}

class OverBudget extends Error {}
async function paid(cost, fn) {
  if (!reserve(cost)) throw new OverBudget()
  try {
    return await fn()
  } catch (err) {
    refund(cost) // fal doesn't charge for failed calls
    throw err
  }
}

// The cover's part of a carousel panorama (the first slide), uploaded so the
// cutout model only has to handle that part at full detail.
async function coverCrop(url, slides) {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`download failed ${r.status}`)
  const img = sharp(Buffer.from(await r.arrayBuffer()))
  const { width, height } = await img.metadata()
  const png = await img.extract({ left: 0, top: 0, width: Math.round(width / slides), height }).png().toBuffer()
  return fal.storage.upload(new Blob([png], { type: 'image/png' }))
}

async function runJob(e, { prompts, aspect, layered, motions, panorama, directed }) {
  const set = (patch) => {
    Object.assign(e, patch)
    saveLibrary()
  }
  const n = prompts.length
  try {
    set({ progress: n > 1 ? `Creating photos (0 of ${n})…` : 'Creating photo…' })
    let made = 0
    const shots = await Promise.all(
      prompts.map((prompt, i) =>
        paid(panorama ? COST.panorama : COST.image, async () => {
          const r = panorama
            ? await fal.subscribe(PANORAMA_MODEL, {
                input: { prompt, image_size: { width: panorama.width, height: panorama.height }, num_images: 1, enable_safety_checker: true },
              })
            : await fal.subscribe(IMAGE_MODEL, { input: imageInput(prompt, aspect) })
          const url = r.data?.images?.[0]?.url
          if (!url) throw new Error('No image returned')
          const src = await keep(url, `${e.id}-p${i}`)
          e.photos[i] = src
          set({ photo: e.photos[0] || null, progress: n > 1 ? `Creating photos (${++made} of ${n})…` : 'Creating photo…' })
          return url
        }),
      ),
    )

    // Cut the person out so text can sit behind them: the first photo for
    // posts and carousels, every shot for photo-motion reels.
    if (layered) {
      set({ progress: 'Layering the text…' })
      const which = layered === 'all' ? shots.map((_, i) => i) : [0]
      e.cutouts = []
      await Promise.all(
        which.map(async (i) => {
          try {
            await paid(COST.cutout, async () => {
              const source = panorama ? await coverCrop(shots[0], panorama.slides) : shots[i]
              const r = await fal.subscribe(CUTOUT_MODEL, { input: { image_url: source } })
              const url = r.data?.image?.url
              if (!url) throw new Error('No cutout returned')
              const cut = await keep(url, i ? `${e.id}-cut${i}` : `${e.id}-cut`)
              e.cutouts[i] = cut
              if (i === 0) {
                // How much of the frame the person takes up (share of solid
                // pixels), so a post can step back if the photo came out too close.
                let fill = null
                try {
                  const { channels } = await sharp(fileOf(cut)).ensureAlpha().extractChannel(3).stats()
                  fill = Math.round((channels[0].mean / 255) * 100) / 100
                } catch {}
                set({ cutout: cut, fill })
              } else set({})
            })
          } catch (err) {
            if (err instanceof OverBudget) throw err
            logError('cutout', err) // the design still works without it
          }
        }),
      )
    }

    if (motions?.length) {
      let animated = 0
      set({ progress: `Animating clips (0 of ${n}), 1 to 3 min…` })
      const clips = await Promise.all(
        shots.map((imageUrl, i) =>
          paid(COST.clip, async () => {
            const r = await fal.subscribe(VIDEO_MODEL, {
              input: {
                prompt: motions[i] || motions[0],
                image_url: imageUrl,
                // directed reels: end on the next shot so the clips join into one take
                ...(directed && shots[i + 1] ? { tail_image_url: shots[i + 1] } : {}),
                duration: '5',
                negative_prompt: 'text, letters, watermark, blur, distortion, morphing face, warped hands, hard cut, jump cut',
              },
            })
            const url = r.data?.video?.url
            if (!url) throw new Error('No video returned')
            const src = await keep(url, `${e.id}-c${i}`)
            set({ progress: `Animating clips (${++animated} of ${n}), 1 to 3 min…` })
            return src
          }),
        ),
      )
      set({ clips })
    }
    set({ status: 'ready', progress: '', error: null })
  } catch (err) {
    if (!(err instanceof OverBudget)) logError('job', err)
    set({
      status: 'ready',
      progress: '',
      error:
        err instanceof OverBudget
          ? 'Monthly budget reached. It resets on the 1st. The photos that finished are kept.'
          : e.photos.some(Boolean)
            ? 'Some of this could not be made. What finished is kept, and only that was charged.'
            : publicError(err),
    })
  }
}

const FORMATS = new Set(['post', 'carousel', 'video'])
const text = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '')
const textList = (v, maxItems) => (Array.isArray(v) ? v.slice(0, maxItems).map((x) => text(x, 1500)).filter(Boolean) : [])

app.post('/api/jobs', (req, res) => {
  if (!requireKey(res)) return
  const b = req.body || {}
  if (!FORMATS.has(b.format)) return res.status(400).json({ error: 'Unknown format.' })
  const prompts = textList(b.prompts, 8)
  if (!prompts.length) return res.status(400).json({ error: 'Nothing to generate.' })
  const motions = b.format === 'video' && b.aiVideo ? textList(b.motions, 8) : []
  // A carousel is one panorama: slides x 1080 wide, 1350 tall.
  const slides = Math.min(8, Math.max(2, Number(b.slides) || 0))
  const panorama = b.format === 'carousel' && b.slides ? { slides, width: slides * 1080, height: 1350 } : null
  // Check the whole job fits the budget before starting any of it.
  const total = prompts.length * (panorama ? COST.panorama : COST.image) + (b.layered === 'all' ? prompts.length * COST.cutout : b.layered ? COST.cutout : 0) + motions.length * COST.clip
  if (current().spent + total > BUDGET + 1e-9) return overBudget(res)

  const e = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    status: 'working',
    progress: 'Starting…',
    error: null,
    format: b.format,
    ideaId: text(b.ideaId, 80),
    variant: text(b.variant, 40),
    brief: text(b.brief, 300),
    n: Number(b.n) || 0,
    seconds: Number(b.seconds) || 0,
    aiVideo: Boolean(b.aiVideo),
    headline: text(b.headline, 200),
    sub: text(b.sub, 300),
    caption: text(b.caption, 4000),
    word: text(b.word, 20),
    beats: textList(b.beats, 6).map((x) => x.slice(0, 120)),
    cutouts: [],
    photo: null,
    photos: [],
    cutout: null,
    clips: [],
    panorama: Boolean(panorama),
  }
  library.unshift(e)
  prune()
  saveLibrary()
  runJob(e, { prompts: panorama ? prompts.slice(0, 1) : prompts, aspect: text(b.aspect, 8) || '4:5', layered: b.layered === 'all' ? 'all' : Boolean(b.layered), motions, panorama, directed: Boolean(b.directed) && motions.length > 1 })
  res.json(e)
})

app.get('/api/library', (_req, res) => res.json({ items: library, usage: usageInfo() }))
app.get('/api/library/:id', (req, res) => {
  const e = library.find((x) => x.id === req.params.id)
  e ? res.json(e) : res.status(404).json({ error: 'Not found.' })
})
// Save text edits (headline, subheading, caption) so they're there next time.
app.patch('/api/library/:id', (req, res) => {
  const e = library.find((x) => x.id === req.params.id)
  if (!e) return res.status(404).json({ error: 'Not found.' })
  for (const [k, max] of [['headline', 200], ['sub', 300], ['caption', 4000]]) if (typeof req.body?.[k] === 'string') e[k] = req.body[k].slice(0, max)
  saveLibrary()
  res.json(e)
})
app.delete('/api/library/:id', (req, res) => {
  const e = library.find((x) => x.id === req.params.id)
  if (e && e.status !== 'working') {
    removeEntry(e)
    saveLibrary()
  }
  res.json({ ok: true })
})
app.get('/api/files/:name', (req, res) => {
  if (!/^[a-f0-9-]{36}-(p\d|cut\d?|c\d)\.(jpg|png|webp|mp4)$/.test(req.params.name)) return res.status(404).end()
  res.sendFile(req.params.name, { root: LIB_DIR, maxAge: '30d', immutable: true }, (err) => err && !res.headersSent && res.status(404).end())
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

// Anything uncaught still gets a plain message, never the error text.
app.use((err, req, res, next) => {
  logError('server', err)
  res.status(500).json({ error: 'Something went wrong. Try again.' })
})

app.listen(PORT, () => console.log(`API on http://localhost:${PORT} (fal key: ${KEY ? 'set' : 'missing'})`))
