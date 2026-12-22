import { BRAND } from '../../brand/brand.js'
import { resultImage } from '../../content/results.js'
import { Headline, Lockup, SwipeArrow } from './parts.jsx'

// Designs for the clinic's own material: real testimonials and real before
// and after photos. Same type system and colors as every other design.

const asset = (path) => `${import.meta.env.BASE_URL}${path}`
const quoteSize = (text = '') => (text.length < 70 ? 78 : text.length < 120 ? 64 : text.length < 170 ? 54 : 46)

function Grain({ className = '', style, children }) {
  return (
    <div className={`grain relative overflow-hidden ${className}`} style={style}>
      {children}
    </div>
  )
}

// One testimonial: a big quote mark, the client's words, their name.
export function TestimonialBody({ quote, name, w = 1080, h = 1350, top = 0, arrow = false }) {
  return (
    <div className="absolute" style={{ left: 0, top, width: w, height: h }}>
      <div className="absolute left-[72px] top-[56px]">
        <Lockup tone="dark" />
      </div>
      {arrow && <SwipeArrow className="absolute right-[64px] top-[80px] text-espresso/80" width={110} />}
      <div className="absolute inset-x-[84px] flex flex-col justify-center pr-3" style={{ top: 170, bottom: 130 }}>
        <div className="font-display leading-none text-gold" style={{ fontSize: 300, height: 170 }} aria-hidden>
          “
        </div>
        <Headline text={quote} className="text-espresso" style={{ fontSize: quoteSize(quote), lineHeight: 1.12 }} />
        <div className="mt-14 h-[2px] w-24 bg-gold" />
        <div className="mt-8 font-sans text-[26px] uppercase tracking-[0.28em] text-espresso/80">{name}</div>
      </div>
      <div className="absolute bottom-[64px] left-[84px] font-sans text-[20px] uppercase tracking-[0.3em] text-stone">
        Real client review
      </div>
    </div>
  )
}

function Photo({ src, label, width, height }) {
  return (
    <div className="relative overflow-hidden rounded-[18px] shadow-[0_24px_50px_-28px_rgba(74,35,20,0.55)]" style={{ width, height }}>
      <img src={src} alt="" crossOrigin="anonymous" className="h-full w-full object-cover" />
      <span className="absolute left-4 top-4 rounded-[10px] bg-cream/90 px-4 py-2 font-sans text-[18px] uppercase tracking-[0.25em] text-espresso">
        {label}
      </span>
    </div>
  )
}

// One before and after pair, side by side for portrait photos, stacked for
// wide ones, always fitted into the same space.
export function PairPhotos({ result, width = 936, height = 760 }) {
  const wideShots = (result.ratio || 1) >= 1.1
  const gap = 24
  let pw, ph
  if (wideShots) {
    pw = width
    ph = Math.min((height - gap) / 2, width / result.ratio)
  } else {
    pw = (width - gap) / 2
    ph = Math.min(height, pw / result.ratio)
  }
  return (
    <div className={`flex items-center justify-center ${wideShots ? 'flex-col' : ''}`} style={{ width, height, gap }}>
      <Photo src={asset(resultImage(result.id, 'before'))} label="Before" width={pw} height={ph} />
      <Photo src={asset(resultImage(result.id, 'after'))} label="After" width={pw} height={ph} />
    </div>
  )
}

export function ResultBody({ result, headline, sub, w = 1080, h = 1350, arrow = false }) {
  return (
    <div className="absolute inset-0" style={{ width: w, height: h }}>
      <div className="absolute left-[72px] top-[56px]">
        <Lockup tone="dark" />
      </div>
      {arrow && <SwipeArrow className="absolute right-[64px] top-[80px] text-espresso/80" width={110} />}
      <Headline text={headline} className="absolute left-[72px] right-[72px] top-[168px] text-[72px] text-espresso" />
      <div className="absolute left-[72px]" style={{ top: 290 }}>
        <PairPhotos result={result} width={w - 144} height={800} />
      </div>
      <p className="absolute left-[72px] right-[72px] font-sans text-[28px] leading-[1.4] text-stone" style={{ top: 1120 }}>
        {sub}
      </p>
      <div className="absolute bottom-[52px] left-[72px] font-sans text-[18px] uppercase tracking-[0.3em] text-stone/80">
        Real Ethereal client · Results vary
      </div>
    </div>
  )
}

