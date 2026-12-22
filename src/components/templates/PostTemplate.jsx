import { BigWord, Cutout, Eyebrow, Headline, Lockup, Photo, Rule } from './parts.jsx'

// Layouts that share one type system. Each option gets one, so a set of
// posts has variety but still reads as one brand. The two "cover" layouts
// put a huge word behind the person (photo, then word, then the cut-out
// subject on top), like a magazine cover.
export const POST_VARIANTS = ['cover', 'coverCenter', 'arch']

export default function PostTemplate({ variant = 'cover', photo, cutout, word, eyebrow, headline, sub, w = 1080, h = 1350 }) {
  if (variant === 'cover' || variant === 'coverCenter') {
    const center = variant === 'coverCenter'
    return (
      <div className="relative overflow-hidden bg-espresso" style={{ width: w, height: h }}>
        <Photo src={photo} className="absolute inset-0" />
        {/* soft shade so the big word and headline stay readable */}
        <div className="absolute inset-0 bg-gradient-to-b from-espresso/40 to-transparent to-45%" />
        {/* the word sits high, behind the head, so its outer letters stay readable */}
        <BigWord
          text={word}
          width={center ? w - 80 : w - 120}
          size={center ? 400 : 330}
          className="absolute text-cream"
          style={{ left: center ? 40 : 60, top: center ? 110 : 150, opacity: 0.94 }}
        />
        <Cutout src={cutout} className="absolute inset-0 h-full w-full" />
        {/* bottom shade goes over the subject too, so the small type always reads */}
        <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-espresso/95 via-espresso/60 to-transparent" />
        <div className="absolute left-[72px] top-[56px]">
          <Lockup tone="light" />
        </div>
        <div className={`absolute bottom-[90px] left-[84px] right-[84px] ${center ? 'text-center' : ''}`}>
          <Eyebrow className="text-blush">{eyebrow}</Eyebrow>
          <Rule className={`mt-6 ${center ? 'mx-auto' : ''}`} />
          <Headline text={headline} className="mt-7 text-[78px] text-cream" />
          <p className={`mt-5 font-sans text-[30px] text-cream/90 ${center ? 'mx-auto max-w-[780px]' : 'max-w-[820px]'}`}>{sub}</p>
        </div>
      </div>
    )
  }

  if (variant === 'split') {
    return (
      <div className="relative flex flex-col bg-cream" style={{ width: w, height: h }}>
        <Photo src={photo} className="h-[58%] w-full" />
        <div className="flex flex-1 flex-col justify-between px-[84px] pb-[70px] pt-[64px]">
          <div>
            <Eyebrow className="text-gold">{eyebrow}</Eyebrow>
            <Headline text={headline} className="mt-6 text-[88px] text-espresso" />
            <p className="mt-6 font-sans text-[30px] text-stone">{sub}</p>
          </div>
          <Lockup tone="dark" />
        </div>
      </div>
    )
  }

  if (variant === 'arch') {
    return (
      <div className="relative flex flex-col items-center bg-blush/60 px-[90px] pt-[80px]" style={{ width: w, height: h }}>
        <Photo src={photo} className="h-[760px] w-[640px] rounded-t-full ring-[3px] ring-gold/70 ring-offset-[14px] ring-offset-transparent" />
        <div className="mt-[52px] text-center">
          <Headline text={headline} className="text-[78px] text-espresso" />
          <p className="mt-5 font-sans text-[26px] uppercase tracking-[0.2em] text-espresso/70">{sub}</p>
        </div>
        <div className="absolute bottom-[56px]">
          <Lockup tone="dark" />
        </div>
      </div>
    )
  }

  // editorial: full-bleed photo, text over a soft gradient
  return (
    <div className="relative overflow-hidden" style={{ width: w, height: h }}>
      <Photo src={photo} className="absolute inset-0" />
      <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/25 to-transparent" />
      <div className="absolute left-[72px] top-[64px]">
        <Lockup tone="light" />
      </div>
      <div className="absolute bottom-[96px] left-[84px] right-[84px]">
        <Eyebrow className="text-blush">{eyebrow}</Eyebrow>
        <Rule className="mt-7" />
        <Headline text={headline} className="mt-8 text-[100px] text-cream" />
        <p className="mt-7 max-w-[820px] font-sans text-[32px] text-cream/90">{sub}</p>
      </div>
    </div>
  )
}
