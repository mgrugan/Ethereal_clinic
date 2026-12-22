import { useEffect, useState } from 'react'

// A small bar pinned to the bottom of the screen while the results are in
// view: which option is showing, and buttons to jump to the next or previous
// one, so nobody misses that more than one was made.
export default function ResultsNav({ count, listId = 'results' }) {
  const [at, setAt] = useState(0)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const list = document.getElementById(listId)
    if (!list) return
    const cards = [...list.querySelectorAll(':scope > article')]
    const seen = new Map()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target, e.intersectionRatio)
        let best = 0
        let ratio = 0
        cards.forEach((c, i) => {
          const r = seen.get(c) || 0
          if (r > ratio) [best, ratio] = [i, r]
        })
        setAt(best)
        setShown(ratio > 0)
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    )
    cards.forEach((c) => io.observe(c))
    return () => io.disconnect()
  }, [count, listId])

  if (count < 2) return null
  const go = (i) => {
    const cards = document.getElementById(listId)?.querySelectorAll(':scope > article')
    cards?.[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const btn = 'btn-3d btn-3d-light grid h-10 w-10 place-items-center rounded-full text-espresso disabled:opacity-35'

  return (
    <nav
      aria-label="Options"
      className={`fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center lg:left-auto lg:right-6 lg:translate-x-0 gap-3 rounded-full bg-white/90 py-1.5 pl-4 pr-1.5 shadow-[0_10px_30px_-10px_rgba(58,46,42,0.45)] ring-1 ring-espresso/10 backdrop-blur transition duration-300 sm:bottom-6 ${shown ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}
    >
      <span className="whitespace-nowrap text-sm text-espresso" aria-live="polite">
        Option {at + 1} of {count}
      </span>
      <button type="button" className={btn} onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous option">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M3 10l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <button type="button" className={btn} onClick={() => go(at + 1)} disabled={at === count - 1} aria-label="Next option">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    </nav>
  )
}
