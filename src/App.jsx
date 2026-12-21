import { useEffect, useRef, useState } from 'react'
import { MOTION_STYLE, PHOTO_STYLE, SIZES } from './brand/brand.js'
import { IDEAS, SERVICES, buildCaption } from './content/ideas.js'
import { generateImage, generateVideo, getHealth } from './lib/api.js'
import ResultCard from './components/ResultCard.jsx'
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

  return (
    <div className="min-h-screen">
      <header className="border-b border-espresso/10 bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <img src={`${import.meta.env.BASE_URL}logo.jpg`} alt="" className="h-11 w-11 rounded-full object-cover" />
            <div className="leading-tight">
              <div className="font-display text-xl">Ethereal Content Studio</div>
              <div className="text-[11px] uppercase tracking-[0.3em] text-stone">Kirkland | Mercer Island</div>
            </div>
          </div>
          {health && (
            <span
              className={`rounded-full px-3 py-1 text-xs ${live ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}
            >
              {live
                ? 'Generators connected'
                : health.static
                  ? 'Preview: layouts only, no AI photos'
                  : health.offline
                    ? 'API server not running'
                    : 'Preview mode: add API key'}
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <section className="rounded-3xl bg-white p-8 shadow-[0_12px_40px_-24px_rgba(58,46,42,0.35)]">
          <h2 className="font-display text-4xl">What are we posting today?</h2>
          <p className="mt-1 text-stone">Pick a format and get a few on-brand options to choose from.</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {FORMATS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFormat(f.id)}
                className={`rounded-2xl border px-5 py-4 text-left transition ${
                  format === f.id ? 'border-espresso bg-espresso text-cream' : 'border-espresso/15 hover:border-espresso/40'
                }`}
              >
                <div className="font-display text-2xl">{f.label}</div>
                <div className={`text-sm ${format === f.id ? 'text-cream/70' : 'text-stone'}`}>{f.hint}</div>
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-end gap-4">
            <label className="text-sm">
              <span className="mb-1 block text-stone">Focus</span>
              <select
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="rounded-full border border-espresso/15 bg-cream px-4 py-2"
              >
                <option value="all">Surprise me</option>
                {SERVICES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-stone">Options</span>
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="rounded-full border border-espresso/15 bg-cream px-4 py-2"
              >
                {[1, 2, 3, 4].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            {format === 'video' && (
              <label className="flex items-center gap-2 pb-2 text-sm">
                <input type="checkbox" checked={aiVideo} onChange={(e) => setAiVideo(e.target.checked)} />
                AI motion video <span className="text-stone">(off = cheaper photo-zoom reel)</span>
              </label>
            )}
            <button
              onClick={generate}
              className="ml-auto rounded-full bg-gold px-8 py-3 font-medium text-white shadow-sm transition hover:brightness-95"
            >
              Generate
            </button>
          </div>
        </section>

        {results.length > 0 && (
          <section className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
