import { useEffect, useRef, useState } from 'react'
import { CLIP_SECONDS, EXTRA_MOTIONS, EXTRA_SHOTS, MAX_REEL_SECONDS, MOTION_STYLE, PHOTO_STYLE, SIZES } from './brand/brand.js'
import { IDEAS, SERVICES, buildCaption } from './content/ideas.js'
import { generateImage, generateVideo, getHealth, getUsage, setPassword } from './lib/api.js'
import ResultCard from './components/ResultCard.jsx'
import { btn, field, label, panel } from './components/ui.js'
import Select from './components/Select.jsx'
import FormatHero from './components/FormatHero.jsx'
import { POST_VARIANTS } from './components/templates/PostTemplate.jsx'

const FORMATS = [
  { id: 'post', label: 'Post', hint: 'Single image', detail: '4:5 · 1080 × 1350' },
  { id: 'carousel', label: 'Carousel', hint: 'Swipeable slides', detail: 'Seamless, up to 6 slides' },
  { id: 'video', label: 'Video', hint: '9:16 reel', detail: '5 to 20 seconds' },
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
  const [seconds, setSeconds] = useState(10)
  const [results, setResults] = useState([])
  const [batchFormat, setBatchFormat] = useState('post')
  const recent = useRef([])

  const [pass, setPass] = useState('')
  const [passError, setPassError] = useState('')

  useEffect(() => {
    getHealth().then((h) => {
      setHealth(h)
      if (h.fal) refreshUsage()
    })
  }, [])

  // Connected and unlocked: the spend total only loads once the password
  // (if one is set on the server) has been accepted.
  const live = Boolean(health?.fal && health?.usage)
  const locked = Boolean(health?.fal && !health?.usage)

  async function unlock(e) {
    e.preventDefault()
    setPassword(pass)
    try {
      const u = await getUsage()
      setHealth((h) => ({ ...h, usage: u }))
      setPassError('')
      setPass('')
    } catch (err) {
      setPassword('')
      setPassError(err.message)
    }
  }
  const update = (key, patch) => setResults((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)))

  const refreshUsage = () =>
    getUsage().then(
      (u) => setHealth((h) => ({ ...h, usage: u })),
      (err) => err.status === 401 && setHealth((h) => ({ ...h, usage: null })),
    )

  // What one click of Generate will cost, from the server's price list.
  const costs = health?.usage?.costs
  const clipsPerReel = seconds / CLIP_SECONDS
  const estimate = !costs
    ? 0
    : format === 'video'
      ? count * clipsPerReel * (costs.image + (aiVideo ? costs.clip : 0))
      : count * costs.image
  const left = health?.usage ? health.usage.budget - health.usage.spent : 0
  const overBudget = live && estimate > left + 1e-9

  async function produce(r, fmt) {
    if (!live) return update(r.key, { status: 'ready' })
    const n = fmt === 'video' ? r.seconds / CLIP_SECONDS : 1
    const progress = (text) => update(r.key, { progress: text })
    try {
      update(r.key, { status: 'working', error: null, photos: [], clips: [], photo: null })
      progress(n > 1 ? `Creating photos (0 of ${n})…` : 'Creating photo…')
      let made = 0
      const photos = await Promise.all(
        Array.from({ length: n }, async (_, i) => {
          const shot = i ? `, ${EXTRA_SHOTS[(i - 1) % EXTRA_SHOTS.length]}` : ''
          const img = await generateImage(`${r.idea.scene}${shot}, ${PHOTO_STYLE}`, SIZES[fmt].photoAspect || SIZES[fmt].aspect)
          if (n > 1) progress(`Creating photos (${++made} of ${n})…`)
          return img
        }),
      )
      update(r.key, { photos: photos.map((p) => p.src), photo: photos[0].src })

      if (fmt === 'video' && r.aiVideo) {
        let animated = 0
        progress(`Animating clips (0 of ${n}), 1 to 3 min…`)
        const clips = await Promise.all(
          photos.map(async (img, i) => {
            const motion = i ? `${EXTRA_MOTIONS[(i - 1) % EXTRA_MOTIONS.length]}, natural subtle movement` : r.idea.motion
            const v = await generateVideo(`${motion}, ${MOTION_STYLE}`, img.url)
            progress(`Animating clips (${++animated} of ${n}), 1 to 3 min…`)
            return v.src
          }),
        )
        update(r.key, { clips })
      }
      update(r.key, { status: 'ready' })
    } catch (e) {
      update(r.key, { status: 'ready', error: e.message })
    } finally {
      refreshUsage()
    }
  }

  function generate() {
    if (overBudget) return
    const pool = IDEAS.filter((i) => service === 'all' || i.service === service)
    const fresh = pool.filter((i) => !recent.current.includes(i.id))
    const picks = [...shuffle(fresh), ...shuffle(pool.filter((i) => !fresh.includes(i)))].slice(0, count)
    recent.current = [...picks.map((p) => p.id), ...recent.current].slice(0, 12)

    const batch = picks.map((idea, n) => ({
      key: `${idea.id}-${Date.now()}-${n}`,
      idea,
      variant: POST_VARIANTS[n % POST_VARIANTS.length],
      caption: buildCaption(idea),
      status: live ? 'working' : 'ready',
      progress: 'Starting…',
      seconds,
      aiVideo,
      photo: null,
      photos: [],
      clips: [],
    }))
    setBatchFormat(format)
    setResults(batch)
    batch.forEach((r) => produce(r, format))
  }

  const badge = !health
    ? null
    : locked
      ? { long: 'Locked: enter the password below', short: 'Locked', tone: 'bg-amber-50 text-amber-800' }
      : live
      ? {
          long: `Connected · $${health.usage.spent.toFixed(2)} of $${health.usage.budget} used this month`,
          short: `$${health.usage.spent.toFixed(2)} / $${health.usage.budget}`,
          tone: 'bg-emerald-50 text-emerald-700',
        }
      : health.static
        ? { long: 'Preview: layouts only, no AI photos', short: 'Preview', tone: 'bg-amber-50 text-amber-800' }
        : health.offline
          ? { long: 'API server not running', short: 'Offline', tone: 'bg-amber-50 text-amber-800' }
          : { long: 'Preview mode: add API key', short: 'Preview', tone: 'bg-amber-50 text-amber-800' }

  return (
    <div className="min-h-screen">
      <FormatHero
        formats={FORMATS}
        value={format}
        onChange={(f) => {
          setFormat(f)
          // let the card lift first, then bring the options into view
          setTimeout(() => document.getElementById('options')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350)
        }}
        topLeft={
          <div className="flex min-w-0 items-center gap-3">
            <img src={`${import.meta.env.BASE_URL}logo.jpg`} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover sm:h-11 sm:w-11" />
            <div className="min-w-0 leading-tight">
              <div className="truncate font-display text-lg sm:text-xl">Ethereal Content Studio</div>
              <div className="hidden text-[11px] uppercase tracking-[0.3em] text-stone sm:block">Kirkland | Mercer Island</div>
            </div>
          </div>
        }
        topRight={
          badge && (
            <span className={`shrink-0 rounded-full px-3 py-1 text-xs ${badge.tone}`} title={badge.long}>
              <span className="sm:hidden">{badge.short}</span>
              <span className="hidden sm:inline">{badge.long}</span>
            </span>
          )
        }
      />

      <main className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 sm:pb-16">
        <section id="options" className={`${panel} scroll-mt-6 p-5 sm:p-8`}>
          {locked ? (
            <form onSubmit={unlock} className="max-w-md">
              <h2 className="font-display text-3xl leading-tight sm:text-4xl">Enter password</h2>
              <p className="mt-2 text-sm text-stone sm:text-base">This keeps anyone else from using the generators on your account.</p>
              <label className="mt-6 block">
                <span className={label}>Password</span>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  className={field}
                  required
                />
              </label>
              {passError && <p className="mt-3 text-sm text-red-700">{passError}</p>}
              <button type="submit" className={`${btn.primary} mt-4 w-full sm:w-auto`}>
                Unlock
              </button>
            </form>
          ) : (
            <>
            <h2 className="font-display text-3xl leading-tight sm:text-4xl">
              {FORMATS.find((f) => f.id === format).label} options
            </h2>
            <p className="mt-2 text-sm text-stone sm:text-base">
              Choose a focus and how many options you want. Change the post type with the cards above.
            </p>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:gap-6">
              <div className="grid grid-cols-[1fr_auto] gap-3 sm:flex sm:gap-6">
                <label className="min-w-0 sm:w-56">
                  <span className={label}>Focus</span>
                  <Select value={service} onChange={(e) => setService(e.target.value)}>
                    <option value="all">Surprise me</option>
                    {SERVICES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </Select>
                </label>
                <label className="w-24">
                  <span className={label}>Options</span>
                  <Select value={count} onChange={(e) => setCount(Number(e.target.value))}>
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </Select>
                </label>
              </div>
              {format === 'video' && (
                <div className="grid gap-3 sm:flex sm:items-end sm:gap-6">
                  <label className="block sm:w-80">
                    <span className={`${label} flex justify-between`}>
                      <span>Reel length</span>
                      <span className="text-espresso">{seconds} seconds</span>
                    </span>
                    <input
                      type="range"
                      min={CLIP_SECONDS}
                      max={MAX_REEL_SECONDS}
                      step={CLIP_SECONDS}
                      value={seconds}
                      onChange={(e) => setSeconds(Number(e.target.value))}
                      className="h-11 w-full accent-gold"
                    />
                    <span className="flex justify-between text-xs text-stone">
                      {Array.from({ length: MAX_REEL_SECONDS / CLIP_SECONDS }, (_, i) => (
                        <span key={i}>{(i + 1) * CLIP_SECONDS}s</span>
                      ))}
                    </span>
                  </label>
                  <label className="flex min-h-11 items-center gap-3 text-sm">
                    <input type="checkbox" checked={aiVideo} onChange={(e) => setAiVideo(e.target.checked)} className="h-4 w-4 accent-gold" />
                    <span>
                      AI motion video <span className="text-stone">(off = cheaper photo-zoom reel)</span>
                    </span>
                  </label>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-4 border-t border-espresso/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className={`text-sm ${overBudget ? 'text-red-700' : 'text-stone'}`}>
                {!live
                  ? 'Preview mode: nothing is charged.'
                  : overBudget
                    ? `This would cost about $${estimate.toFixed(2)}, but only $${left.toFixed(2)} of this month's $${health.usage.budget} is left. Try fewer options or a shorter reel.`
                    : `Estimated cost: $${estimate.toFixed(2)}. $${left.toFixed(2)} of $${health.usage.budget} left this month.`}
              </p>
              <button onClick={generate} disabled={overBudget} className={`${btn.accent} w-full shrink-0 sm:w-auto`}>
                Generate
              </button>
            </div>
            </>
          )}
        </section>

        {results.length > 0 && (
          <section className="mt-8 grid grid-cols-1 gap-6 sm:mt-12 md:grid-cols-2 lg:grid-cols-3">
            {results.map((r) => (
              <ResultCard
                key={r.key}
                result={r}
                format={batchFormat}
                onRegenerate={live ? () => produce(r, batchFormat) : null}
              />
            ))}
          </section>
        )}
      </main>
    </div>
  )
}
