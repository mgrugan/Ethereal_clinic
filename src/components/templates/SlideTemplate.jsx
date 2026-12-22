import { BRAND } from '../../brand/brand.js'
import { BigWord, Cutout, Headline, Lockup, SwipeArrow } from './parts.jsx'

// Seamless carousel.
//
// The whole carousel is one photo, generated at the full width of every slide
// together (slides x 1080 by 1350), and cut into 1080px slides on download.
// Swiping moves through a single scene. The shading that keeps text readable
// also runs across the cuts, so nothing breaks at a slide edge. Text always
// stays inside its own slide.

export function carouselSlides(idea) {
  return [
    { kind: 'cover' },
    ...idea.slides.map((s, i) => ({ kind: 'content', n: i + 1, ...s })),
    { kind: 'cta' },
  ]
}

const PAD = 96 // text padding from every cut line

// photos[0]: the panorama. cutout: the person on the cover, cut out of the
// first slide's part of the panorama, so the big word sits behind them.
export default function CarouselStrip({ idea, photos = [], cutout, word, headline, w = 1080, h = 1350 }) {
  const slides = carouselSlides(idea)
  const n = slides.length
  const total = n * w
  const pano = photos[0]

  return (
    <div className="grain relative overflow-hidden bg-espresso" style={{ width: total, height: h }}>
      {/* 1. The one photo, across every slide */}
      {pano ? (
        <img src={pano} alt="" crossOrigin="anonymous" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(90deg, #8a7b72 0%, #c9ab9c 30%, #e9d6cb 60%, #b99a8a 100%)' }}
        />
      )}

      {/* 2. Big word behind the person on the cover */}
      <BigWord text={word} width={w - 120} size={330} className="absolute left-[60px] top-[150px] text-cream" style={{ opacity: 0.94 }} />
      <Cutout src={cutout} className="absolute left-0 top-0" style={{ width: w, height: h }} />
      {cutout && <BigWord text={word} width={w - 120} size={330} outline={3} className="absolute left-[60px] top-[150px]" />}

      {/* 3. Shading, continuous across the cuts: a soft top band for the
          logo, a bottom band for the text, and a deeper wash that builds
          into the last slide for the contact details */}
      <div className="absolute inset-x-0 top-0 h-[26%] bg-gradient-to-b from-espresso/45 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-espresso/92 via-espresso/55 to-transparent" />
      <div
        className="absolute inset-y-0"
        style={{
          left: (n - 1.6) * w,
          right: 0,
          background: 'linear-gradient(90deg, rgba(43,33,30,0) 0%, rgba(43,33,30,0.55) 45%, rgba(43,33,30,0.7) 100%)',
        }}
      />

      {/* 4. Text, one block per slide */}
      {slides.map((slide, i) => (
        <div key={i} className="absolute top-0" style={{ left: i * w, width: w, height: h }}>
          {/* one thin arrow, top right of the cover, level with the logo */}
          {i === 0 && <SwipeArrow className="absolute right-[64px] top-[80px] text-cream/90" width={110} />}

          {slide.kind === 'cover' && (
            <>
              <div className="absolute left-[72px] top-[56px]">
                <Lockup tone="light" />
              </div>
              <div className="absolute bottom-[96px] left-[84px] right-[84px]">
                <Headline text={headline || idea.headline} className="text-[84px] text-cream" />
                <p className="mt-6 max-w-[800px] font-sans text-[30px] text-cream/90">{idea.hook}</p>
              </div>
            </>
          )}

          {slide.kind === 'content' && (
            <div className="absolute bottom-[100px]" style={{ left: PAD, right: PAD + 60 }}>
              <span className="font-display text-[34px] text-gold">{String(slide.n).padStart(2, '0')}</span>
              <Headline text={slide.title} className="mt-5 text-[76px] text-cream" />
              <p className="mt-7 font-sans text-[34px] leading-[1.45] text-cream/90">{slide.body}</p>
            </div>
          )}

          {slide.kind === 'cta' && (
            <div className="flex h-full flex-col items-center justify-center px-[100px] text-center text-cream">
              <Headline text="Book your consultation" className="text-[80px]" />
              <div className="mx-auto mt-8 h-[2px] w-24 bg-gold" />
              <div className="mt-12 grid grid-cols-2 gap-16 font-sans">
                <div>
                  <div className="text-[20px] uppercase tracking-[0.3em] text-cream/75">Kirkland</div>
                  <div className="mt-3 text-[44px] font-medium">{BRAND.phones.kirkland}</div>
                </div>
                <div>
                  <div className="text-[20px] uppercase tracking-[0.3em] text-cream/75">Mercer Island</div>
                  <div className="mt-3 text-[44px] font-medium">{BRAND.phones.mercer}</div>
                </div>
              </div>
              <div className="mt-12 font-sans text-[30px] tracking-[0.15em] text-cream/85">{BRAND.site}</div>
              <div className="mt-14">
                <Lockup tone="light" />
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
