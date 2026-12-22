// One renderer for reels, used by the on-page preview and the download, so
// what plays on the page is exactly what gets saved.
//
// The picture: the AI clips in order (each part starts on the last frame of
// the one before, so they join into one take), or a single photo with a slow
// continuous push for photo-motion reels.
// The text: one line per beat, in the upper third, words easing in one after
// another, then fading out before the next line. Reels of 10 s and longer
// end on a booking card.

const SERIF = '"Libre Baskerville", Baskerville, Georgia, serif'
const SANS = 'Seravek, "Nunito Sans", system-ui, sans-serif'
const CREAM = '#fffaf6'
const BROWN = '#4a2314'
const COPPER = '#cc7947'
const END_CARD = 2.4 // seconds
const PHONES = [
  ['Kirkland', '425 223 9641'],
  ['Mercer Island', '206 375 9553'],
]

const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3)

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not load an image'))
    img.src = src
  })
}
function loadVideo(src) {
  return new Promise((resolve, reject) => {
    const v = document.createElement('video')
    v.muted = true
    v.playsInline = true
    v.crossOrigin = 'anonymous'
    v.preload = 'auto'
    v.onloadeddata = () => resolve(v)
    v.onerror = () => reject(new Error('Could not load a video clip'))
    v.src = src
  })
}

// Everything a reel needs, loaded once.
export async function loadReel({ clips = [], photos = [] }) {
  await Promise.all([
    document.fonts.load(`400 96px ${SERIF}`),
    document.fonts.load(`600 30px ${SANS}`),
    document.fonts.load(`500 96px ${SANS}`),
  ]).catch(() => {})
  const logo = await loadImage(`${import.meta.env.BASE_URL}logo.jpg`).catch(() => null)
  if (clips.length) {
    const media = await Promise.all(clips.map(loadVideo))
    return { media, video: true, logo }
  }
  const media = photos.length ? [await loadImage(photos[0])] : []
  return { media, video: false, logo }
}

// Lines of even length (no single word left alone on the last line).
function wrap(ctx, text, maxW) {
  let lines = greedy(ctx, text, maxW)
  if (lines.length < 2) return lines
  for (let m = maxW - 20; m > 200; m -= 20) {
    const tighter = greedy(ctx, text, m)
    if (tighter.length > lines.length) break
    lines = tighter
  }
  return lines
}
function greedy(ctx, text, maxW) {
  const words = String(text || '').split(/\s+/).filter(Boolean)
  const lines = []
  let line = []
  for (const word of words) {
    const next = [...line, word]
    if (line.length && ctx.measureText(next.join(' ')).width > maxW) {
      lines.push(line)
      line = [word]
    } else line = next
  }
  if (line.length) lines.push(line)
  return lines
}

function cover(ctx, src, sw, sh, w, h, zoom = 1, panX = 0) {
  const scale = Math.max(w / sw, h / sh) * zoom
  const dw = sw * scale
  const dh = sh * scale
  ctx.drawImage(src, (w - dw) / 2 + panX, (h - dh) / 2, dw, dh)
}

function lockup(ctx, logo, x, y, alpha = 1) {
  ctx.save()
  ctx.globalAlpha = alpha
  if (logo) {
    ctx.save()
    ctx.beginPath()
    ctx.arc(x + 38, y + 38, 38, 0, Math.PI * 2)
    ctx.clip()
    ctx.drawImage(logo, x - 4, y - 4, 84, 84)
    ctx.restore()
  }
  ctx.fillStyle = CREAM
  ctx.shadowColor = 'rgba(51,24,16,0.35)'
  ctx.shadowBlur = 12
  ctx.font = `600 29px ${SANS}`
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  ctx.fillText('Ethereal Rejuvenation Clinic', x + 96, y + 36)
  ctx.font = `400 15px ${SERIF}`
  ctx.letterSpacing = '4px'
  ctx.fillText('KIRKLAND  |  MERCER ISLAND', x + 97, y + 62)
  ctx.letterSpacing = '0px'
  ctx.restore()
}

