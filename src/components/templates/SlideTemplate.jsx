import { BRAND } from '../../brand/brand.js'
import { Eyebrow, Headline, Lockup, Photo, Rule } from './parts.jsx'

// Seamless carousel.
//
// The whole carousel is drawn as one wide canvas (slides × 1080px) and cut
// into 1080px slides on download. Anything that crosses a cut line, like
// the photo panel, the blush circles and the gold line, continues exactly
// on the next slide, so swiping on Instagram feels like one long image.
// Text always stays inside its own slide, clear of the cut lines.

export function carouselSlides(idea) {
  return [
    { kind: 'cover' },
    ...idea.slides.map((s, i) => ({ kind: 'content', n: i + 1, ...s })),
    { kind: 'cta' },
  ]
}

const PHOTO_BLEED = 300 // how far the cover photo runs onto slide 2
const PAD = 100 // text padding from every cut line

// A gentle wave across everything after the photo panel, sitting in the
// lower part of the slides below the text.
function wavePath(from, to, y, amp) {
  const span = 540
  let d = `M ${from} ${y}`
  for (let x = from, up = true; x < to; x += span, up = !up) {
    const end = Math.min(x + span, to)
    const cy = up ? y - amp : y + amp
    d += ` C ${x + (end - x) / 3} ${cy}, ${x + ((end - x) * 2) / 3} ${cy}, ${end} ${y}`
  }
  return d
}

export default function CarouselStrip({ idea, photo, headline, w = 1080, h = 1350 }) {
  const slides = carouselSlides(idea)
  const n = slides.length
  const total = n * w
  const panel = w + PHOTO_BLEED

  return (
    <div className="grain relative overflow-hidden" style={{ width: total, height: h }}>
      {/* 1. One background gradient across the full strip */}
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(90deg, #fbf6f1 0%, #f7d4c7 30%, #fbf6f1 60%, #f7d4c7 100%)' }}
      />

      {/* 2. Blush circles centred on each cut line after the photo */}
      {slides.slice(2).map((_, k) => {
        const i = k + 2
        const r = 230
        const top = i % 2 ? h * 0.08 : h * 0.55
        return (
          <div
            key={i}
            className="absolute rounded-full bg-blush-deep/35"
            style={{ left: i * w - r, top, width: r * 2, height: r * 2 }}
          />
        )
      })}

      {/* 3. Gold line that runs across every cut after the photo */}
      <svg className="absolute inset-0" width={total} height={h} viewBox={`0 0 ${total} ${h}`}>
        <path d={wavePath(panel, total, h - 210, 46)} fill="none" stroke="#c6a15b" strokeWidth="3" opacity="0.75" />
      </svg>

      {/* 4. Cover photo panel: fills slide 1 and continues onto slide 2 */}
      <div className="absolute left-0 top-0 h-full" style={{ width: panel }}>
        <Photo src={photo} className="absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/25 to-transparent" />
        <div className="absolute inset-y-0 right-0 w-[3px] bg-gold" />
      </div>

      {/* 5. Text, one block per slide */}
      {slides.map((slide, i) => (
        <div key={i} className="absolute top-0" style={{ left: i * w, width: w, height: h }}>
          {slide.kind === 'cover' && (
            <>
              <div className="absolute left-[72px] top-[64px]">
                <Lockup tone="light" />
              </div>
              <div className="absolute bottom-[96px] left-[84px] right-[84px]">
                <Eyebrow className="text-blush">Swipe</Eyebrow>
                <Rule className="mt-7" />
                <Headline text={headline || idea.headline} className="mt-8 text-[118px] text-cream" />
                <p className="mt-7 max-w-[820px] font-sans text-[36px] font-light text-cream/90">{idea.hook}</p>
              </div>
            </>
          )}

          {slide.kind === 'content' && (
            <div
              className="flex h-full flex-col py-[96px]"
              style={{ paddingLeft: i === 1 ? PHOTO_BLEED + 80 : PAD, paddingRight: PAD }}
            >
              <div className="flex items-baseline justify-between gap-6">
                <div className="font-display text-[150px] italic leading-none text-gold">{String(slide.n).padStart(2, '0')}</div>
                <Eyebrow className="text-right text-stone">{idea.service}</Eyebrow>
              </div>
              <div className="my-auto">
                <Headline text={slide.title} className={`${i === 1 ? 'text-[92px]' : 'text-[110px]'} text-espresso`} />
                <Rule className="mt-10" />
                <p className={`mt-10 font-sans font-light leading-[1.4] text-espresso/85 ${i === 1 ? 'text-[38px]' : 'text-[44px]'}`}>
                  {slide.body}
                </p>
              </div>
              <div className="flex items-center justify-between font-sans text-[22px] uppercase tracking-[0.3em] text-stone">
                <span>Ethereal Rejuvenation</span>
                <span>
                  {i + 1} / {n}
                </span>
              </div>
            </div>
          )}

          {slide.kind === 'cta' && (
            <div className="flex h-full flex-col items-center justify-center px-[100px] text-center">
              <Lockup tone="dark" size="lg" />
              <Rule className="mt-16" />
              <Headline text="Book your consultation" className="mt-12 text-[96px] text-espresso" />
              <div className="mt-14 grid grid-cols-2 gap-16 font-sans text-espresso">
                <div>
                  <Eyebrow className="text-[20px] text-stone">Kirkland</Eyebrow>
                  <div className="mt-3 text-[44px] font-medium">{BRAND.phones.kirkland}</div>
                </div>
                <div>
                  <Eyebrow className="text-[20px] text-stone">Mercer Island</Eyebrow>
                  <div className="mt-3 text-[44px] font-medium">{BRAND.phones.mercer}</div>
                </div>
              </div>
              <div className="mt-14 font-sans text-[30px] tracking-[0.15em] text-espresso/80">{BRAND.site}</div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
