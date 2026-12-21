import { toPng } from 'html-to-image'
import JSZip from 'jszip'

// Render a design node at its true size. The preview scales it down with a
// CSS transform, so that transform is removed for export.
export function nodeToPng(node, w, h) {
  return toPng(node, { width: w, height: h, pixelRatio: 1, style: { transform: 'none' } })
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

// Burn the text beats into the reel: draw each frame of the background to a
// canvas, draw the matching text overlay PNG on top, and record the canvas.
// The background is the AI video clip if there is one, otherwise the photo
// with a slow zoom (a cheap "photo motion" reel), otherwise the brand gradient.
// Runs in real time, so a 5 second clip takes about 5 seconds.
export async function composeReel({ videoSrc, imageSrc, overlays, w = 1080, h = 1920, seconds = 6 }) {
  let video = null
  let still = null
  if (videoSrc) {
    video = document.createElement('video')
    video.src = videoSrc
    video.muted = true
    video.playsInline = true
    video.crossOrigin = 'anonymous'
    await new Promise((r, j) => {
      video.onloadeddata = r
      video.onerror = () => j(new Error('Could not load the video'))
    })
  } else if (imageSrc) {
    still = await loadImage(imageSrc)
  }
  const layers = await Promise.all(overlays.map(loadImage))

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
    g.addColorStop(0, '#fbf6f1')
    g.addColorStop(0.55, '#f7d4c7')
    g.addColorStop(1, '#e9b8a6')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }

  const start = performance.now()
  const duration = () => (video ? video.duration || 5 : seconds)
  const elapsed = () => (video ? video.currentTime : (performance.now() - start) / 1000)
  let finished = false

  const draw = () => {
    const t = Math.min(1, elapsed() / duration())
    if (video) coverDraw(video, video.videoWidth, video.videoHeight)
    else if (still) coverDraw(still, still.naturalWidth, still.naturalHeight, 1 + 0.08 * t)
    else gradient()
    const pos = t * layers.length
    const i = Math.min(layers.length - 1, Math.floor(pos))
    ctx.globalAlpha = Math.min(1, (pos - i) * 6) // quick fade in per beat
    ctx.drawImage(layers[i], 0, 0, w, h)
    ctx.globalAlpha = 1
    if (!video && t >= 1 && !finished) {
      finished = true
      recorder.stop()
    }
    if (!finished) requestAnimationFrame(draw)
  }

  recorder.start()
  if (video) {
    video.onended = () => {
      finished = true
      setTimeout(() => recorder.stop(), 100)
    }
    await video.play()
  }
  draw()
  await done
  const ext = mime.includes('mp4') ? 'mp4' : 'webm'
  return { url: URL.createObjectURL(new Blob(chunks, { type: mime })), ext }
}
