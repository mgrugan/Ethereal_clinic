import { useEffect, useRef, useState } from 'react'
import { BRIEF_MAX, CLIP_SECONDS, DEPTH_FRAMING, EXTRA_SHOTS, MAX_REEL_SECONDS, MOTION_STYLE, SIZES, cleanBrief, coverPrompt, panoramaPrompt, photoPrompt } from './brand/brand.js'
import { IDEAS, SERVICES, buildCaption, displayWord } from './content/ideas.js'
import { pickWord, reelPlan } from './content/stories.js'
import { PRODUCTS, productPrompt } from './content/products.js'
import { REAL_FOCUS, realIdeas } from './content/real.js'
import { deleteEntry, getEntry, getHealth, getLibrary, getUsage, saveEntryText, setPassword, startJob } from './lib/api.js'
import Library from './components/Library.jsx'
import ResultsNav from './components/ResultsNav.jsx'
import ResultCard from './components/ResultCard.jsx'
import { btn, field, label, panel, textField } from './components/ui.js'
import Select from './components/Select.jsx'
import FormatHero from './components/FormatHero.jsx'
import ShinyButton from './components/ShinyButton.jsx'
import { POST_VARIANTS } from './components/templates/PostTemplate.jsx'
import { carouselSlides } from './components/templates/SlideTemplate.jsx'

const card = (name) => `${import.meta.env.BASE_URL}cards/${name}.webp`
const FORMATS = [
  { id: 'post', label: 'Post', hint: 'Single image', detail: '4:5', image: card('post') },
  { id: 'carousel', label: 'Carousel', hint: 'Swipeable', detail: 'up to 6 slides', image: card('carousel') },
  { id: 'video', label: 'Video', hint: 'Reel', detail: '5 to 20 s', image: card('video') },
  { id: 'library', label: 'Library', hint: 'Everything made', detail: 'download any time', image: card('library') },
]

// A saved library entry back into the shape the result cards use.
export const fromEntry = (e) => ({ ...e, key: e.id, idea: IDEAS.find((i) => i.id === e.ideaId) || IDEAS[0] })

