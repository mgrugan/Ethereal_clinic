import { useEffect, useRef, useState } from 'react'
import { CLIP_SECONDS, SIZES } from '../brand/brand.js'
import { PILLARS } from '../content/ideas.js'
import { composeReel, downloadUrl, downloadZip, nodeToPng, sliceStrip } from '../lib/exporters.js'
import Frame from './Frame.jsx'
import { btn, textField } from './ui.js'
import PostTemplate from './templates/PostTemplate.jsx'
import ReelOverlay from './templates/ReelOverlay.jsx'
import CarouselStrip, { carouselSlides } from './templates/SlideTemplate.jsx'

export default function ResultCard({ result, format, onRegenerate }) {
  const { idea } = result
  const [headline, setHeadline] = useState(idea.headline)
  const [sub, setSub] = useState(idea.sub)
  const [caption, setCaption] = useState(result.caption)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const size = SIZES[format]
  const slug = `ethereal-${idea.id}`
  const loading = result.status === 'working'

  // Previews size themselves to the card, so they fit any screen width.
  const boxRef = useRef(null)
  const [boxW, setBoxW] = useState(300)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setBoxW(Math.floor(e.contentRect.width)))
    ro.observe(boxRef.current)
    return () => ro.disconnect()
  }, [])

  const postRef = useRef(null)
  const stripRef = useRef(null)
  const beatRefs = useRef([])

  async function download() {
    setBusy(true)
    try {
      if (format === 'post') {
        downloadUrl(await nodeToPng(postRef.current, size.w, size.h), `${slug}.png`)
      } else if (format === 'carousel') {
        const n = carouselSlides(idea).length
        const strip = await nodeToPng(stripRef.current, size.w * n, size.h)
        const slides = await sliceStrip(strip, n, size.w, size.h)
        await downloadZip(
          slides.map((dataUrl, i) => ({ name: `${slug}-${i + 1}.png`, dataUrl })),
          `${slug}-carousel.zip`,
        )
      } else {
        const overlays = []
        for (const node of beatRefs.current) overlays.push(await nodeToPng(node, size.w, size.h))
        const { url, ext } = await composeReel({ segments: reelSegments(result), seconds: result.seconds, overlays })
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
    <article className="flex min-w-0 flex-col rounded-2xl bg-white p-4 shadow-[0_1px_0_rgba(58,46,42,0.06),0_12px_40px_-20px_rgba(58,46,42,0.25)] sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3 text-xs uppercase tracking-[0.2em] text-stone">
        <span className="truncate">{idea.service}</span>
        <span className="shrink-0">{PILLARS[idea.pillar]}</span>
      </div>

      <div ref={boxRef} className="relative">
        {format === 'post' && (
          <Frame ref={postRef} w={size.w} h={size.h} display={boxW} className="rounded-lg">
            <PostTemplate variant={result.variant} photo={result.photo} eyebrow={idea.service} headline={headline} sub={sub} />
          </Frame>
        )}

        {format === 'carousel' && <Carousel idea={idea} photo={result.photo} headline={headline} size={size} stripRef={stripRef} display={Math.round(boxW * 0.82)} />}

        {format === 'video' && <Reel result={result} size={size} beatRefs={beatRefs} display={boxW} />}

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-cream/70 backdrop-blur-[2px]">
            <div className="flex items-center gap-3 rounded-[10px] bg-white px-4 py-2 text-sm text-espresso shadow">
              <span className="h-2 w-2 animate-pulse rounded-full bg-gold" />
              {result.progress}
            </div>
          </div>
        )}
        {result.error && (
          <p className="mt-3 rounded-[10px] bg-red-50 px-4 py-3 text-sm text-red-700">{result.error}</p>
        )}
      </div>

      <div className="mt-4 space-y-3">
        <input
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          className={`${textField} font-display text-lg`}
          aria-label="Headline"
        />
        {format === 'post' && (
          <input
            value={sub}
            onChange={(e) => setSub(e.target.value)}
            className={`${textField} text-sm`}
            aria-label="Subheading"
          />
        )}
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          rows={6}
          className={`${textField} resize-y text-sm leading-relaxed`}
          aria-label="Caption"
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <button onClick={download} disabled={busy || loading} className={`${btn.primary} col-span-2`}>
          {busy ? (format === 'video' ? `Rendering (${result.seconds}s)…` : 'Preparing…') : format === 'carousel' ? 'Download slides' : 'Download'}
        </button>
        <button onClick={copy} className={`${btn.secondary} ${onRegenerate ? '' : 'col-span-2'}`}>
          {copied ? 'Copied' : 'Copy caption'}
        </button>
        {onRegenerate && (
          <button onClick={onRegenerate} disabled={loading} className={btn.secondary}>
            New photo
          </button>
        )}
      </div>
    </article>
  )
}

