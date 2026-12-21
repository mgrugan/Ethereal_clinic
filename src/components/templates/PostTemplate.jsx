import { Eyebrow, Headline, Lockup, Photo, Rule } from './parts.jsx'

// Three layouts that share one type system. Each idea is assigned one, so a
// grid of posts has variety but still reads as one brand.
export const POST_VARIANTS = ['editorial', 'split', 'arch']

export default function PostTemplate({ variant = 'editorial', photo, eyebrow, headline, sub, w = 1080, h = 1350 }) {
  if (variant === 'split') {
    return (
      <div className="relative flex flex-col bg-cream" style={{ width: w, height: h }}>
        <Photo src={photo} className="h-[58%] w-full" />
        <div className="flex flex-1 flex-col justify-between px-[84px] pb-[70px] pt-[64px]">
          <div>
            <Eyebrow className="text-gold">{eyebrow}</Eyebrow>
            <Headline text={headline} className="mt-6 text-[104px] text-espresso" />
            <p className="mt-6 font-sans text-[34px] font-light text-stone">{sub}</p>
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
          <Headline text={headline} className="text-[92px] text-espresso" />
          <p className="mt-5 font-sans text-[30px] font-light uppercase tracking-[0.2em] text-espresso/70">{sub}</p>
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
        <Headline text={headline} className="mt-8 text-[118px] text-cream" />
        <p className="mt-7 max-w-[820px] font-sans text-[36px] font-light text-cream/90">{sub}</p>
      </div>
    </div>
  )
}
