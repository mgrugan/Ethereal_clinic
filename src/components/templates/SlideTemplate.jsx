import { BRAND } from '../../brand/brand.js'
import { BigWord, Cutout, Eyebrow, Headline, Lockup, Photo, Rule, SwipeArrow } from './parts.jsx'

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

// photos: one per slide (cover, each content slide, the closing slide).
// cutout: the cover subject cut out, so the big word sits behind them.
export default function CarouselStrip({ idea, photos = [], cutout, word, headline, w = 1080, h = 1350 }) {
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
        <Photo src={photos[0]} className="absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-b from-espresso/40 to-transparent to-45%" />
        {/* big word behind the subject, running across the cut onto slide 2 so
            the swipe carries it, then the cut-out subject on top */}
        <BigWord text={word} width={panel - 120} size={360} className="absolute left-[60px] top-[130px] text-cream" style={{ opacity: 0.94 }} />
        <Cutout src={cutout} className="absolute inset-0 h-full w-full" />
        {/* bottom shade goes over the subject too, so the small type always reads */}
        <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-espresso/95 via-espresso/60 to-transparent" />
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
                <Eyebrow className="text-blush">{idea.service}</Eyebrow>
                <Rule className="mt-6" />
                <Headline text={headline || idea.headline} className="mt-7 text-[84px] text-cream" />
                <div className="mt-6 flex items-end justify-between gap-10">
                  <p className="max-w-[720px] font-sans text-[30px] text-cream/90">{idea.hook}</p>
                  <SwipeArrow className="mb-3 shrink-0 text-cream" width={140} />
                </div>
              </div>
            </>
          )}

          {slide.kind === 'content' && (
            <div
              className="flex h-full flex-col pb-[110px] pt-[84px]"
              style={{ paddingLeft: i === 1 ? PHOTO_BLEED + 80 : PAD, paddingRight: PAD }}
            >
              <div className="flex items-center justify-between gap-6">
                <span className="font-display text-[34px] text-gold">{String(slide.n).padStart(2, '0')}</span>
                <Eyebrow className="text-right text-stone">{idea.service}</Eyebrow>
              </div>
              {/* this slide's own photo, in an arch window over the shared background */}
              <Photo
                src={photos[i]}
                className="mt-10 w-full shrink-0 rounded-b-[28px] rounded-t-[999px] shadow-[0_30px_60px_-30px_rgba(58,46,42,0.55)]"
                style={{ height: i === 1 ? 500 : 540 }}
              />
              <div className="mt-12">
                <Headline text={slide.title} className={`${i === 1 ? 'text-[64px]' : 'text-[72px]'} text-espresso`} />
                <Rule className="mt-7" />
                <p className={`mt-7 font-sans leading-[1.45] text-espresso/85 ${i === 1 ? 'text-[30px]' : 'text-[34px]'}`}>{slide.body}</p>
              </div>
            </div>
          )}

          {slide.kind === 'cta' && (
            <div className="flex h-full flex-col items-center justify-center px-[100px] text-center">
              <Photo src={photos[i]} className="h-[440px] w-[360px] shrink-0 rounded-b-[24px] rounded-t-[999px] shadow-[0_30px_60px_-30px_rgba(58,46,42,0.55)]" />
              <Headline text="Book your consultation" className="mt-14 text-[78px] text-espresso" />
              <Rule className="mx-auto mt-8" />
              <div className="mt-10 grid grid-cols-2 gap-16 font-sans text-espresso">
                <div>
                  <Eyebrow className="text-[20px] text-stone">Kirkland</Eyebrow>
                  <div className="mt-3 text-[44px] font-medium">{BRAND.phones.kirkland}</div>
                </div>
                <div>
                  <Eyebrow className="text-[20px] text-stone">Mercer Island</Eyebrow>
                  <div className="mt-3 text-[44px] font-medium">{BRAND.phones.mercer}</div>
                </div>
              </div>
              <div className="mt-12 font-sans text-[30px] tracking-[0.15em] text-espresso/80">{BRAND.site}</div>
              <div className="mt-12">
                <Lockup tone="dark" />
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