// Preview of the seamless strip. It scrolls and snaps one slide at a time,
// like Instagram, and the marks underneath show where each slide is cut.
function Carousel({ idea, photo, headline, size, stripRef, display }) {
  const n = carouselSlides(idea).length
  return (
    <div>
      <div className="snap-x snap-mandatory overflow-x-auto rounded-lg pb-3">
        <div className="relative" style={{ width: n * display }}>
          <Frame ref={stripRef} w={size.w * n} h={size.h} display={n * display}>
            <CarouselStrip idea={idea} photo={photo} headline={headline} w={size.w} h={size.h} />
          </Frame>
          {Array.from({ length: n }, (_, i) => (
            <div key={i} className="absolute top-0 h-full snap-start" style={{ left: i * display, width: display }} />
          ))}
          <div className="relative mt-2 h-4">
            {Array.from({ length: n }, (_, i) => (
              <span
                key={i}
                className="absolute top-0 text-[10px] uppercase tracking-wider text-stone"
                style={{ left: i * display + 4 }}
              >
                {i > 0 && <span className="mr-1 inline-block h-2 w-px bg-stone/60 align-middle" />}
                {i + 1}
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-1 text-xs text-stone">Swipe to preview. One continuous image, cut into {n} slides.</p>
    </div>
  )
}

// The reel's background pieces in order: AI clips if made, otherwise the
// photos (shown with a slow zoom), otherwise nothing (brand gradient).
function reelSegments(result) {
  if (result.clips?.length) return result.clips.map((src) => ({ type: 'video', src }))
  return (result.photos || []).map((src) => ({ type: 'image', src }))
}

function Reel({ result, size, beatRefs, display }) {
  const beats = result.idea.beats
  const total = result.seconds || CLIP_SECONDS
  const segments = reelSegments(result)
  const [t, setT] = useState(0)

  // One clock drives the preview: which clip or photo is on screen and
  // which text beat is showing, looping over the full reel length.
  useEffect(() => {
    const start = performance.now()
    const id = setInterval(() => setT(((performance.now() - start) / 1000) % total), 100)
    return () => clearInterval(id)
  }, [total, segments.length])

  const seg = segments.length ? Math.min(segments.length - 1, Math.floor(t / CLIP_SECONDS)) : -1
  const beat = Math.min(beats.length - 1, Math.floor((t / total) * beats.length))
  const current = segments[seg]
  const zoom = 1 + 0.08 * ((t % CLIP_SECONDS) / CLIP_SECONDS)
  const scale = display / size.w

  return (
    <div className="mx-auto overflow-hidden rounded-lg bg-blush" style={{ width: display, height: size.h * scale }}>
      <div className="relative h-full w-full">
        {current?.type === 'video' ? (
          <video key={seg} src={current.src} autoPlay muted playsInline className="absolute inset-0 h-full w-full object-cover" />
        ) : current ? (
          <img src={current.src} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ transform: `scale(${zoom})` }} />
        ) : (
          <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg,#fbf6f1,#f7d4c7 55%,#e9b8a6)' }} />
        )}
        <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${scale})` }}>
          <ReelOverlay beat={beats[beat]} beatIndex={beat} total={beats.length} />
        </div>
        <span className="absolute bottom-3 right-3 rounded-md bg-espresso/70 px-3 py-1 text-[10px] uppercase tracking-wider text-cream">
          {total}s{current?.type === 'image' ? ' · photo motion' : ''}
        </span>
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
