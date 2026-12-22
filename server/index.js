// Small API server. It exists so the fal.ai key never reaches the browser.
import 'dotenv/config'
import express from 'express'
import { fal } from '@fal-ai/client'
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { Readable } from 'node:stream'
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { timingSafeEqual, createHash, randomUUID } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import ffmpegPath from 'ffmpeg-static'

const PORT = process.env.PORT || 8787
// Strip spaces, line breaks and stray quotes that sneak in when a key is
// pasted into a dashboard; any of them makes the key an invalid header.
const KEY = (process.env.FAL_KEY || '').replace(/\s+/g, '').replace(/^["']|["']$/g, '')
const IMAGE_MODEL = process.env.IMAGE_MODEL || 'fal-ai/flux-pro/v1.1-ultra'
const VIDEO_MODEL = process.env.VIDEO_MODEL || 'fal-ai/kling-video/v2.5-turbo/pro/image-to-video'
// Reels that start with no photo: the video model makes the scene itself
// from the description. Later parts still continue from the last frame.
const TEXT_VIDEO_MODEL = process.env.TEXT_VIDEO_MODEL || 'fal-ai/kling-video/v2.5-turbo/pro/text-to-video'
// One very wide photo for a whole carousel, made at the strip's exact size.
const PANORAMA_MODEL = process.env.PANORAMA_MODEL || 'fal-ai/bytedance/seedream/v4/text-to-image'
// Cuts the subject out of a photo (transparent PNG) so headlines can sit behind people.
const CUTOUT_MODEL = process.env.CUTOUT_MODEL || 'fal-ai/bria/background/remove'
// Makes a photo around a reference image (the real Epionce product photo), so
// the bottle, tube or jar in the picture is the clinic's actual product.
const EDIT_MODEL = process.env.EDIT_MODEL || 'fal-ai/bytedance/seedream/v4/edit'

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
  edit: Number(process.env.EDIT_COST || 0.03), // Seedream 4 edit, per image with a product reference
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
    return { prompt, aspect_ratio: aspect, raw: true, output_format: 'jpeg', num_images: 1, safety_tolerance: '5' }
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


// ---------- Product references ----------
// The product photos ship with the site (public/products). Each is uploaded
// to fal once and the link reused.
const PRODUCT_DIRS = [fileURLToPath(new URL('../dist/products', import.meta.url)), fileURLToPath(new URL('../public/products', import.meta.url))]
const productLinks = new Map()
async function productRef(slug) {
  if (!/^[a-z0-9-]{3,60}$/.test(slug || '')) return null
  if (productLinks.has(slug)) return productLinks.get(slug)
  const file = PRODUCT_DIRS.map((d) => join(d, `${slug}.png`)).find((f) => existsSync(f))
  if (!file) return null
  const buf = await readFile(file)
  const url = await fal.storage.upload(new Blob([buf], { type: 'image/png' }))
  productLinks.set(slug, url)
  return url
}
const EDIT_SIZES = { '4:5': { width: 1080, height: 1350 }, '9:16': { width: 1080, height: 1920 }, '16:9': { width: 1920, height: 1080 } }

// ---------- Where the text goes ----------
// Looks at each finished photo (one frame per carousel slide) and picks the
// calmest corner for the text: the one with the least detail and the least
// of the person in it. It also reads how bright that corner is, so the text
// is dark on light backgrounds and light on dark ones, and does the same for
// the big word and the logo.
const GW = 24
const GH = 30
async function grid(file, frame, slides, channel) {
  const img = sharp(file)
  const { width, height } = await img.metadata()
  const fw = Math.floor(width / slides)
  let p = sharp(file).extract({ left: Math.min(width - fw, fw * frame), top: 0, width: fw, height })
  p = channel === 'alpha' ? p.ensureAlpha().extractChannel(3) : p.greyscale()
  const { data } = await p.resize(GW, GH, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true })
  return Array.from(data, (v) => v / 255)
}
const BOXES = {
  'bottom-left': [0.06, 0.64, 0.74, 0.94],
  'bottom-right': [0.26, 0.64, 0.94, 0.94],
  'top-left': [0.06, 0.16, 0.74, 0.44],
  'top-right': [0.26, 0.16, 0.94, 0.44],
}
function region(g, [x0, y0, x1, y1]) {
  const out = []
  for (let y = Math.floor(y0 * GH); y < Math.ceil(y1 * GH); y++)
    for (let x = Math.floor(x0 * GW); x < Math.ceil(x1 * GW); x++) out.push([x, y, g[y * GW + x]])
  return out
}
const mean = (a) => a.reduce((s, v) => s + v, 0) / Math.max(1, a.length)
function busy(lum, box) {
  const at = (x, y) => lum[Math.min(GH - 1, y) * GW + Math.min(GW - 1, x)]
  return mean(region(lum, box).map(([x, y, v]) => Math.abs(v - at(x + 1, y)) + Math.abs(v - at(x, y + 1))))
}
async function layoutFor(photoFile, cutFile, frame = 0, slides = 1) {
  const lum = await grid(photoFile, frame, slides)
  const person = cutFile ? await grid(cutFile, 0, 1, 'alpha') : null
  // The big word goes first: in the band (top or bottom) the person covers
  // least, so it sits behind them with most of it still showing. The
  // headline then takes the calmest corner on the other half.
  const BANDS = { top: [0.04, 0.11, 0.96, 0.37], bottom: [0.04, 0.6, 0.96, 0.86] }
  const covered = (box) => (person ? mean(region(person, box).map(([, , v]) => (v > 0.5 ? 1 : 0))) : 0)
  const wordAt = covered(BANDS.top) <= covered(BANDS.bottom) + 0.05 ? 'top' : 'bottom'
  let best = null
  for (const [name, box] of Object.entries(BOXES)) {
    if (person && name.startsWith(wordAt)) continue
    const cells = region(lum, box).map(([, , v]) => v)
    const spread = Math.sqrt(mean(cells.map((v) => (v - mean(cells)) ** 2)))
    const body = person ? mean(region(person, box).map(([, , v]) => v)) : 0
    // the bottom is the usual home for text, so it wins a close call
    const score = busy(lum, box) * 6 + spread * 2 + body * 3 + (name.startsWith('top') ? 0.05 : 0)
    if (!best || score < best.score) best = { name, score, lum: mean(cells) }
  }
  const top = best.name.startsWith('top')
  let wordBox = person ? BANDS[wordAt] : top ? BANDS.bottom : BANDS.top
  // Layering: when the word is at the top, slide it down so the top of the
  // person's head overlaps the lower part of the letters, instead of the
  // word floating in the empty wall above them.
  const WORD_H = 0.19 // the big word's height as a share of the slide
  let wordY = null
  if (person && wordAt === 'top') {
    let head = null
    for (let y = 0; y < GH && head === null; y++) {
      for (let x = Math.floor(GW * 0.06); x < Math.ceil(GW * 0.94); x++) if (person[y * GW + x] > 0.5) { head = y / GH; break }
    }
    if (head !== null) {
      wordY = Math.min(0.5, Math.max(0.125, head - WORD_H * 0.6))
      wordBox = [0.04, wordY, 0.96, wordY + WORD_H]
    }
  }
  // Dark text with a soft light fade behind it is the house style; white
  // text only on a genuinely dark background.
  const tone = (v) => (v < 0.35 ? 'light' : 'dark')
  // the word's color comes from the background behind it, not the person
  const bg = region(lum, wordBox).filter(([x, y]) => !person || person[y * GW + x] <= 0.5).map(([, , v]) => v)
  const wordTone = tone(bg.length ? mean(bg) : mean(region(lum, wordBox).map(([, , v]) => v)))
  // Layering (the word simply behind the person) is the default. The person
  // covering the middle of the word is fine; covering its first or last
  // letters makes it unreadable, and only then is the outline used.
  const hiddenIn = (box) => (person ? mean(region(person, box).map(([, , v]) => (v > 0.5 ? 1 : 0))) : 0)
  const [x0, y0, x1, y1] = wordBox
  const edge = (x1 - x0) * 0.22
  const needsOutline = Boolean(person) && (hiddenIn([x0, y0, x0 + edge, y1]) > 0.55 || hiddenIn([x1 - edge, y0, x1, y1]) > 0.55 || hiddenIn(wordBox) > 0.6)
  // the outline is drawn over the person: dark only where they are very light
  let ringTone = wordTone
  if (person) {
    const on = region(lum, wordBox).filter(([x, y]) => person[y * GW + x] > 0.5).map(([, , v]) => v)
    if (on.length && mean(on) < 0.8) ringTone = 'light'
  }
  return {
    needsOutline,
    ringTone,
    text: best.name,
    // the headline is always light text over a dark fade
    tone: 'light',
    wordY,
    word: person ? wordAt : top ? 'bottom' : 'top',
    wordTone,
    logoTone: tone(mean(region(lum, [0, 0, 0.55, 0.13]).map(([, , v]) => v))),
  }
}
async function layoutsFor(e) {
  try {
    if (e.panorama) {
      const file = fileOf(e.photos[0])
      const n = e.slides || 1
      return await Promise.all(Array.from({ length: n }, (_, i) => layoutFor(file, i === 0 ? fileOf(e.cutout) : null, i, n)))
    }
    return await Promise.all(e.photos.map((src, i) => layoutFor(fileOf(src), fileOf(e.cutouts?.[i] || (i === 0 ? e.cutout : null)) || null)))
  } catch (err) {
    logError('layout', err) // falls back to the standard placement
    return []
  }
}

// The last frame of a clip, uploaded to fal, so the next clip carries on from
// exactly where this one stopped: one continuous take in one scene, with no
// morph into a different picture.
async function lastFrame(clipSrc) {
  const out = join(LIB_DIR, `tmp-${randomUUID()}.jpg`)
  try {
    await promisify(execFile)(ffmpegPath, ['-v', 'error', '-sseof', '-0.15', '-i', fileOf(clipSrc), '-frames:v', '1', '-q:v', '2', '-y', out])
    const buf = await readFile(out)
    return await fal.storage.upload(new Blob([buf], { type: 'image/jpeg' }))
  } finally {
    rmSync(out, { force: true })
  }
}
// A still from the start of a clip, saved as the reel's photo (library
// thumbnail and photo-motion fallback) when there was no photo to start from.
async function firstFrame(clipSrc, name) {
  const file = `${name}.jpg`
  await promisify(execFile)(ffmpegPath, ['-v', 'error', '-ss', '0.1', '-i', fileOf(clipSrc), '-frames:v', '1', '-q:v', '2', '-y', join(LIB_DIR, file)])
  return `/api/files/${file}`
}
// How strictly the video model follows the prompt (0 to 1, Kling's default
// is 0.5). Higher keeps it to the camera move it was asked for.
const CFG = Number(process.env.VIDEO_CFG || 0.7)
const NEGATIVE = 'static camera, slow zoom only, scene change, cut, transition, morphing, melting, warping, liquid distortion, objects appearing or disappearing, new people appearing, face changing, distorted hands, extra fingers, text, letters, watermark, flicker'

// Carousels: the cover's person comes from the realistic photo model (FLUX),
// then the edit model continues that same photo to the right as one wide
// panorama. The FLUX photo is laid back over the first slide, fading into
// the panorama just before the cut, so the person stays exactly as made.
const FADE = 180 // px at the right edge of the first slide
async function carouselPhoto(e, { prompt, coverPrompt, panorama, ref, set }) {
  const get = async (url) => {
    const r = await fetch(url)
    if (!r.ok) throw new Error(`download failed ${r.status}`)
    return Buffer.from(await r.arrayBuffer())
  }
  set({ progress: 'Creating the cover photo…' })
  // FLUX returns a black photo when its safety check refuses one: try once
  // more, then fall back to making the whole panorama in one go.
  let coverUrl = null
  let coverBuf = null
  for (let t = 0; t < 2 && !coverBuf; t++) {
    const url = await paid(COST.image, async () => {
      const r = await fal.subscribe(IMAGE_MODEL, { input: { ...imageInput(coverPrompt, '4:5'), seed: Math.floor(Math.random() * 1e9) } })
      const u = r.data?.images?.[0]?.url
      if (!u) throw new Error('No image returned')
      return u
    })
    const buf = await get(url)
    const { channels } = await sharp(buf).stats()
    if (channels.slice(0, 3).reduce((a, c) => a + c.mean, 0) / 3 > 12) {
      coverUrl = url
      coverBuf = buf
    }
  }
  if (!coverBuf) return null
  set({ progress: 'Extending it across the slides…' })
  const W = 1080
  const H = panorama.height
  // the model gets the whole canvas: the cover on the left, flat gray to fill
  const half = (v) => Math.round(v / 2)
  const canvas = await sharp({ create: { width: half(panorama.width), height: half(H), channels: 3, background: '#808080' } })
    .composite([{ input: await sharp(coverBuf).resize(half(W), half(H), { fit: 'cover' }).toBuffer(), left: 0, top: 0 }])
    .jpeg({ quality: 90 })
    .toBuffer()
  const canvasUrl = await fal.storage.upload(new Blob([canvas], { type: 'image/jpeg' }))
  const part = Math.round(100 / panorama.slides)
  // the panorama prompt's "main person at the far left" is the cover now
  const rest = prompt.replace(/the main person is at the far left of the frame[^,]*(,[^,]*){0,3}?, never from behind[^,]*,[^,]*,?/i, '')
  const panoUrl = await paid(COST.edit, async () => {
    const r = await fal.subscribe(EDIT_MODEL, {
      input: {
        prompt: `The first reference image is a wide canvas: the left ${part} percent is a finished photograph, the rest is flat gray. Keep the photograph exactly as it is and replace all the flat gray with the same room continuing to the right, as one seamless wide photograph with the same light, colors, lens and film grain. The person in the left photograph appears only there and is never repeated. Any other people are ordinary real people photographed candidly: natural imperfect skin, natural hair, relaxed unposed expressions, real proportions, never glossy, doll-like or CGI. ${rest}`,
        image_urls: [canvasUrl, ...(ref ? [ref] : [])],
        image_size: { width: panorama.width, height: panorama.height },
        num_images: 1,
        enable_safety_checker: true,
      },
    })
    const url = r.data?.images?.[0]?.url
    if (!url) throw new Error('No image returned')
    return url
  })
  const panoBuf = await get(panoUrl)
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="${(W - FADE) / W}" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/></svg>`,
  )
  const alpha = await sharp(mask).extractChannel(0).raw().toBuffer()
  const cover = await sharp(coverBuf).resize(W, H, { fit: 'cover' }).removeAlpha().joinChannel(alpha, { raw: { width: W, height: H, channels: 1 } }).png().toBuffer()
  const out = await sharp(panoBuf).resize(panorama.width, H, { fit: 'cover' }).composite([{ input: cover, left: 0, top: 0 }]).jpeg({ quality: 92 }).toBuffer()
  const file = `${e.id}-p0.jpg`
  await writeFile(join(LIB_DIR, file), out)
  e.photos[0] = `/api/files/${file}`
  set({ photo: e.photos[0] })
  return fal.storage.upload(new Blob([out], { type: 'image/jpeg' }))
}

async function runJob(e, { prompts, aspect, layered, motions, panorama, directed, refs = [], durations = [], textVideo = false, coverPrompt = '' }) {
  const set = (patch) => {
    Object.assign(e, patch)
    saveLibrary()
  }
  const n = prompts.length
  try {
    let made = 0
    if (!textVideo) set({ progress: n > 1 ? `Creating photos (0 of ${n})…` : 'Creating photo…' })
    const coverRef = panorama && coverPrompt && refs[0] ? await productRef(refs[0]).catch(() => null) : null
    const shots = textVideo ? [] : panorama && coverPrompt && (await carouselPhoto(e, { prompt: prompts[0], coverPrompt, panorama, ref: coverRef, set }).then((u) => (u ? [u] : null))) || await Promise.all(
      prompts.map((prompt, i) =>
        paid(refs[i] ? COST.edit : panorama ? COST.panorama : COST.image, async () => {
          const ref = refs[i] ? await productRef(refs[i]).catch(() => null) : null
          const size = panorama ? { width: panorama.width, height: panorama.height } : EDIT_SIZES[aspect] || EDIT_SIZES['4:5']
          const r = ref
            ? await fal.subscribe(EDIT_MODEL, { input: { prompt, image_urls: [ref], image_size: size, num_images: 1, enable_safety_checker: true } })
            : panorama
              ? await fal.subscribe(PANORAMA_MODEL, { input: { prompt, image_size: size, num_images: 1, enable_safety_checker: true } })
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

    // where the text goes on each photo (or each carousel slide)
    set({ layouts: await layoutsFor(e) })

    if (motions?.length && durations.length) {
      // One take: a single scene photo, then each clip starts on the last
      // frame of the one before, so the camera keeps moving through the same
      // room. The clips have to be made one after another.
      const clips = []
      let image = shots[0]
      for (let i = 0; i < durations.length; i++) {
        set({ progress: `Filming part ${i + 1} of ${durations.length}, 1 to 3 min each…` })
        const src = await paid(COST.clip * (durations[i] / 5), async () => {
          // with no photo, the first part is made from the description alone
          const fromText = textVideo && i === 0
          const r = await fal.subscribe(fromText ? TEXT_VIDEO_MODEL : VIDEO_MODEL, {
            input: fromText
              ? { prompt: `${motions[0]}. Scene: ${prompts[0]}`.slice(0, 2500), aspect_ratio: '9:16', duration: String(durations[i]), negative_prompt: NEGATIVE, cfg_scale: CFG }
              : { prompt: motions[i] || motions[0], image_url: image, duration: String(durations[i]), negative_prompt: NEGATIVE, cfg_scale: CFG },
          })
          const url = r.data?.video?.url
          if (!url) throw new Error('No video returned')
          return keep(url, `${e.id}-c${i}`)
        })
        clips.push(src)
        if (textVideo && i === 0) {
          try {
            e.photos[0] = await firstFrame(src, `${e.id}-p0`)
            set({ photo: e.photos[0], layouts: await layoutsFor(e) })
          } catch (err) {
            logError('frame', err)
          }
        }
        set({ clips: [...clips] })
        if (i < durations.length - 1) image = await lastFrame(src)
      }
    } else if (motions?.length) {
      let animated = 0
      set({ progress: `Animating clips (0 of ${n}), 1 to 3 min…` })
      const clips = await Promise.all(
        shots.map((imageUrl, i) =>
          paid(COST.clip, async () => {
            const r = await fal.subscribe(VIDEO_MODEL, {
              input: {
                prompt: motions[i] || motions[0],
                image_url: imageUrl,
                ...(directed && shots[i + 1] ? { tail_image_url: shots[i + 1] } : {}),
                duration: '5',
                negative_prompt: NEGATIVE,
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
const textList = (v, maxItems, max = 3000) => (Array.isArray(v) ? v.slice(0, maxItems).map((x) => text(x, max)).filter(Boolean) : [])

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
  const refs = (Array.isArray(b.refs) ? b.refs : []).slice(0, 8).map((r) => (typeof r === 'string' && /^[a-z0-9-]{3,60}$/.test(r) ? r : null))
  // one-take reels: clip lengths in seconds (5 or 10 each, up to 20 in all)
  const durations = motions.length && Array.isArray(b.durations) ? b.durations.slice(0, 4).map((d) => (Number(d) === 10 ? 10 : 5)) : []
  if (durations.reduce((s, d) => s + d, 0) > 20) return res.status(400).json({ error: 'Reels are 20 seconds at most.' })
  // AI reels with no starting photo: no photo is made or charged
  const textVideo = b.format === 'video' && durations.length > 0 && b.fromPhoto === false
  const clipCost = durations.length ? durations.reduce((s, d) => s + (d / 5) * COST.clip, 0) : motions.length * COST.clip
  // carousels with a cover prompt: a FLUX cover plus one edit for the panorama
  const coverPrompt = panorama ? text(b.cover, 3000) : ''
  const total = (textVideo ? 0 : coverPrompt ? COST.image + COST.edit : prompts.reduce((s, _, i) => s + (refs[i] ? COST.edit : panorama ? COST.panorama : COST.image), 0)) + (b.layered === 'all' ? prompts.length * COST.cutout : b.layered ? COST.cutout : 0) + clipCost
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
    slides: panorama ? panorama.slides : 0,
    layouts: [],
    oneTake: durations.length > 0,
    fromPhoto: !textVideo,
  }
  library.unshift(e)
  prune()
  saveLibrary()
  runJob(e, { prompts: panorama ? prompts.slice(0, 1) : prompts, aspect: text(b.aspect, 8) || '4:5', layered: b.layered === 'all' ? 'all' : Boolean(b.layered), motions, panorama, directed: Boolean(b.directed) && motions.length > 1, refs, durations, textVideo, coverPrompt })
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
