import { BRAND } from '../../brand/brand.js'
import { Eyebrow, Headline, Lockup, Photo, Rule } from './parts.jsx'
import PostTemplate from './PostTemplate.jsx'

// Builds the slide list for a carousel: photo cover, typographic content
// slides, and a closing slide with booking details.
export function carouselSlides(idea) {
  return [
    { kind: 'cover' },
    ...idea.slides.map((s, i) => ({ kind: 'content', n: i + 1, ...s })),
    { kind: 'cta' },
  ]
}

export default function SlideTemplate({ slide, idea, photo, total, index, headline, w = 1080, h = 1350 }) {
  if (slide.kind === 'cover') {
    return <PostTemplate variant="editorial" photo={photo} eyebrow="Swipe" headline={headline || idea.headline} sub={idea.hook} w={w} h={h} />
  }

  if (slide.kind === 'cta') {
    return (
      <div className="relative flex flex-col items-center justify-center bg-blush text-center" style={{ width: w, height: h }}>
        <Photo src={photo} className="absolute inset-0 opacity-20" />
        <div className="relative flex flex-col items-center px-[100px]">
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
      </div>
    )
  }

  return (
    <div className="relative flex flex-col bg-cream px-[100px] py-[96px]" style={{ width: w, height: h }}>
      <div className="absolute inset-[36px] border border-gold/50" />
      <div className="relative flex items-baseline justify-between">
        <div className="font-display text-[150px] italic leading-none text-gold">{String(slide.n).padStart(2, '0')}</div>
        <Eyebrow className="text-stone">{idea.service}</Eyebrow>
      </div>
      <div className="relative mt-auto mb-auto">
        <Headline text={slide.title} className="text-[110px] text-espresso" />
        <Rule className="mt-10" />
        <p className="mt-10 font-sans text-[44px] font-light leading-[1.4] text-espresso/85">{slide.body}</p>
      </div>
      <div className="relative flex items-center justify-between font-sans text-[22px] uppercase tracking-[0.3em] text-stone">
        <span>Ethereal Rejuvenation</span>
        <span>
          {index + 1} / {total}
        </span>
      </div>
    </div>
  )
}
