import { DEFAULT_LAYOUT, Headline, Hollow, INK, Lockup, Shade, glow, inkClass } from './parts.jsx'

// Text layer for a 9:16 reel. Text stays inside Instagram's safe zone (clear
// of the top bar and the caption/buttons at the bottom).
//
// layer 'back' is the shading and the solid text, drawn under the cut-out
// person; layer 'front' is a thin outline of the same text plus the logo,
// drawn over them, so the text sits behind the person but still reads.
// layer 'all' is everything in one, for shots with no cutout.
// layout: from the server for the shot under this beat. The text goes in the
// upper or lower part of the safe zone, whichever is calmer, in the color
// that reads there.
export default function ReelOverlay({ beat, beatIndex, total, layout, w = 1080, h = 1920, showLockup = true, layer = 'all' }) {
  const L = { ...DEFAULT_LAYOUT, ...(layout || {}) }
  const upper = L.text.startsWith('top')
  const last = beatIndex === total - 1
  const back = layer !== 'front'
  const front = layer !== 'back'
  const text = (
    <Headline text={beat} className={`text-[104px] leading-[1.02] ${inkClass(L.tone)}`} style={back && layer !== 'all' ? undefined : { textShadow: glow(L.tone) }} />
  )
  return (
    <div className="relative" style={{ width: w, height: h }}>
      {back && (
        <>
          {/* a soft pool of shade (or light) behind the text */}
          <Shade tone={L.tone} x={w / 2} y={upper ? 620 : h - 760} rx={900} ry={520} strength={0.62} />
          {L.logoTone === 'light' && <div className="absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-espresso/40 to-transparent" />}
        </>
      )}
      {front && showLockup && (
        <div className="absolute left-[64px] top-[150px]">
          <Lockup tone={L.logoTone} />
        </div>
      )}
      {beat && (
        <div className="absolute inset-x-[80px] text-center" style={upper ? { top: 420 } : { bottom: 560 }}>
          {back && text}
          {layer === 'front' && <Hollow ring={L.tone === 'dark' ? INK.dark : INK.light}>{text}</Hollow>}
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
