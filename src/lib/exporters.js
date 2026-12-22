import { toPng } from 'html-to-image'
import JSZip from 'jszip'

// Render a design node at its true size. The preview scales it down with a
// CSS transform, so that transform is removed for export.
export function nodeToPng(node, w, h) {
  return toPng(node, { width: w, height: h, pixelRatio: 1, style: { transform: 'none' } })
}

// Cut one wide carousel image into equal slides, left to right.
export async function sliceStrip(dataUrl, count, w, h) {
  const img = await loadImage(dataUrl)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  const out = []
  for (let i = 0; i < count; i++) {
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(img, i * w, 0, w, h, 0, 0, w, h)
    out.push(canvas.toDataURL('image/png'))
  }
  return out
}

export function downloadUrl(url, filename) {
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}

export async function downloadZip(files, filename) {
  const zip = new JSZip()
  for (const f of files) zip.file(f.name, f.dataUrl.split(',')[1], { base64: true })
  const blob = await zip.generateAsync({ type: 'blob' })
  const url = URL.createObjectURL(blob)
  downloadUrl(url, filename)
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

const loadVideo = (src) =>
  new Promise((resolve, reject) => {
    const v = document.createElement('video')
    v.src = src
    v.muted = true
    v.playsInline = true
    v.crossOrigin = 'anonymous'
    v.preload = 'auto'
    v.onloadeddata = () => resolve(v)
    v.onerror = () => reject(new Error('Could not load a video clip'))
  })

// Burn the text beats into the reel and record it.
// `segments` are 5 second pieces in order: AI clips ({type:'video'}) or
// photos ({type:'image'}, shown with a slow zoom). With no segments the
// brand gradient is used. Text beats are spread evenly over `seconds`.
// Runs in real time, so a 20 second reel takes about 20 seconds.
// overlays: one image per text beat. fronts (optional): the outline layer per
// beat, drawn over each segment's cut-out person (segment.cutout), so the
// text sits behind them.
export async function composeReel({ segments = [], seconds = 5, overlays, fronts = [], w = 1080, h = 1920, clip = 5 }) {
  const media = await Promise.all(segments.map((s) => (s.type === 'video' ? loadVideo(s.src) : loadImage(s.src))))
  const cuts = await Promise.all(segments.map((s) => (s.cutout ? loadImage(s.cutout).catch(() => null) : null)))
  const layers = await Promise.all(overlays.map(loadImage))
  const frontLayers = await Promise.all(fronts.map(loadImage))

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  const mime = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((m) =>
    MediaRecorder.isTypeSupported(m),
  )
  const recorder = new MediaRecorder(canvas.captureStream(30), { mimeType: mime, videoBitsPerSecond: 12_000_000 })
  const chunks = []
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data)
  const done = new Promise((r) => (recorder.onstop = r))

  const coverDraw = (src, sw, sh, zoom = 1) => {
    const scale = Math.max(w / sw, h / sh) * zoom
    const dw = sw * scale
    const dh = sh * scale
    ctx.drawImage(src, (w - dw) / 2, (h - dh) / 2, dw, dh)
  }
  const gradient = () => {
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#fffaf6')
    g.addColorStop(0.55, '#fcd1bf')
    g.addColorStop(1, '#f4b597')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }

  let started = -1
  const start = performance.now()
  let finished = false

  const draw = () => {
    const elapsed = (performance.now() - start) / 1000
    const t = Math.min(1, elapsed / seconds)
    if (media.length) {
      const i = Math.min(media.length - 1, Math.floor(elapsed / clip))
      const m = media[i]
      if (m instanceof HTMLVideoElement) {
        if (started !== i) {
          started = i
          m.currentTime = 0
          m.play()
        }
        coverDraw(m, m.videoWidth, m.videoHeight)
      } else {
        coverDraw(m, m.naturalWidth, m.naturalHeight, 1 + 0.08 * ((elapsed % clip) / clip))
      }
    } else {
      gradient()
    }
    const pos = t * layers.length
    const b = Math.min(layers.length - 1, Math.floor(pos))
    const alpha = Math.min(1, (pos - b) * 6 * (seconds / 5)) // quick fade in per beat
    ctx.globalAlpha = alpha
    ctx.drawImage(layers[b], 0, 0, w, h)
    ctx.globalAlpha = 1
    // the person, cut out and zoomed exactly like their photo, then the outline
    const i = media.length ? Math.min(media.length - 1, Math.floor(elapsed / clip)) : -1
    const cut = i >= 0 && !(media[i] instanceof HTMLVideoElement) ? cuts[i] : null
    if (cut) {
      const m = media[i]
      const scale = Math.max(w / m.naturalWidth, h / m.naturalHeight) * (1 + 0.08 * ((elapsed % clip) / clip))
      const dw = m.naturalWidth * scale
      const dh = m.naturalHeight * scale
      ctx.drawImage(cut, (w - dw) / 2, (h - dh) / 2, dw, dh)
    }
    if (frontLayers[b]) {
      ctx.globalAlpha = alpha
      ctx.drawImage(frontLayers[b], 0, 0, w, h)
      ctx.globalAlpha = 1
    }
    if (elapsed >= seconds && !finished) {
      finished = true
      recorder.stop()
      media.forEach((m) => m.pause?.())
    }
    if (!finished) requestAnimationFrame(draw)
  }

  recorder.start()
  draw()
  await done
  const ext = mime.includes('mp4') ? 'mp4' : 'webm'
  return { url: URL.createObjectURL(new Blob(chunks, { type: mime })), ext }
}
