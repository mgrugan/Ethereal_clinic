import { BigWord, Cutout, DEFAULT_LAYOUT, Eyebrow, Headline, INK, Lockup, Photo, Rule, Shade, glow, inkClass } from './parts.jsx'
import { RealPost } from './RealTemplates.jsx'

// Layouts that share one type system. Each option gets one, so a set of
// posts has variety but still reads as one brand. The two "cover" layouts
// put a huge word behind the person (photo, then word, then the cut-out
// subject on top), like a magazine cover.
export const POST_VARIANTS = ['cover', 'coverCenter', 'arch']

export default function PostTemplate({ variant = 'cover', photo, cutout, fill, word, eyebrow, headline, sub, layout, idea, w = 1080, h = 1350 }) {
  if (variant === 'testimonials' || variant === 'results') {
    return <RealPost kind={variant} idea={idea} headline={headline} sub={sub} w={w} h={h} />
  }
  if (variant === 'cover' || variant === 'coverCenter') {
    const center = variant === 'coverCenter'
    // fill: how much of the photo the cut-out subject covers (0 to 1). If the
    // photo came out too close, it is shown at 75% size over a blurred copy
    // of itself, so the subject never takes up more than 75% of the post.
    const inset = fill > 0.55
    // the text goes where the photo is calmest, in the color that reads there
    const L = { ...DEFAULT_LAYOUT, ...(layout || {}), ...(inset ? { logoTone: 'light' } : {}) }
    const top = L.text.startsWith('top')
    const right = L.text.endsWith('right')
    const wordTop = L.word !== 'bottom'
    const word_ = { text: word, width: center ? w - 80 : w - 120, size: center ? 400 : 330 }
    const wordH = Math.round(word_.size * 0.78)
    const wordPos = { left: center ? 40 : 60, top: wordTop ? (L.wordY != null ? Math.round(L.wordY * h) : center ? 150 : 180) : h - wordH - 170 }
    const wordInk = L.wordTone === 'dark' ? INK.dark : INK.light
    // the outline over the person: white unless the server found it light there
    const ringInk = L.ringTone === 'dark' ? INK.dark : INK.light
    const scale = inset ? 0.75 : 1
    const frame = inset
      ? { left: (w * (1 - scale)) / 2, top: h * 0.07, width: w * scale, height: h * scale }
      : { left: 0, top: 0, width: w, height: h }
    const block = center
      ? { left: 84, right: 84, textAlign: 'center' }
      : right
        ? { left: 260, right: 84, textAlign: 'right' }
        : { left: 84, right: 260 }
    const blockY = top ? { top: 200 } : { bottom: 90 }
    return (
      <div className="relative overflow-hidden bg-espresso" style={{ width: w, height: h }}>
        {inset && (
          <>
            <Photo src={photo} className="absolute inset-0 scale-110 blur-[40px]" />
            <div className="absolute inset-0 bg-espresso/45" />
          </>
        )}
        <div
          className={`absolute overflow-hidden ${inset ? 'rounded-[28px] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]' : ''}`}
          style={frame}
        >
          <Photo src={photo} className="absolute inset-0" />
        </div>
        {L.logoTone === 'light' && <div className="absolute inset-0 bg-gradient-to-b from-espresso/40 to-transparent to-30%" />}
        {/* the big word: solid behind the person, then the person, then the
            same word as a thin outline on top, so it still reads where the
            person covers it */}
        <BigWord {...word_} className="absolute" style={{ ...wordPos, color: wordInk, opacity: 0.94 }} />
        {cutout && (
          <div className="absolute" style={frame}>
            <Cutout src={cutout} className="absolute inset-0 h-full w-full" />
          </div>
        )}
        {cutout && L.needsOutline && <BigWord {...word_} outline={3} ring={ringInk} className="absolute" style={{ ...wordPos, opacity: ringInk === INK.light ? 0.7 : 0.45 }} />}
        {/* a soft pool of shade (or light) under the text, over the person too */}
        <Shade tone="light" x={center ? w / 2 : right ? w * 0.62 : w * 0.38} y={top ? 330 : h - 230} rx={center ? 760 : 700} ry={330} strength={0.72} />
        <div className="absolute left-[72px] top-[56px]">
          <Lockup tone={L.logoTone} />
        </div>
        <div className={`absolute ${inkClass('light')}`} style={{ ...block, ...blockY, textShadow: glow('light') }}>
          <Headline text={headline} className="text-[78px]" />
          <p className={`mt-5 font-sans text-[30px] opacity-90 ${center ? 'mx-auto max-w-[780px]' : right ? 'ml-auto max-w-[740px]' : 'max-w-[740px]'}`}>{sub}</p>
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
