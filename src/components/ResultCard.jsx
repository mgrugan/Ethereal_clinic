import { useEffect, useRef, useState } from 'react'
import { CLIP_SECONDS, SIZES } from '../brand/brand.js'
import { PILLARS, displayWord } from '../content/ideas.js'
import { composeReel, downloadUrl, downloadZip, nodeToPng, sliceStrip } from '../lib/exporters.js'
import Frame from './Frame.jsx'
import { btn, textField } from './ui.js'
import PostTemplate from './templates/PostTemplate.jsx'
import ReelOverlay from './templates/ReelOverlay.jsx'
import CarouselStrip, { carouselSlides } from './templates/SlideTemplate.jsx'

export default function ResultCard({ result, format, onRegenerate, onSaveText, onDelete, label }) {
  const { idea } = result
  const word = result.word || displayWord(idea)
  const beats = result.beats?.length ? result.beats : idea.beats
  const [headline, setHeadline] = useState(result.headline || idea.headline)
  const [sub, setSub] = useState(result.sub || idea.sub)
  const [caption, setCaption] = useState(result.caption)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const size = SIZES[format]
  const slug = `ethereal-${idea.id}`
  const loading = result.status === 'working'

  // Text edits are saved to the library a moment after typing stops.
  const first = useRef(true)
  useEffect(() => {
    if (first.current) return void (first.current = false)
    if (!onSaveText) return
    const t = setTimeout(() => onSaveText({ headline, sub, caption }), 800)
    return () => clearTimeout(t)
  }, [headline, sub, caption])

  // Previews size themselves to the card, so they fit any screen width.
  const boxRef = useRef(null)
  const [boxW, setBoxW] = useState(300)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setBoxW(Math.floor(e.contentRect.width)))
    ro.observe(boxRef.current)
    return () => ro.disconnect()
  }, [])

  // On wide screens the card is side by side (preview | text and buttons), and
  // the preview column is sized so the whole card fits the screen's height.
  const [screen, setScreen] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  useEffect(() => {
    const on = () => setScreen({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  const wide = screen.w >= 1024
  // Wide: the label row and card padding. Narrow (phones): the buttons too,
  // since they sit under the preview.
  const maxPreviewH = Math.max(300, screen.h - (wide ? 190 : 250))
  // On phones the text fields fold away so the card fits one screen.
  const [editing, setEditing] = useState(false)
  // carousels: the slide row and dots sit under the preview
  const colW = Math.round(Math.min(560, ((maxPreviewH - (format === 'carousel' ? 40 : 0)) * size.w) / size.h))

  const postRef = useRef(null)
  const stripRef = useRef(null)
  const beatRefs = useRef([])
  const frontRefs = useRef([])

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
        const fronts = []
        for (const node of beatRefs.current.slice(0, beats.length)) overlays.push(await nodeToPng(node, size.w, size.h))
        for (const node of frontRefs.current.slice(0, beats.length)) fronts.push(await nodeToPng(node, size.w, size.h))
        const { url, ext } = await composeReel({ segments: reelSegments(result), seconds: result.seconds, overlays, fronts })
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
    <article className="flex min-w-0 flex-col rounded-2xl bg-white p-4 shadow-[0_1px_0_rgba(74,35,20,0.06),0_12px_40px_-20px_rgba(74,35,20,0.25)] sm:p-5 lg:flex-row lg:gap-6">
      <div className="min-w-0 shrink-0" style={wide ? { width: colW } : undefined}>
      <div className="mb-4 flex items-center justify-between gap-3 text-xs uppercase tracking-[0.2em] text-stone">
        <span className="min-w-0 truncate">{idea.service}</span>
        <span className="shrink-0">{label || PILLARS[idea.pillar]}</span>
      </div>

      <div ref={boxRef} className="relative mx-auto" style={wide ? undefined : { maxWidth: colW }}>
        {format === 'post' && (
          <Frame ref={postRef} w={size.w} h={size.h} display={boxW} className="rounded-lg">
            <PostTemplate variant={result.variant} idea={idea} layout={result.layouts?.[0]} photo={result.photo} cutout={result.cutout} fill={result.fill} word={word} eyebrow={idea.service} headline={headline} sub={sub} />
          </Frame>
        )}

        {format === 'carousel' && <Carousel idea={idea} photos={result.photos} cutout={result.cutout} layouts={result.layouts} word={word} headline={headline} size={size} stripRef={stripRef} display={boxW} />}

        {format === 'video' && <Reel result={result} beats={beats} size={size} beatRefs={beatRefs} frontRefs={frontRefs} display={boxW} />}

        {loading && result.id && (
          <p className="sr-only">Saving to your library as it finishes.</p>
        )}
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

      </div>

      <div className="flex min-w-0 flex-1 flex-col">
      <div className={`mt-4 flex-1 flex-col gap-3 lg:mt-9 ${wide || editing ? 'flex' : 'hidden'}`}>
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
          rows={4}
          className={`${textField} min-h-28 flex-1 resize-y text-sm leading-relaxed`}
          aria-label="Caption"
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {!wide && (
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            aria-expanded={editing}
            className="col-span-2 -mt-1 h-8 text-sm text-stone underline decoration-espresso/20 underline-offset-4"
          >
            {editing ? 'Hide text and caption' : 'Edit text and caption'}
          </button>
        )}
        <button onClick={download} disabled={busy || loading} className={`${btn.primary} col-span-2`}>
          {busy ? (format === 'video' ? `Rendering (${result.seconds}s)…` : 'Preparing…') : format === 'carousel' ? 'Download slides' : 'Download'}
        </button>
        <button onClick={copy} className={`${btn.secondary} ${onRegenerate ? '' : 'col-span-2'}`}>
          {copied ? 'Copied' : 'Copy caption'}
        </button>
        {onRegenerate && (
          <button onClick={onRegenerate} disabled={loading} className={btn.secondary}>
            New photos
          </button>
        )}
        {onDelete && (
          <button onClick={onDelete} disabled={loading} className={btn.secondary}>
            Delete
          </button>
        )}
      </div>
      </div>
    </article>
  )
}

// Preview of the seamless strip. It scrolls and snaps one slide at a time,
// like Instagram. Arrow buttons, the slide numbers and the keyboard's arrow
// keys move one slide at a time too.
function Carousel({ idea, photos, cutout, layouts, word, headline, size, stripRef, display }) {
  const n = carouselSlides(idea).length
  const scroller = useRef(null)
  const [at, setAt] = useState(0)
  const go = (i) => {
    const k = Math.max(0, Math.min(n - 1, i))
    scroller.current?.scrollTo({ left: k * display, behavior: 'smooth' })
  }
  const onKey = (e) => {
    if (e.key === 'ArrowRight') (e.preventDefault(), go(at + 1))
    if (e.key === 'ArrowLeft') (e.preventDefault(), go(at - 1))
  }
  const arrow = 'btn-3d btn-3d-light absolute! top-1/2 z-10 -translate-y-1/2 grid h-11 w-11 place-items-center rounded-full text-espresso disabled:opacity-0 transition-opacity'
  return (
    <div>
      <div className="relative">
        <div
          ref={scroller}
          tabIndex={0}
          onKeyDown={onKey}
          onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / display))}
          aria-label={`Carousel preview, slide ${at + 1} of ${n}. Use the arrow keys to move.`}
          className="snap-x snap-mandatory overflow-x-auto rounded-lg [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold [&::-webkit-scrollbar]:hidden"
        >
          <div className="relative" style={{ width: n * display }}>
            <Frame ref={stripRef} w={size.w * n} h={size.h} display={n * display}>
              <CarouselStrip idea={idea} photos={photos} cutout={cutout} layouts={layouts} word={word} headline={headline} w={size.w} h={size.h} />
            </Frame>
            {Array.from({ length: n }, (_, i) => (
              <div key={i} className="absolute top-0 h-full snap-start" style={{ left: i * display, width: display }} />
            ))}
          </div>
        </div>
        <button type="button" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous slide" className={`${arrow} left-2`}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden><path d="M11 3 5 9l6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <button
          type="button"
          onClick={() => go(at + 1)}
          disabled={at === n - 1}
          aria-label="Next slide"
          className={`${arrow} right-2`}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden><path d="m7 3 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
      <div className="mt-2 flex items-center justify-center" role="group" aria-label="Slides">
        {Array.from({ length: n }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i)}
            aria-label={`Slide ${i + 1}`}
            aria-current={at === i}
            className="grid h-8 w-6 place-items-center"
          >
            <span className={`block h-2 rounded-full transition-all ${at === i ? 'w-5 bg-espresso' : 'w-2 bg-espresso/25 hover:bg-espresso/45'}`} />
          </button>
        ))}
      </div>
    </div>
  )
}