// Ideas whose words overlap her description come first, so the headline
// and caption match what she asked for. Ties keep their shuffled order.
function byBrief(ideas, brief) {
  const words = new Set(brief.toLowerCase().match(/[a-z]{4,}/g) || [])
  if (!words.size) return ideas
  const score = (i) =>
    ([i.service, i.hook, i.headline, i.sub, i.scene, ...i.tags].join(' ').toLowerCase().match(/[a-z]{4,}/g) || []).filter((w) => words.has(w)).length
  return ideas.map((i) => [i, score(i)]).sort((a, b) => b[1] - a[1]).map(([i]) => i)
}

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
  // The options panel stays hidden until a card (or Set options) is tapped.
  const [open, setOpen] = useState(false)
  const [service, setService] = useState('all')
  const [count, setCount] = useState(3)
  const [aiVideo, setAiVideo] = useState(true)
  // off: the video model makes the scene itself (text to video)
  const [fromPhoto, setFromPhoto] = useState(false)
  const [seconds, setSeconds] = useState(10)
  const [brief, setBrief] = useState('')
  const [results, setResults] = useState([])
  const [batchFormat, setBatchFormat] = useState('post')
  // 'options' (the generator) or 'library' (everything made so far)
  const [view, setView] = useState('options')
  const [library, setLibrary] = useState([])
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

  const loadLibrary = () =>
    getLibrary().then(
      (l) => {
        setLibrary(l.items.map(fromEntry))
        setHealth((h) => ({ ...h, usage: l.usage }))
      },
      () => {},
    )
  useEffect(() => {
    if (live) loadLibrary()
  }, [live])

  // While anything is still being made, check on it every few seconds.
  const working = [...results, ...library].some((r) => r.status === 'working' && r.id)
  useEffect(() => {
    if (!working) return
    const t = setInterval(async () => {
      const ids = new Set([...results, ...library].filter((r) => r.status === 'working' && r.id).map((r) => r.id))
      for (const id of ids) {
        try {
          const e = fromEntry(await getEntry(id))
          setResults((rs) => rs.map((r) => (r.id === id ? { ...r, ...e, key: r.key, caption: r.caption } : r)))
          setLibrary((ls) => ls.map((r) => (r.id === id ? e : r)))
          if (e.status !== 'working') refreshUsage()
        } catch {}
      }
    }, 4000)
    return () => clearInterval(t)
  }, [working, results, library])

  const refreshUsage = () =>
    getUsage().then(
      (u) => setHealth((h) => ({ ...h, usage: u })),
      (err) => err.status === 401 && setHealth((h) => ({ ...h, usage: null })),
    )

  // What one click of Generate will cost, from the server's price list.
  const costs = health?.usage?.costs
  // A carousel is one panorama plus a cutout of the cover.
  const cut = costs?.cutout || 0
  const estimate = !costs || (REAL_FOCUS[service] && format !== 'video')
    ? 0
    : format === 'video'
      ? count * ((aiVideo && !fromPhoto ? 0 : costs.image) + (aiVideo ? (seconds / CLIP_SECONDS) * costs.clip : 0))
      : format === 'carousel'
        ? count * (costs.image + (costs.edit || costs.panorama || 0) + cut)
        : count * (costs.image + cut)
  const left = health?.usage ? health.usage.budget - health.usage.spent : 0
  const overBudget = live && estimate > left + 1e-9

  // Who is on a carousel's cover: her description, or the idea's problem shot
  // when it shows a person (it matches the problem headline), or its scene.
  function carouselCover(r) {
    if (r.brief) return r.brief
    const problem = r.idea.story?.problem?.shot || ''
    return /\b(woman|man|she|her)\b/.test(problem) ? problem : r.idea.scene.replace(/ from the reference image/g, '')
  }

  // The photo prompts for one result: one per photo it needs.
  function photoPrompts(r, fmt) {
    // with a product, the real product photo goes along and the prompt says
    // to keep it exactly as it is
    const product = r.idea.product ? productPrompt(r.idea.product) : ''
    const subject = [r.brief || r.idea.scene, product].filter(Boolean).join(', ')
    // carousel: one panorama for the whole strip
    if (fmt === 'carousel') return [panoramaPrompt(subject, carouselSlides(r.idea).length, Boolean(product), r.idea.story?.solution?.shot)]
    // reel: one scene, filmed in one continuous camera move
    if (fmt === 'video') {
      const { scene, product: p } = reelPlan(r.idea, r.seconds)
      // with no starting photo there is no reference image, so the product is
      // described in words instead (its label may not come out exact)
      const textOnly = r.aiVideo && !r.fromPhoto
      const item = p && (textOnly ? `an Epionce ${PRODUCTS[p].name} (${PRODUCTS[p].looks})` : productPrompt(p))
      const where = textOnly ? scene.replace(/ from the reference image/g, '') : scene
      return [photoPrompt([r.brief || where, item].filter(Boolean).join(', '), r.brief ? 'wide shot with real depth and space around the subject' : '', Boolean(p) && !textOnly)]
    }
    // post: the two layered layouts want the subject central
    const layered = r.variant !== 'arch'
    const shot = r.brief && r.n ? EXTRA_SHOTS[(r.n - 1) % EXTRA_SHOTS.length] : ''
    return [photoPrompt(subject, [layered && !product ? DEPTH_FRAMING : '', shot].filter(Boolean).join(', '), Boolean(product))]
  }

  // Send one option to the server as a job. It keeps going if she leaves.
  async function produce(r, fmt) {
    if (!live) return update(r.key, { status: 'ready' })
    const prompts = photoPrompts(r, fmt)
    const motions =
      fmt === 'video' && r.aiVideo
        ? reelPlan(r.idea, r.seconds).moves.map((m) => `${m}, ${MOTION_STYLE}`)
        : []
    update(r.key, { status: 'working', error: null, progress: 'Starting…', photos: [], clips: [], photo: null, cutout: null })
    try {
      const e = await startJob({
        format: fmt,
        prompts,
        motions,
        // the real product photo, for the shots that show the product
        refs: fmt === 'video' ? [r.aiVideo && !r.fromPhoto ? null : reelPlan(r.idea, r.seconds).product] : [r.idea.product || null],
        // one-take reels: the clip is made in parts of 10 or 5 seconds
        durations: fmt === 'video' && r.aiVideo ? reelPlan(r.idea, r.seconds).parts : undefined,
        aiVideo: r.aiVideo,
        fromPhoto: r.fromPhoto,
        // carousels: the cover's person, made on its own by the realistic model
        cover: fmt === 'carousel' ? coverPrompt(carouselCover(r)) : undefined,
        aspect: SIZES[fmt].photoAspect || SIZES[fmt].aspect,
        slides: fmt === 'carousel' ? carouselSlides(r.idea).length : 0,
        // reels have one clean text layer: the camera moves, so text behind a
        // still cut-out person would not line up
        layered: fmt === 'video' ? false : fmt === 'carousel' || (fmt === 'post' && r.variant !== 'arch'),
        word: r.word,
        beats: r.beats,
        ideaId: r.idea.id,
        variant: r.variant,
        brief: r.brief,
        n: r.n,
        seconds: r.seconds,
        headline: r.idea.headline,
        sub: r.idea.sub,
        caption: r.caption,
      })
      update(r.key, { id: e.id, createdAt: e.createdAt, progress: e.progress })
      setLibrary((ls) => [fromEntry(e), ...ls])
    } catch (e) {
      update(r.key, { status: 'ready', error: e.message })
    } finally {
      refreshUsage()
    }
  }

  function generate() {
    if (overBudget) return
    // Client testimonials and before and afters use the clinic's own words
    // and photos, so there is nothing to generate: they are ready at once.
    if (REAL_FOCUS[service] && format !== 'video') {
      const batch = realIdeas(service, format, count).map((idea, n) => ({
        key: `${idea.id}-${Date.now()}-${n}`,
        idea,
        n,
        variant: service,
        caption: idea.fullCaption,
        status: 'ready',
        photos: [],
        clips: [],
      }))
      setBatchFormat(format)
      setResults(batch)
      setTimeout(() => document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120)
      return
    }
    const pool = IDEAS.filter((i) => service === 'all' || i.service === service)
    const fresh = pool.filter((i) => !recent.current.includes(i.id))
    const want = cleanBrief(brief)
    const picks = byBrief([...shuffle(fresh), ...shuffle(pool.filter((i) => !fresh.includes(i)))], want).slice(0, count)
    recent.current = [...picks.map((p) => p.id), ...recent.current].slice(0, 12)

    const batch = picks.map((idea, n) => ({
      key: `${idea.id}-${Date.now()}-${n}`,
      idea,
      brief: want,
      n,
      variant: POST_VARIANTS[n % POST_VARIANTS.length],
      caption: buildCaption(idea),
      word: format === 'video' ? '' : pickWord(idea, displayWord(idea)),
      beats: format === 'video' ? reelPlan(idea, seconds).beats : [],
      status: live ? 'working' : 'ready',
      progress: 'Starting…',
      seconds,
      aiVideo,
      fromPhoto,
      photo: null,
      photos: [],
      clips: [],
    }))
    setBatchFormat(format)
    setResults(batch)
    batch.forEach((r) => produce(r, format))
    // bring the first result into view
    setTimeout(() => document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120)
  }

  // Open the options panel, then scroll it into view once it has rendered.
  function openOptions(f) {
    if (f === 'library') {
      setView('library')
      if (live) loadLibrary()
    } else {
      if (f) setFormat(f)
      // testimonials and before and afters are posts and carousels only
      if (f === 'video' && REAL_FOCUS[service]) setService('all')
      setView('options')
    }
    setOpen(true)
    setTimeout(() => document.getElementById('options')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), f ? 380 : 60)
  }

  return (
    <div className="min-h-screen">
      <FormatHero formats={FORMATS} value={open ? (view === 'library' ? 'library' : format) : null} onChange={openOptions} onCta={() => openOptions()} />

      {open && (
      <main className="mx-auto min-h-svh max-w-6xl px-4 pb-32 pt-6 sm:px-6 sm:pb-40 sm:pt-10">
        {view === 'library' && !locked ? (
          <Library
            items={library}
            live={live}
            onSaveText={(id, text) => saveEntryText(id, text).catch(() => {})}
            onDelete={async (id) => {
              await deleteEntry(id).catch(() => {})
              setLibrary((ls) => ls.filter((e) => e.id !== id))
            }}
            onNew={() => openOptions(format)}
          />
        ) : (
        <>
        <section id="options" className={`${panel} animate-rise scroll-mt-6 p-5 sm:p-8`}>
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
              Choose a focus and how many options you want. Tap another card above to switch the post type.
            </p>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:gap-x-6 sm:gap-y-4">
              <div className="grid grid-cols-[1fr_auto] gap-3 sm:flex sm:gap-6">
                <label className="min-w-0 sm:w-56">
                  <span className={label}>Focus</span>
                  <Select value={service} onChange={(e) => setService(e.target.value)}>
                    <option value="all">Surprise me</option>
                    {SERVICES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                    {format !== 'video' &&
                      Object.entries(REAL_FOCUS).map(([id, name]) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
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
                <>
                  <label className="block sm:w-56 lg:w-64 xl:w-80">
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
                  {/* sm:mt-6 lines the checkboxes up with the controls, below their labels */}
                  <div className="sm:mt-6">
                    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                      <input type="checkbox" checked={aiVideo} onChange={(e) => setAiVideo(e.target.checked)} className="h-5 w-5 shrink-0 accent-gold" />
                      <span className="leading-snug">
                        AI motion video
                        <span className="block text-xs text-stone">Off makes a cheaper photo-zoom reel</span>
                      </span>
                    </label>
                    {aiVideo && (
                      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                        <input type="checkbox" checked={fromPhoto} onChange={(e) => setFromPhoto(e.target.checked)} className="h-5 w-5 shrink-0 accent-gold" />
                        <span className="leading-snug">
                          Start from a photo
                          <span className="block text-xs text-stone">Off lets the video model make the scene itself</span>
                        </span>
                      </label>
                    )}
                  </div>
                </>
              )}
            </div>

            <label className="mt-6 block">
              <span className={`${label} flex justify-between`}>
                <span>Describe it (optional)</span>
                <span>{brief.length} / {BRIEF_MAX}</span>
              </span>
              <textarea
                value={brief}
                onChange={(e) => setBrief(e.target.value.slice(0, BRIEF_MAX))}
                rows={3}
                placeholder="e.g. a woman in her 40s by a window after a facial, glowing skin, soft winter light"
                className={`${textField} w-full resize-y text-sm sm:text-base`}
              />
              <span className="mt-1.5 block text-xs text-stone">
                Describe the photo you'd like. Leave it blank and we'll pick. Photos always keep the natural film look, and the text is added on top in your fonts.
              </span>
            </label>

            <div className="mt-6 flex flex-col gap-4 border-t border-espresso/10 pt-6 sm:flex-row sm:items-center sm:justify-end">
              {/* Only shown when the monthly cap would be exceeded, so the disabled button makes sense. */}
              {overBudget && (
                <p className="text-sm text-red-700 sm:mr-auto">
                  This month's ${health.usage.budget} limit is almost used up. Try fewer options or a shorter reel.
                </p>
              )}
              <ShinyButton label="Generate" onClick={generate} disabled={overBudget} className="w-full shrink-0 sm:w-auto" />
            </div>
            </>
          )}
        </section>

        {results.length > 0 && live && (
          <p className="mt-8 text-center text-sm text-stone sm:mt-12">
            Everything is saved to your{' '}
            <button type="button" onClick={() => openOptions('library')} className="underline decoration-espresso/30 underline-offset-4 hover:text-espresso">
              library
            </button>{' '}
            as it finishes, so you can close this page and come back.
          </p>
        )}
        {results.length > 1 && (
          <p className="mt-2 text-center text-sm font-medium text-espresso">
            {results.length} options below. Scroll down or use the arrows at the bottom to see them all.
          </p>
        )}
        {results.length > 0 && (
          <section id="results" className="mt-6 grid scroll-mt-6 grid-cols-1 gap-6 sm:mt-12 md:grid-cols-2 lg:grid-cols-1">
            {results.map((r, i) => (
              <ResultCard
                key={r.key}
                label={results.length > 1 ? `Option ${i + 1} of ${results.length}` : undefined}
                result={r}
                format={batchFormat}
                onRegenerate={live && !r.idea.kind ? () => produce(r, batchFormat) : null}
                onSaveText={r.id ? (text) => saveEntryText(r.id, text).catch(() => {}) : null}
              />
            ))}
          </section>
        )}
        <ResultsNav count={results.length} />
        </>
        )}
      </main>
      )}
      <div className="bottom-vignette" aria-hidden="true" />
    </div>
  )
}
