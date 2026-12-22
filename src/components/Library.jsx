import { useState } from 'react'
import ResultCard from './ResultCard.jsx'
import ResultsNav from './ResultsNav.jsx'
import { btn, panel } from './ui.js'

const FORMAT_NAME = { post: 'Post', carousel: 'Carousel', video: 'Reel' }
const FILTERS = [
  ['all', 'All'],
  ['post', 'Posts'],
  ['carousel', 'Carousels'],
  ['video', 'Reels'],
]
const PAGE = 6

const when = (iso) =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

// Everything generated so far, newest first. Jobs keep running on the server,
// so anything she started and walked away from turns up here when it's done.
export default function Library({ items, live, onSaveText, onDelete, onNew }) {
  const [filter, setFilter] = useState('all')
  const [shown, setShown] = useState(PAGE)
  const list = items.filter((e) => filter === 'all' || e.format === filter)
  const working = items.filter((e) => e.status === 'working').length

  return (
    <section id="options" className="animate-rise scroll-mt-6">
      <div className={`${panel} p-5 sm:p-8`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-3xl leading-tight sm:text-4xl">Library</h2>
            <p className="mt-2 text-sm text-stone sm:text-base">
              {live
                ? 'Everything you make is saved here, even if you close the page while it is still being made.'
                : 'The library works on the live app, once the generators are connected.'}
              {working > 0 && ` ${working} still being made.`}
            </p>
          </div>
          <button type="button" onClick={onNew} className={`${btn.secondary} shrink-0`}>
            Make something new
          </button>
        </div>
        {items.length > 0 && (
          <div className="mt-6 grid grid-cols-4 gap-2 sm:flex sm:flex-wrap" role="group" aria-label="Show">
            {FILTERS.map(([id, name]) => (
              <button
                key={id}
                type="button"
                aria-pressed={filter === id}
                onClick={() => {
                  setFilter(id)
                  setShown(PAGE)
                }}
                className={`${filter === id ? btn.primary : btn.secondary} min-h-10 px-1! text-[13px] sm:px-4! sm:text-sm`}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>

      {live && list.length === 0 && (
        <p className="mt-8 text-center text-stone">Nothing here yet. Pick Post, Carousel or Video to make the first one.</p>
      )}

      <div id="library-list" className="mt-8 grid grid-cols-1 gap-6 sm:mt-12 md:grid-cols-2 lg:grid-cols-1">
        {list.slice(0, shown).map((e) => (
          <ResultCard
            key={e.id}
            result={e}
            format={e.format}
            label={`${FORMAT_NAME[e.format]} · ${when(e.createdAt)}`}
            onSaveText={(text) => onSaveText(e.id, text)}
            onDelete={() => confirm('Delete this from the library?') && onDelete(e.id)}
          />
        ))}
      </div>
      <ResultsNav count={Math.min(shown, list.length)} listId="library-list" />
      {list.length > shown && (
        <div className="mt-8 text-center">
          <button type="button" onClick={() => setShown((n) => n + PAGE)} className={btn.secondary}>
            Show more
          </button>
        </div>
      )}
    </section>
  )
}
