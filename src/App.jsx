import { useEffect, useRef, useState } from 'react'
import { MOTION_STYLE, PHOTO_STYLE, SIZES } from './brand/brand.js'
import { IDEAS, SERVICES, buildCaption } from './content/ideas.js'
import { generateImage, generateVideo, getHealth } from './lib/api.js'
import ResultCard from './components/ResultCard.jsx'
import { btn, field, label, panel } from './components/ui.js'
import { POST_VARIANTS } from './components/templates/PostTemplate.jsx'

const FORMATS = [
  { id: 'post', label: 'Post', hint: 'Single 4:5 image' },
  { id: 'carousel', label: 'Carousel', hint: 'Swipeable slides' },
  { id: 'video', label: 'Video', hint: '9:16 reel' },
]

function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function App() {
  const [health, setHealth] = useState(null)
  const [format, setFormat] = useState('post')
  const [service, setService] = useState('all')
  const [count, setCount] = useState(3)
  const [aiVideo, setAiVideo] = useState(true)
  const [results, setResults] = useState([])
  const [batchFormat, setBatchFormat] = useState('post')
  const recent = useRef([])

  useEffect(() => {
    getHealth().then(setHealth)
  }, [])

  const live = Boolean(health?.fal)
  const update = (key, patch) => setResults((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)))

  async function produce(r, fmt) {
    if (!live) return update(r.key, { status: 'ready' })
    try {
      update(r.key, { status: 'photo', error: null, video: null })
      const img = await generateImage(`${r.idea.scene}, ${PHOTO_STYLE}`, SIZES[fmt].aspect)
      update(r.key, { photo: img.src, photoUrl: img.url, status: 'ready' })
      if (fmt === 'video' && aiVideo) {
        update(r.key, { status: 'video' })
        const vid = await generateVideo(`${r.idea.motion}, ${MOTION_STYLE}`, img.url, (s) => update(r.key, { status: s }))
        update(r.key, { video: vid.src, status: 'ready' })
      }
    } catch (e) {
      update(r.key, { status: 'ready', error: e.message })
    }
  }

  function generate() {
    const pool = IDEAS.filter((i) => service === 'all' || i.service === service)
    const fresh = pool.filter((i) => !recent.current.includes(i.id))
    const picks = [...shuffle(fresh), ...shuffle(pool.filter((i) => !fresh.includes(i)))].slice(0, count)
    recent.current = [...picks.map((p) => p.id), ...recent.current].slice(0, 12)

    const batch = picks.map((idea, n) => ({
      key: `${idea.id}-${Date.now()}-${n}`,
      idea,
      variant: POST_VARIANTS[n % POST_VARIANTS.length],
      caption: buildCaption(idea),
      status: live ? 'photo' : 'ready',
      photo: null,
      video: null,
    }))
    setBatchFormat(format)
    setResults(batch)
    batch.forEach((r) => produce(r, format))
  }

  const badge = !health
    ? null
    : live
      ? { long: 'Generators connected', short: 'Connected', tone: 'bg-emerald-50 text-emerald-700' }
      : health.static
        ? { long: 'Preview: layouts only, no AI photos', short: 'Preview', tone: 'bg-amber-50 text-amber-800' }
        : health.offline
          ? { long: 'API server not running', short: 'Offline', tone: 'bg-amber-50 text-amber-800' }
          : { long: 'Preview mode: add API key', short: 'Preview', tone: 'bg-amber-50 text-amber-800' }

  return (
    <div className="min-h-screen">
      <header className="border-b border-espresso/10 bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <img src={`${import.meta.env.BASE_URL}logo.jpg`} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover sm:h-11 sm:w-11" />
            <div className="min-w-0 leading-tight">
              <div className="truncate font-display text-lg sm:text-xl">Ethereal Content Studio</div>
              <div className="hidden text-[11px] uppercase tracking-[0.3em] text-stone sm:block">Kirkland | Mercer Island</div>
            </div>
          </div>
          {badge && (
            <span className={`shrink-0 rounded-full px-3 py-1 text-xs ${badge.tone}`} title={badge.long}>
              <span className="sm:hidden">{badge.short}</span>
              <span className="hidden sm:inline">{badge.long}</span>
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <section className={`${panel} p-5 sm:p-8`}>
          <h2 className="font-display text-3xl leading-tight sm:text-4xl">What are we posting today?</h2>
          <p className="mt-2 text-sm text-stone sm:text-base">Pick a format and get a few on-brand options to choose from.</p>

          <div className="mt-6 grid grid-cols-3 gap-3">
            {FORMATS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFormat(f.id)}
                aria-pressed={format === f.id}
                className={`rounded-2xl border px-3 py-4 text-center transition sm:px-5 sm:text-left ${
                  format === f.id ? 'border-espresso bg-espresso text-cream' : 'border-espresso/15 hover:border-espresso/40'
                }`}
              >
                <div className="font-display text-xl sm:text-2xl">{f.label}</div>
                <div className={`mt-1 hidden text-sm sm:block ${format === f.id ? 'text-cream/70' : 'text-stone'}`}>{f.hint}</div>
              </button>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-[1fr_auto] gap-3 sm:flex sm:flex-wrap sm:items-end sm:gap-4">
            <label className="min-w-0 sm:w-56">
              <span className={label}>Focus</span>
              <select value={service} onChange={(e) => setService(e.target.value)} className={field}>
                <option value="all">Surprise me</option>
                {SERVICES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="w-24">
              <span className={label}>Options</span>
              <select value={count} onChange={(e) => setCount(Number(e.target.value))} className={field}>
                {[1, 2, 3, 4].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            {format === 'video' && (
              <label className="col-span-2 flex min-h-11 items-center gap-3 text-sm">
                <input type="checkbox" checked={aiVideo} onChange={(e) => setAiVideo(e.target.checked)} className="h-4 w-4 accent-gold" />
                <span>
                  AI motion video <span className="text-stone">(off = cheaper photo-zoom reel)</span>
                </span>
              </label>
            )}
            <button onClick={generate} className={`${btn.accent} col-span-2 w-full sm:ml-auto sm:w-auto`}>
              Generate
            </button>
          </div>
        </section>

        {results.length > 0 && (
          <section className="mt-8 grid grid-cols-1 gap-6 sm:mt-12 md:grid-cols-2 lg:grid-cols-3">
            {results.map((r) => (
              <ResultCard
                key={r.key}
                result={r}
                format={batchFormat}
                onRegenerate={live ? () => produce({ ...r, video: null }, batchFormat) : null}
              />
            ))}
          </section>
        )}
      </main>
    </div>
  )
}