function endCard(ctx, logo, w, h, a) {
  ctx.save()
  ctx.globalAlpha = a
  ctx.fillStyle = CREAM
  ctx.fillRect(0, 0, w, h)
  const rise = (1 - ease(a)) * 30
  ctx.translate(0, rise)
  const cx = w / 2
  if (logo) {
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, 640, 110, 0, Math.PI * 2)
    ctx.clip()
    ctx.drawImage(logo, cx - 122, 518, 244, 244)
    ctx.restore()
  }
  ctx.textAlign = 'center'
  ctx.fillStyle = BROWN
  ctx.font = `600 46px ${SANS}`
  ctx.fillText('Ethereal Rejuvenation Clinic', cx, 840)
  ctx.fillStyle = COPPER
  ctx.fillRect(cx - 50, 890, 100, 3)
  ctx.fillStyle = BROWN
  ctx.font = `500 64px ${SANS}`
  ctx.fillText('Book your consultation', cx, 1010)
  PHONES.forEach(([place, phone], i) => {
    const y = 1120 + i * 96
    ctx.font = `400 24px ${SERIF}`
    ctx.letterSpacing = '5px'
    ctx.fillStyle = '#8c5a42'
    ctx.fillText(place.toUpperCase(), cx, y)
    ctx.letterSpacing = '0px'
    ctx.font = `400 44px ${SERIF}`
    ctx.fillStyle = BROWN
    ctx.fillText(phone, cx, y + 50)
  })
  ctx.font = `400 34px ${SERIF}`
  ctx.fillText('etherealrejuvenation.com', cx, 1380)
  ctx.restore()
}

// Draw the reel at time t (seconds) onto a w x h canvas.
// state: { media, video, logo }, from loadReel. starts: when each clip begins.
export function drawReel(ctx, state, { t, seconds, beats, starts, w = 1080, h = 1920 }) {
  const { media, video, logo } = state
  // the picture (videos are kept playing by the player, this only draws them)
  if (video && media.length) {
    let i = 0
    while (i < media.length - 1 && t >= starts[i + 1]) i++
    const v = media[i]
    // a clip that is mid-seek has no frame to give: repeat the last good one
    // rather than drawing over the old canvas again
    const held = (state.held ||= Object.assign(document.createElement('canvas'), { width: w, height: h }))
    const hctx = held.getContext('2d')
    if (v.readyState >= 2 && !v.seeking) {
      cover(hctx, v, v.videoWidth, v.videoHeight, w, h)
    }
    ctx.drawImage(held, 0, 0, w, h)
  } else if (media.length) {
    const p = t / seconds
    cover(ctx, media[0], media[0].naturalWidth, media[0].naturalHeight, w, h, 1.04 + 0.1 * p, -24 * p)
  } else {
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, CREAM)
    g.addColorStop(0.55, '#fcd1bf')
    g.addColorStop(1, '#f4b597')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }

  // soft shade over the top half, where the logo and the text sit
  const shade = ctx.createLinearGradient(0, 0, 0, h * 0.6)
  shade.addColorStop(0, 'rgba(51,24,16,0.55)')
  shade.addColorStop(0.55, 'rgba(51,24,16,0.28)')
  shade.addColorStop(1, 'rgba(51,24,16,0)')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, w, h * 0.6)

  const card = seconds >= 10
  const textEnd = card ? seconds - END_CARD : seconds
  lockup(ctx, logo, 64, 150)

  // the text beat on screen now
  if (beats.length && t < textEnd) {
    const span = textEnd / beats.length
    const b = Math.min(beats.length - 1, Math.floor(t / span))
    const local = t - b * span
    const last = b === beats.length - 1
    const out = last && !card ? 1 : 1 - ease((local - (span - 0.4)) / 0.4)
    ctx.save()
    ctx.font = `500 92px ${SANS}`
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    const lines = wrap(ctx, beats[b], 900)
    const lh = 112
    const top = 520 - ((lines.length - 1) * lh) / 2
    const space = ctx.measureText(' ').width
    let k = 0
    lines.forEach((line, li) => {
      const lw = ctx.measureText(line.join(' ')).width
      let x = (w - lw) / 2
      line.forEach((word) => {
        const a = ease((local - 0.15 - k * 0.11) / 0.5) * out
        if (a > 0) {
          ctx.globalAlpha = a
          ctx.fillStyle = CREAM
          ctx.shadowColor = 'rgba(51,24,16,0.45)'
          ctx.shadowBlur = 28
          ctx.filter = a < 1 ? `blur(${(1 - a) * 8}px)` : 'none'
          ctx.fillText(word, x, top + li * lh + (1 - a) * 26 - (1 - out) * 14)
        }
        x += ctx.measureText(word).width + space
        k++
      })
    })
    ctx.filter = 'none'
    // a 5 s reel has no booking card, so the last line carries the website
    if (last && !card) {
      const a = ease((local - 0.9) / 0.6)
      ctx.globalAlpha = a
      ctx.shadowBlur = 16
      ctx.textAlign = 'center'
      ctx.font = `400 26px ${SERIF}`
      ctx.letterSpacing = '6px'
      ctx.fillText('ETHEREALREJUVENATION.COM', w / 2, top + (lines.length - 1) * lh + 110)
      ctx.letterSpacing = '0px'
    }
    ctx.restore()
  }

  if (card && t >= textEnd) endCard(ctx, logo, w, h, ease((t - textEnd) / 0.6))
}