export function RealPost({ kind, idea, headline, sub, w = 1080, h = 1350 }) {
  if (kind === 'testimonials') {
    return (
      <Grain style={{ width: w, height: h, background: 'linear-gradient(160deg,#fde2d6 0%,#fcd1bf 60%,#f8c4ad 100%)' }}>
        <TestimonialBody quote={headline} name={sub} w={w} h={h} />
      </Grain>
    )
  }
  return (
    <Grain className="bg-cream" style={{ width: w, height: h }}>
      <ResultBody result={idea.result} headline={headline} sub={sub} w={w} h={h} />
    </Grain>
  )
}

// Carousel: a cover, one slide per testimonial or result, and the booking
// slide. The background is one flat brand color, so the slides join seamlessly.
export function RealStrip({ idea, headline, w = 1080, h = 1350 }) {
  const slides = idea.slides
  const n = slides.length + 2
  const testimonials = idea.kind === 'testimonials'
  return (
    <Grain
      style={{
        width: n * w,
        height: h,
        background: testimonials ? 'linear-gradient(90deg,#fde2d6,#fcd1bf 50%,#f8c4ad)' : '#fffaf6',
      }}
    >
      {/* cover */}
      <div className="absolute top-0" style={{ left: 0, width: w, height: h }}>
        <div className="absolute left-[72px] top-[56px]">
          <Lockup tone="dark" />
        </div>
        <SwipeArrow className="absolute right-[64px] top-[80px] text-espresso/80" width={110} />
        {testimonials ? (
          <div className="absolute left-[84px] right-[96px] top-[360px]">
            <div className="font-display leading-none text-gold" style={{ fontSize: 380, height: 220 }} aria-hidden>
              “
            </div>
            <Headline text={headline || idea.headline} className="text-[120px] text-espresso" />
            <p className="mt-10 font-sans text-[34px] text-stone">{idea.sub}</p>
          </div>
        ) : (
          <>
            <Headline text={headline || idea.headline} className="absolute left-[72px] right-[72px] top-[168px] text-[84px] text-espresso" />
            <div className="absolute left-[72px]" style={{ top: 330 }}>
              <PairPhotos result={slides[0].result} width={w - 144} height={760} />
            </div>
            <p className="absolute left-[72px] right-[72px] top-[1130px] font-sans text-[30px] text-stone">{idea.sub}</p>
          </>
        )}
      </div>

      {slides.map((s, i) => (
        <div key={i} className="absolute top-0" style={{ left: (i + 1) * w, width: w, height: h }}>
          {testimonials ? (
            <TestimonialBody quote={s.title} name={s.body} w={w} h={h} />
          ) : (
            <ResultBody result={s.result} headline={s.title} sub={s.body} w={w} h={h} />
          )}
        </div>
      ))}

      {/* booking */}
      <div className="absolute top-0 flex flex-col items-center justify-center px-[100px] text-center text-espresso" style={{ left: (n - 1) * w, width: w, height: h }}>
        <Headline text="Book your consultation" className="text-[80px]" />
        <div className="mx-auto mt-8 h-[2px] w-24 bg-gold" />
        <div className="mt-12 grid grid-cols-2 gap-16 font-sans">
          <div>
            <div className="text-[20px] uppercase tracking-[0.3em] text-stone">Kirkland</div>
            <div className="mt-3 text-[44px] font-medium">{BRAND.phones.kirkland}</div>
          </div>
          <div>
            <div className="text-[20px] uppercase tracking-[0.3em] text-stone">Mercer Island</div>
            <div className="mt-3 text-[44px] font-medium">{BRAND.phones.mercer}</div>
          </div>
        </div>
        <div className="mt-12 font-sans text-[30px] tracking-[0.15em] text-espresso/80">{BRAND.site}</div>
        <div className="mt-14">
          <Lockup tone="dark" />
        </div>
      </div>
    </Grain>
  )
}
