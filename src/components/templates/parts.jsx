// Shared building blocks for every template, so all output uses the same
// logo lockup, type scale and spacing.

export function Lockup({ tone = 'light', size = 'md' }) {
  const text = tone === 'light' ? 'text-cream' : 'text-espresso'
  const sub = tone === 'light' ? 'text-cream/80' : 'text-stone'
  const s = size === 'lg' ? { logo: 120, name: 46, loc: 18 } : { logo: 76, name: 30, loc: 13 }
  return (
    <div className="flex items-center gap-5">
      <div className="overflow-hidden rounded-full shrink-0" style={{ width: s.logo, height: s.logo }}>
        <img src={`${import.meta.env.BASE_URL}logo.jpg`} alt="" className="h-full w-full scale-[1.12] object-cover" />
      </div>
      <div className="leading-none">
        <div className={`font-display font-medium ${text}`} style={{ fontSize: s.name }}>
          Ethereal Rejuvenation Clinic
        </div>
        <div className={`mt-2 font-sans uppercase tracking-[0.35em] ${sub}`} style={{ fontSize: s.loc }}>
          Kirkland | Mercer Island
        </div>
      </div>
    </div>
  )
}

// Headline with the last word set in italic: the one typographic flourish
// we allow, used the same way everywhere.
export function Headline({ text, className = '', style }) {
  const words = text.trim().split(' ')
  const last = words.pop()
  return (
    <h1 className={`font-display font-normal leading-[0.98] tracking-[-0.01em] ${className}`} style={style}>
      {words.join(' ')} <em className="italic">{last}</em>
    </h1>
  )
}

export function Rule({ className = '' }) {
  return <div className={`h-[2px] w-24 bg-gold ${className}`} />
}

export function Eyebrow({ children, className = '' }) {
  return (
    <div className={`font-sans text-[22px] font-medium uppercase tracking-[0.3em] ${className}`}>{children}</div>
  )
}

// Photo layer. With no photo (demo mode, or still loading) it falls back to a
// soft brand gradient so layouts can be reviewed without an API key.
export function Photo({ src, className = '', style }) {
  // absolute-positioned photos keep their own positioning; others need
  // relative so the grain layer sits on top of them
  const pos = className.includes('absolute') ? '' : 'relative'
  if (!src) {
    return (
      <div
        className={`grain ${pos} overflow-hidden ${className}`}
        style={{ background: 'radial-gradient(120% 90% at 30% 20%, #fbf6f1 0%, #f7d4c7 55%, #e9b8a6 100%)', ...style }}
      />
    )
  }
  return (
    <div className={`grain ${pos} overflow-hidden ${className}`} style={style}>
      <img src={src} alt="" crossOrigin="anonymous" className="h-full w-full object-cover" />
    </div>
  )
}