// When each clip starts: its real length, so the parts butt up exactly.
export function clipStarts(media, video) {
  const starts = [0]
  if (video) for (let i = 1; i < media.length; i++) starts.push(starts[i - 1] + (media[i - 1].duration || 5))
  return starts
}

// Keep the right clip playing for time t. Each clip is only started at its
// own start time; the next one waits at frame 0, already loaded, so there is
// no blank frame between them.
export function syncVideos(state, starts, t) {
  if (!state.video) return
  const { media } = state
  let i = 0
  while (i < media.length - 1 && t >= starts[i + 1]) i++
  media.forEach((v, j) => {
    if (j === i) {
      const want = t - starts[j]
      if (Math.abs(v.currentTime - want) > 0.6 && !v.seeking) v.currentTime = Math.min(want, (v.duration || 5) - 0.05)
      if (v.paused && want < (v.duration || 5)) v.play().catch(() => {})
    } else {
      if (!v.paused) v.pause()
      if (j > i && v.currentTime !== 0) v.currentTime = 0
    }
  })
}

// Record the reel to a file. Time only moves while the tab is visible, and
// recording pauses when it is hidden, so switching tabs does not cut it short.
export async function recordReel({ clips, photos, beats, seconds, w = 1080, h = 1920 }) {
  const state = await loadReel({ clips, photos })
  const starts = clipStarts(state.media, state.video)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  const mime = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m))
  const recorder = new MediaRecorder(canvas.captureStream(30), { mimeType: mime, videoBitsPerSecond: 12_000_000 })
  const chunks = []
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data)
  const done = new Promise((r) => (recorder.onstop = r))

  state.media.forEach((v) => state.video && (v.currentTime = 0))
  let t = 0
  let last = performance.now()
  const onVisibility = () => {
    if (document.hidden) {
      if (recorder.state === 'recording') recorder.pause()
      state.media.forEach((v) => v.pause?.())
    } else {
      last = performance.now() // the hidden stretch does not count
      if (recorder.state === 'paused') recorder.resume()
    }
  }
  document.addEventListener('visibilitychange', onVisibility)

  drawReel(ctx, state, { t: 0, seconds, beats, starts, w, h })
  recorder.start()
  drawReel(ctx, state, { t: 0, seconds, beats, starts, w, h }) // the first recorded frame
  await new Promise((resolve) => {
    const tick = (now) => {
      if (!document.hidden) t += Math.min(0.5, Math.max(0, now - last) / 1000)
      last = now
      if (t >= seconds) return resolve()
      syncVideos(state, starts, t)
      drawReel(ctx, state, { t, seconds, beats, starts, w, h })
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  recorder.stop()
  document.removeEventListener('visibilitychange', onVisibility)
  state.media.forEach((v) => v.pause?.())
  await done
  return { url: URL.createObjectURL(new Blob(chunks, { type: mime })), ext: mime.includes('mp4') ? 'mp4' : 'webm' }
}
