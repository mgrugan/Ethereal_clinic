import { BRAND } from '../../brand/brand.js'
import { BigWord, Cutout, DEFAULT_LAYOUT, Headline, INK, Lockup, Shade, SwipeArrow, glow, inkClass } from './parts.jsx'
import { RealStrip } from './RealTemplates.jsx'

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
// layouts: one per slide, from the server: where the text sits on that
// slide's part of the photo and whether it is light or dark there.
export default function CarouselStrip({ idea, photos = [], cutout, word, headline, layouts = [], w = 1080, h = 1350 }) {
  if (idea.kind) return <RealStrip idea={idea} headline={headline} w={w} h={h} />
  const slides = carouselSlides(idea)
  const L = (i) => ({ ...DEFAULT_LAYOUT, ...(layouts[i] || {}) })
  const cover = L(0)
  const wordTop = cover.word !== 'bottom'
  const wordStyle = { left: 60, top: wordTop ? (cover.wordY != null ? Math.round(cover.wordY * h) : 180) : h - 257 - 170 }
  const wordInk = cover.wordTone === 'dark' ? INK.dark : INK.light
  // the outline over the person: white unless the server found it light there
  const ringInk = cover.ringTone === 'dark' ? INK.dark : INK.light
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
          style={{ background: 'linear-gradient(90deg, #8c5a42 0%, #e8b49a 30%, #f8dccd 60%, #d39a7d 100%)' }}
        />
      )}

      {/* 2. Big word behind the person on the cover */}
      <BigWord text={word} width={w - 120} size={330} className="absolute" style={{ ...wordStyle, color: wordInk, opacity: 0.94 }} />
      <Cutout src={cutout} className="absolute left-0 top-0" style={{ width: w, height: h }} />
      {cutout && cover.needsOutline && <BigWord text={word} width={w - 120} size={330} outline={3} ring={ringInk} className="absolute" style={{ ...wordStyle, opacity: ringInk === INK.light ? 0.7 : 0.45 }} />}

      {/* 3. Shading: a soft pool under each slide's text, centred on the
          slide so it fades out before the cut lines, a light top band where
          the logo is, and a wash that builds into the booking slide */}
      {slides.map((slide, i) =>
        slide.kind === 'cta' ? null : (
          <div key={`s${i}`} className="absolute top-0" style={{ left: i * w, width: w, height: h }}>
            <Shade tone="light" x={w / 2} y={L(i).text.startsWith('top') ? 360 : h - 260} rx={600} ry={400} strength={0.72} />
          </div>
        ),
      )}
      {cover.logoTone === 'light' && <div className="absolute inset-x-0 top-0 h-[22%] bg-gradient-to-b from-espresso/35 to-transparent" />}
      <div
        className="absolute inset-y-0"
        style={{
          left: (n - 1.6) * w,
          right: 0,
          background: 'linear-gradient(90deg, rgba(51,24,16,0) 0%, rgba(51,24,16,0.55) 45%, rgba(51,24,16,0.7) 100%)',
        }}
      />

      {/* 4. Text, one block per slide */}
      {slides.map((slide, i) => (
        <div key={i} className="absolute top-0" style={{ left: i * w, width: w, height: h }}>
          {/* one thin arrow, top right of the cover, level with the logo */}
          {i === 0 && <SwipeArrow className={`absolute right-[64px] top-[80px] ${inkClass(cover.logoTone)}`} width={110} />}

          {slide.kind === 'cover' && (
            <>
              <div className="absolute left-[72px] top-[56px]">
                <Lockup tone={cover.logoTone} />
              </div>
              <div
                className={`absolute ${inkClass(cover.tone)} ${cover.text.endsWith('right') ? 'text-right' : ''}`}
                style={{ ...(cover.text.startsWith('top') ? { top: 210 } : { bottom: 96 }), left: cover.text.endsWith('right') ? 240 : 84, right: cover.text.endsWith('right') ? 84 : 240, textShadow: glow(cover.tone) }}
              >
                <Headline text={headline || idea.headline} className="text-[84px]" />
                <p className={`mt-6 max-w-[760px] font-sans text-[30px] opacity-90 ${cover.text.endsWith('right') ? 'ml-auto' : ''}`}>{idea.hook}</p>
              </div>
            </>
          )}

          {slide.kind === 'content' && (() => {
            const l = L(i)
            const right = l.text.endsWith('right')
            return (
              <div
                className={`absolute ${inkClass(l.tone)} ${right ? 'text-right' : ''}`}
                style={{ ...(l.text.startsWith('top') ? { top: 190 } : { bottom: 100 }), left: right ? PAD + 120 : PAD, right: right ? PAD : PAD + 120, textShadow: glow(l.tone) }}
              >
                <div className={`h-[2px] w-20 bg-gold ${right ? 'ml-auto' : ''}`} />
                <Headline text={slide.title} className="mt-7 text-[76px]" />
                <p className="mt-7 font-sans text-[34px] leading-[1.45] opacity-90">{slide.body}</p>
              </div>
            )
          })()}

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