// The reel's background pieces in order: AI clips if made, otherwise the
// photos (shown with a slow zoom), otherwise nothing (brand gradient).
function reelSegments(result) {
  if (result.clips?.length) return result.clips.map((src) => ({ type: 'video', src }))
  return (result.photos || []).map((src, i) => ({ type: 'image', src, cutout: result.cutouts?.[i] }))
}

function Reel({ result, beats, size, beatRefs, frontRefs, display }) {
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
  // the layout of the shot each beat sits on
  const shotsN = Math.max(1, (result.photos || []).length)
  const layoutOf = (i) => result.layouts?.[Math.min(shotsN - 1, Math.floor((i * shotsN) / beats.length))]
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
          <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg,#fffaf6,#fcd1bf 55%,#f4b597)' }} />
        )}
        {/* text behind the person: solid text, the cut-out person, then a thin outline */}
        <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${scale})` }}>
          <ReelOverlay beat={beats[beat]} beatIndex={beat} total={beats.length} layout={layoutOf(beat)} layer="back" />
        </div>
        {current?.type === 'image' && current.cutout && (
          <img src={current.cutout} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ transform: `scale(${zoom})` }} />
        )}
        <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${scale})` }}>
          <ReelOverlay beat={beats[beat]} beatIndex={beat} total={beats.length} layout={layoutOf(beat)} layer="front" />
        </div>
        <span className="absolute bottom-3 right-3 rounded-md bg-espresso/70 px-3 py-1 text-[10px] uppercase tracking-wider text-cream">
          {total}s{current?.type === 'image' ? ' · photo motion' : ''}
        </span>
      </div>

      {/* Full-size overlay layers used only for export */}
      <div aria-hidden className="pointer-events-none fixed -left-[99999px] top-0">
        {beats.map((b, i) => (
          <div key={i} ref={(el) => (beatRefs.current[i] = el)}>
            <ReelOverlay beat={b} beatIndex={i} total={beats.length} layout={layoutOf(i)} layer="back" />
          </div>
        ))}
        {beats.map((b, i) => (
          <div key={`f${i}`} ref={(el) => (frontRefs.current[i] = el)}>
            <ReelOverlay beat={b} beatIndex={i} total={beats.length} layout={layoutOf(i)} layer="front" />
          </div>
        ))}
      </div>
    </div>
  )
}
