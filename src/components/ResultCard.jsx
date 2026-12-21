import { useEffect, useRef, useState } from 'react'
import { SIZES } from '../brand/brand.js'
import { PILLARS } from '../content/ideas.js'
import { composeReel, downloadUrl, downloadZip, nodeToPng } from '../lib/exporters.js'
import Frame from './Frame.jsx'
import PostTemplate from './templates/PostTemplate.jsx'
import ReelOverlay from './templates/ReelOverlay.jsx'
import SlideTemplate, { carouselSlides } from './templates/SlideTemplate.jsx'

const STATUS_TEXT = {
  photo: 'Creating photo…',
  IN_QUEUE: 'Video queued…',
  IN_PROGRESS: 'Animating video (1 to 3 min)…',
  video: 'Starting video…',
}

export default function ResultCard({ result, format, onRegenerate }) {
  const { idea } = result
  const [headline, setHeadline] = useState(idea.headline)
  const [sub, setSub] = useState(idea.sub)
  const [caption, setCaption] = useState(result.caption)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const size = SIZES[format]
  const slug = `ethereal-${idea.id}`
  const loading = Boolean(STATUS_TEXT[result.status])

  const postRef = useRef(null)
  const slideRefs = useRef([])
  const beatRefs = useRef([])

  async function download() {
    setBusy(true)
    try {
      if (format === 'post') {
        downloadUrl(await nodeToPng(postRef.current, size.w, size.h), `${slug}.png`)
      } else if (format === 'carousel') {
        const files = []
        for (const [i, node] of slideRefs.current.entries()) {
          if (node) files.push({ name: `${slug}-${i + 1}.png`, dataUrl: await nodeToPng(node, size.w, size.h) })
        }
        await downloadZip(files, `${slug}-carousel.zip`)
      } else {
        const overlays = []
        for (const node of beatRefs.current) overlays.push(await nodeToPng(node, size.w, size.h))
        const { url, ext } = await composeReel({ videoSrc: result.video, imageSrc: result.photo, overlays })
        downloadUrl(url, `${slug}.${ext}`)
      }
    } catch (e) {
      alert(`Download failed: ${e.message}`)
    } finally {
      setBusy(false)
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(caption)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <article className="flex flex-col rounded-2xl bg-white p-5 shadow-[0_1px_0_rgba(58,46,42,0.06),0_12px_40px_-20px_rgba(58,46,42,0.25)]">
      <div className="mb-3 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-stone">
        <span>{idea.service}</span>
        <span>{PILLARS[idea.pillar]}</span>
      </div>

      <div className="relative">
        {format === 'post' && (
          <Frame ref={postRef} w={size.w} h={size.h} display={300} className="mx-auto rounded-lg">
            <PostTemplate variant={result.variant} photo={result.photo} eyebrow={idea.service} headline={headline} sub={sub} />
          </Frame>
        )}

        {format === 'carousel' && <Carousel idea={idea} photo={result.photo} headline={headline} size={size} refs={slideRefs} />}

        {format === 'video' && <Reel result={result} size={size} beatRefs={beatRefs} />}

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-cream/70 backdrop-blur-[2px]">
            <div className="flex items-center gap-3 rounded-full bg-white px-4 py-2 text-sm text-espresso shadow">
              <span className="h-2 w-2 animate-pulse rounded-full bg-gold" />
              {STATUS_TEXT[result.status]}
            </div>
          </div>
        )}
        {result.error && (
          <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{result.error}</p>
        )}
      </div>

      <div className="mt-4 space-y-2">
        <input
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          className="w-full rounded-lg border border-espresso/10 bg-cream/60 px-3 py-2 font-display text-lg"
          aria-label="Headline"
        />
        {format === 'post' && (
          <input
            value={sub}
            onChange={(e) => setSub(e.target.value)}
            className="w-full rounded-lg border border-espresso/10 bg-cream/60 px-3 py-2 text-sm"
            aria-label="Subheading"
          />
        )}
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          rows={6}
          className="w-full resize-y rounded-lg border border-espresso/10 bg-cream/60 px-3 py-2 text-sm leading-relaxed"
          aria-label="Caption"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          onClick={download}
          disabled={busy || loading}
          className="flex-1 rounded-full bg-espresso px-4 py-2.5 text-sm font-medium text-cream transition hover:bg-espresso/90 disabled:opacity-40"
        >
          {busy ? (format === 'video' ? 'Rendering…' : 'Preparing…') : format === 'carousel' ? 'Download slides' : 'Download'}
        </button>
        <button onClick={copy} className="rounded-full border border-espresso/20 px-4 py-2.5 text-sm hover:bg-cream">
          {copied ? 'Copied' : 'Copy caption'}
        </button>
        {onRegenerate && (
          <button
            onClick={onRegenerate}
            disabled={loading}
            className="rounded-full border border-espresso/20 px-4 py-2.5 text-sm hover:bg-cream disabled:opacity-40"
          >
            New photo
          </button>
        )}
      </div>
    </article>
  )
}

function Carousel({ idea, photo, headline, size, refs }) {
  const slides = carouselSlides(idea)
  return (
    <div className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2">
      {slides.map((slide, i) => (
        <Frame
          key={i}
          ref={(el) => (refs.current[i] = el)}
          w={size.w}
          h={size.h}
          display={260}
          className="shrink-0 snap-start rounded-lg"
        >
          <SlideTemplate slide={slide} idea={idea} photo={photo} headline={headline} index={i} total={slides.length} />
        </Frame>
      ))}
    </div>
  )
}

function Reel({ result, size, beatRefs }) {
  const beats = result.idea.beats
  const [beat, setBeat] = useState(0)
  const videoRef = useRef(null)

  // Preview: step through the text beats in time with the clip (or on a
  // timer when there is only a photo).
  useEffect(() => {
    if (result.video) return
    const t = setInterval(() => setBeat((b) => (b + 1) % beats.length), 2000)
    return () => clearInterval(t)
  }, [result.video, beats.length])

  const onTime = () => {
    const v = videoRef.current
    if (v?.duration) setBeat(Math.min(beats.length - 1, Math.floor((v.currentTime / v.duration) * beats.length)))
  }

  const display = 300
  const scale = display / size.w
  return (
    <div className="mx-auto overflow-hidden rounded-lg bg-blush" style={{ width: display, height: size.h * scale }}>
      <div className="relative h-full w-full">
        {result.video ? (
          <video ref={videoRef} src={result.video} autoPlay muted loop playsInline onTimeUpdate={onTime} className="absolute inset-0 h-full w-full object-cover" />
        ) : result.photo ? (
          <img src={result.photo} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg,#fbf6f1,#f7d4c7 55%,#e9b8a6)' }} />
        )}
        <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${scale})` }}>
          <ReelOverlay beat={beats[beat]} beatIndex={beat} total={beats.length} />
        </div>
        {!result.video && result.photo && (
          <span className="absolute bottom-2 right-2 rounded-full bg-espresso/70 px-2 py-0.5 text-[10px] uppercase tracking-wider text-cream">
            Photo motion
          </span>
        )}
      </div>

      {/* Full-size overlay layers used only for export */}
      <div aria-hidden className="pointer-events-none fixed -left-[99999px] top-0">
        {beats.map((b, i) => (
          <div key={i} ref={(el) => (beatRefs.current[i] = el)}>
            <ReelOverlay beat={b} beatIndex={i} total={beats.length} />
          </div>
        ))}
      </div>
    </div>
  )
}
