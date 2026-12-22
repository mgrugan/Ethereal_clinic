import { Headline, Hollow, Lockup } from './parts.jsx'

// Text layer for a 9:16 reel. Text stays inside Instagram's safe zone (clear
// of the top bar and the caption/buttons at the bottom).
//
// layer 'back' is the shading and the solid text, drawn under the cut-out
// person; layer 'front' is a thin outline of the same text plus the logo,
// drawn over them, so the text sits behind the person but still reads.
// layer 'all' is everything in one, for shots with no cutout.
export default function ReelOverlay({ beat, beatIndex, total, w = 1080, h = 1920, showLockup = true, layer = 'all' }) {
  const last = beatIndex === total - 1
  const back = layer !== 'front'
  const front = layer !== 'back'
  const text = (
    <Headline text={beat} className="text-[104px] leading-[1.02] text-cream" style={back && layer !== 'all' ? undefined : { textShadow: '0 4px 40px rgba(58,46,42,0.55)' }} />
  )
  return (
    <div className="relative" style={{ width: w, height: h }}>
      {back && (
        <>
          {/* soft fades so the text stays readable on any photo */}
          <div className="absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-espresso/45 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-[1100px] bg-gradient-to-t from-espresso/70 via-espresso/30 to-transparent" />
        </>
      )}
      {front && showLockup && (
        <div className="absolute left-[64px] top-[150px]">
          <Lockup tone="light" />
        </div>
      )}
      {beat && (
        <div className="absolute inset-x-[80px] bottom-[560px] text-center">
          {back && text}
          {layer === 'front' && <Hollow>{text}</Hollow>}
          {front && last && (
            <div className="mx-auto mt-10 inline-block rounded-[18px] bg-cream/90 px-10 py-4 font-sans text-[30px] uppercase tracking-[0.25em] text-espresso">
              etherealrejuvenation.com
            </div>
          )}
        </div>
      )}
    </div>
  )
}
