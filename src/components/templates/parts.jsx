import { useId } from 'react'
// Shared building blocks for every template, so all output uses the same
// logo lockup, type scale and spacing.

export function Lockup({ tone = 'light', size = 'md' }) {
  const text = tone === 'light' ? 'text-cream' : 'text-espresso'
  const sub = tone === 'light' ? 'text-cream/80' : 'text-stone'
  const s = size === 'lg' ? { logo: 120, name: 40, loc: 18 } : { logo: 76, name: 27, loc: 13 }
  return (
    <div className="flex items-center gap-5">
      <div className="overflow-hidden rounded-full shrink-0" style={{ width: s.logo, height: s.logo }}>
        <img src={`${import.meta.env.BASE_URL}logo.jpg`} alt="" className="h-full w-full scale-[1.12] object-cover" />
      </div>
      <div className="leading-none">
        <div className={`font-display ${text}`} style={{ fontSize: s.name }}>
          Ethereal Rejuvenation Clinic
        </div>
        <div className={`mt-2 font-sans uppercase tracking-[0.35em] ${sub}`} style={{ fontSize: s.loc }}>
          Kirkland | Mercer Island
        </div>
      </div>
    </div>
  )
}

// Headline in Seravek, paired with Baskerville for subheads, body text
// and tracked capital labels. The same pairing everywhere.
export function Headline({ text, className = '', style }) {
  return (
    <h1 className={`font-display leading-[1.05] tracking-[-0.01em] ${className}`} style={style}>
      {text}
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
        style={{ background: 'radial-gradient(120% 90% at 30% 20%, #fffaf6 0%, #fcd1bf 55%, #f4b597 100%)', ...style }}
      />
    )
  }
  return (
    <div className={`grain ${pos} overflow-hidden ${className}`} style={style}>
      <img src={src} alt="" crossOrigin="anonymous" className="h-full w-full object-cover" />
    </div>
  )
}

// The subject cut out of the photo (transparent PNG), laid exactly over the
// same photo so anything between the two layers sits behind the person.
export function Cutout({ src, className = '', style }) {
  if (!src) return null
  return <img src={src} alt="" crossOrigin="anonymous" className={`pointer-events-none object-cover ${className}`} style={style} />
}

// A word stretched to an exact width, for the big type behind the subject.
export function BigWord({ text, width, size = 300, className = '', style, fill = 'currentColor', weight = 500, tracking = 0.04, outline, ring = '#fffaf6' }) {
  const h = Math.round(size * 0.78)
  const id = useId().replace(/:/g, '')
  return (
    <svg className={className} style={style} width={width} height={h} viewBox={`0 0 ${width} ${h}`} overflow="visible" aria-hidden>
      {outline && (
        // traces only the outside edge of each letter: grow the letters a
        // little, then take the letters themselves away
        <filter id={`hollow-${id}`} x="-5%" y="-10%" width="110%" height="120%">
          <feMorphology in="SourceAlpha" operator="dilate" radius={outline} result="grown" />
          <feComposite in="grown" in2="SourceAlpha" operator="out" result="ring" />
          <feFlood floodColor={ring} />
          <feComposite in2="ring" operator="in" />
        </filter>
      )}
      <text
        x="0"
        y={Math.round(size * 0.74)}
        fontSize={size}
        textLength={width}
        lengthAdjust="spacingAndGlyphs"
        fill={fill}
        filter={outline ? `url(#hollow-${id})` : undefined}
        style={{ fontFamily: 'var(--font-display)', fontWeight: weight, letterSpacing: `${tracking}em` }}
      >
        {text}
      </text>
    </svg>
  )
}

// A long thin arrow, used on carousel covers in place of the word "Swipe".
export function SwipeArrow({ className = '', width = 150 }) {
  return (
    <svg className={className} width={width} height="28" viewBox={`0 0 ${width} 28`} aria-hidden>
      <path d={`M0 14 H${width - 4} M${width - 22} 3 L${width - 3} 14 L${width - 22} 25`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// Draws only a thin outline around whatever is inside (text included),
// tracing the outside of each letter. Used on top of a cut-out person so
// text behind them still reads.
export function Hollow({ children, radius = 3, className = '', style, ring = '#fffaf6' }) {
  const id = 'hl' + useId().replace(/:/g, '')
  return (
    <div className={className} style={{ ...style, filter: `url(#${id})` }}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
        <filter id={id} x="-5%" y="-10%" width="110%" height="120%">
          <feMorphology in="SourceAlpha" operator="dilate" radius={radius} result="grown" />
          <feComposite in="grown" in2="SourceAlpha" operator="out" result="ring" />
          <feFlood floodColor={ring} />
          <feComposite in2="ring" operator="in" />
        </filter>
      </svg>
      {children}
    </div>
  )
}

// Where the text goes and what color it is, worked out by the server from
// each photo: the calmest corner, and whether it is light or dark there.
export const DEFAULT_LAYOUT = { text: 'bottom-left', tone: 'light', word: 'top', wordTone: 'light', logoTone: 'light' }
export const INK = { light: '#fffaf6', dark: '#4a2314' }
export const inkClass = (tone) => (tone === 'dark' ? 'text-espresso' : 'text-cream')
export const glow = (tone) =>
  tone === 'dark' ? '0 2px 28px rgba(255,250,246,0.85), 0 0 2px rgba(255,250,246,0.5)' : '0 2px 30px rgba(51,24,16,0.6), 0 0 2px rgba(51,24,16,0.35)'

// A soft pool of shade (or light, behind dark text) centred on the text, so
// it reads on any photo without darkening the whole picture.
export function Shade({ tone = 'light', x, y, rx, ry, strength = 0.7 }) {
  const c = tone === 'dark' ? '255,250,246' : '51,24,16'
  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        background: `radial-gradient(${rx}px ${ry}px at ${x}px ${y}px, rgba(${c},${strength}) 0%, rgba(${c},${strength * 0.62}) 50%, rgba(${c},${strength * 0.12}) 85%, rgba(${c},0) 100%)`,
      }}
    />
  )
}
