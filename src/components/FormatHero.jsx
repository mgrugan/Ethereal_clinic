import { useEffect, useRef } from 'react'

/**
 * Format picker hero, adapted from the Wordmark Card Hero.
 * "ETHEREAL" runs edge to edge on the app's cream background, and three
 * espresso cards curl like paper over it, one per post type. Clicking a card
 * picks that format. The cards breathe, and the pointer tilts the fan while
 * the shadows slide the other way. Brand fonts (Seravek, Baskerville) replace Anton/Inter, and each card
 * carries a photo of that post type.
 */

const STRIPS = 7

const CSS =
  '.wch-root{position:relative;width:100%;overflow:hidden;container-type:size;background:var(--wch-field);color:#4a2314;isolation:isolate}' +
  '.wch-root *{box-sizing:border-box}' +
    '.wch-mark{position:absolute;left:0;right:0;top:clamp(14px,3cqh,36px);z-index:1;display:flex;flex-direction:column;gap:0;margin:0}' +
  '.wch-line{display:block;width:100%;height:auto;overflow:visible;clip-path:inset(-2px -2px -2px -2px)}' +
  '.wch-line text{font-family:var(--font-display);font-weight:500;fill:var(--wch-type)}' +
  // thin dark outline that traces only the outside of each letter (a stroke would also draw the font's inner overlaps)
  '.wch-line{filter:drop-shadow(1px 0 0 #331810) drop-shadow(-1px 0 0 #331810) drop-shadow(0 1px 0 #331810) drop-shadow(0 -1px 0 #331810)}' +
  '.wch-slam{animation:wch-slam .8s cubic-bezier(.16,.84,.3,1) both;animation-delay:var(--d,0s)}' +
  '.wch-narrow{display:none}' +
  '.wch-stage{pointer-events:none;position:absolute;left:0;right:0;top:var(--wch-ct);height:var(--wch-ch);z-index:3;perspective:1200px;perspective-origin:50% 30%}' +
  '.wch-shadows{position:absolute;inset:0;z-index:2;filter:blur(var(--wch-blur));opacity:.32;mix-blend-mode:multiply;pointer-events:none;transform:translate(calc(var(--wch-px) * -22px + 3cqw),calc(var(--wch-py) * -10px + 4.6cqh)) skewX(-14deg)}' +
  '.wch-fan{pointer-events:none;position:absolute;inset:0;transform-style:preserve-3d;transform:rotateX(calc(18deg + var(--wch-py) * -5deg)) rotateY(calc(var(--wch-px) * 9deg))}' +
  '.wch-shadows .wch-fan{transform:rotateX(18deg)}' +
  '.wch-slot{pointer-events:auto;position:absolute;left:50%;top:50%;width:var(--wch-cw);height:calc(var(--wch-cw) * 1.32);transform-style:preserve-3d;padding:0;border:0;background:none;cursor:pointer;color:inherit;font:inherit;text-align:left}' +
  '.wch-slot:focus-visible{outline:none}' +
  '.wch-slot:focus-visible .wch-face{box-shadow:inset 0 0 0 3px #fcd1bf}' +
  '.wch-ghost{position:absolute;inset:0;transform-style:preserve-3d;animation:wch-fly 1.1s cubic-bezier(.2,.75,.25,1) both;animation-delay:var(--d,0s)}' +
  '.wch-shadows .wch-ghost{animation-name:wch-fly-s}' +
  '.wch-lift{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .45s cubic-bezier(.2,.7,.2,1)}' +
  '.wch-slot:hover .wch-lift{transform:translate3d(0,-3%,30px)}' +
  '.wch-slot[aria-pressed=true] .wch-lift{transform:translate3d(0,-6%,60px)}' +
  '.wch-bob{position:absolute;inset:0;transform-style:preserve-3d;animation:wch-bob 7s ease-in-out infinite;animation-delay:var(--b,0s)}' +
  '.wch-strip{position:absolute;top:0;height:100%;width:calc(var(--wch-cw) / ' + STRIPS + ' + 2px);transform-style:preserve-3d;transform-origin:0 50%}' +
  '.wch-face{position:absolute;top:0;height:100%;width:var(--wch-cw);background:#4a2314;color:#fffaf6;overflow:hidden;backface-visibility:hidden;transition:box-shadow .3s}' +
  '.wch-slot[aria-pressed=true] .wch-face{box-shadow:inset 0 0 0 calc(var(--wch-cw) * .018) #cc7947}' +
  '.wch-clip{position:absolute;inset:0;overflow:hidden}' +
  '.wch-shadows .wch-face{background:#3a1c0c;box-shadow:none!important}' +
  '.wch-shadows .wch-face>*{display:none}' +
  '.wch-name{position:absolute;left:8%;right:8%;bottom:15%;font-family:var(--font-display);font-weight:500;font-size:calc(var(--wch-cw) * .14);line-height:1;letter-spacing:-.01em;color:#fffaf6}' +
  '.wch-slot[aria-pressed=true] .wch-name{color:#cc7947}' +
  '.wch-shade{position:absolute;inset:0;background:linear-gradient(to top,rgba(51,24,16,.88) 0%,rgba(51,24,16,.35) 38%,rgba(51,24,16,0) 60%)}' +
  '.wch-role{position:absolute;left:8%;right:8%;bottom:6%;font-family:var(--font-sans);font-size:calc(var(--wch-cw) * .05);line-height:1.35;color:rgba(251,246,241,.78)}' +
  '.wch-role b{font-weight:500;color:#fffaf6}' +
  '.wch-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;background:linear-gradient(150deg,#fffaf6,#fcd1bf 60%,#f4b597)}' +
  '.wch-foot{position:absolute;left:var(--wch-g);right:var(--wch-g);bottom:clamp(18px,4cqh,44px);display:flex;flex-direction:column;align-items:center;gap:10px;z-index:6;text-align:center}' +
  '.wch-note{margin:0;font-size:13px;line-height:1.4;color:#8c5a42}' +
  // Raised 3D pill sitting in a sunken tray, with a small raised circle for
  // the arrow. Light at rest; turns espresso on hover, press and keyboard focus.
  '.wch-tray{display:inline-flex;padding:6px;border-radius:999px;background:linear-gradient(180deg,rgba(74,35,20,.07),rgba(74,35,20,.02));box-shadow:inset 0 1px 2px rgba(74,35,20,.16),inset 0 0 0 1px rgba(74,35,20,.06),0 1px 0 rgba(255,255,255,.9)}' +
  '.wch-cta{display:inline-flex;align-items:center;gap:14px;min-height:50px;padding:0 7px 0 24px;border:0;border-radius:999px;color:#4a2314;font:inherit;font-size:15px;font-weight:500;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent;touch-action:manipulation;' +
    'background:linear-gradient(180deg,#fff 0%,#fff8f4 60%,#efe7e0 100%);box-shadow:inset 0 1px 0 #fff,inset 0 -1px 0 rgba(74,35,20,.08),0 0 0 1px rgba(74,35,20,.1),0 1px 1px rgba(74,35,20,.12),0 8px 18px -8px rgba(74,35,20,.45);transition:background .25s,color .25s,box-shadow .25s,transform .15s}' +
  '.wch-cta i{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;font-style:normal;background:linear-gradient(180deg,#fff,#efe7e0);box-shadow:inset 0 1px 0 #fff,0 0 0 1px rgba(74,35,20,.1),0 3px 6px -2px rgba(74,35,20,.35);transition:transform .25s,background .25s,box-shadow .25s}' +
  '.wch-cta:is(:hover,:focus-visible,:active){color:#fffaf6;background:linear-gradient(180deg,#5c2e1b 0%,#4a2314 55%,#3c1c10 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -1px 0 rgba(0,0,0,.3),0 1px 1px rgba(51,24,16,.3),0 8px 18px -6px rgba(51,24,16,.55)}' +
  '.wch-cta:is(:hover,:focus-visible,:active) i{background:linear-gradient(180deg,#6a3822,#332823);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 3px 6px -2px rgba(0,0,0,.5)}' +
  '@media (hover:hover){.wch-cta:hover i{transform:translateY(2px)}}' +
  '.wch-cta:active{transform:translateY(1px)}' +
  '.wch-cta:focus-visible{outline:2px solid #cc7947;outline-offset:4px}' +
  '.wch-in{animation:wch-rise .7s cubic-bezier(.2,.7,.2,1) both;animation-delay:var(--d,0s)}' +
  '@keyframes wch-slam{0%{opacity:0;transform:translateY(34%) scaleY(1.18);clip-path:inset(100% 0 0 0)}60%{opacity:1}100%{opacity:1;transform:none;clip-path:inset(-2px -2px -2px -2px)}}' +
  '@keyframes wch-fly{0%{opacity:0;transform:translate3d(0,60%,-500px) rotateZ(-30deg);filter:blur(10px)}45%{opacity:.35;filter:blur(6px)}100%{opacity:1;transform:none;filter:none}}' +
  '@keyframes wch-fly-s{0%{opacity:0;transform:translate3d(0,60%,-500px) rotateZ(-30deg)}100%{opacity:1;transform:none}}' +
  '@keyframes wch-bob{0%,100%{transform:translate3d(0,0,0) rotateZ(0)}50%{transform:translate3d(0,-2.2%,18px) rotateZ(.8deg)}}' +
  '@keyframes wch-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
  '@container (max-aspect-ratio:1/1){.wch-wide{display:none}.wch-narrow{display:block}.wch-stage{--wch-cw:min(35cqw,29cqh);--wch-spread:.8;top:24cqh!important;height:60cqh}.wch-four .wch-stage{--wch-cw:min(24cqw,24cqh);--wch-spread:.8;top:21cqh!important}}' +
  // small screens: the fine print is too small to read on a tilted card, so show just the name and photo
  '@container (max-width:640px){.wch-role{display:none}.wch-name{bottom:8%;font-size:calc(var(--wch-cw) * .17)}}' +
  '@media (prefers-reduced-motion:reduce){.wch-slam,.wch-ghost,.wch-bob,.wch-in{animation:none}.wch-lift{transition:none}}'

// how each card sits in the fan: x/y offset (in card widths), turn, tilt, curl per strip (deg)
const POSES = {
  3: [
    { x: -1.08, y: 0.1, z: -60, rz: -16, ry: 22, curl: 7 },
    { x: 0, y: -0.02, z: 0, rz: -4, ry: 4, curl: -6 },
    { x: 1.02, y: -0.16, z: 60, rz: 12, ry: -20, curl: 8 },
  ],
  4: [
    { x: -1.58, y: 0.12, z: -70, rz: -17, ry: 24, curl: 7 },
    { x: -0.53, y: -0.01, z: -20, rz: -6, ry: 8, curl: -6 },
    { x: 0.53, y: -0.05, z: 20, rz: 5, ry: -6, curl: 6 },
    { x: 1.56, y: -0.17, z: 70, rz: 15, ry: -22, curl: 8 },
  ],
}

function Card({ c, pose }) {
  const sw = 'calc(var(--wch-cw) / ' + STRIPS + ')'
  // a chain of strips: each one is the next slice of the same card, hinged on the last
  let inner = null
  for (let s = STRIPS - 1; s >= 0; s--) {
    inner = (
      <div
        className="wch-strip"
        style={{ left: s === 0 ? 0 : sw, transform: s === 0 ? 'rotateY(' + -pose.curl * 1.5 + 'deg)' : 'rotateY(' + pose.curl + 'deg)' }}
      >
        <div className="wch-clip">
          <div className="wch-face" style={{ left: 'calc(' + sw + ' * ' + -s + ')' }}>
            {c.image && <img className="wch-photo" src={c.image} alt="" draggable="false" />}
            <div className="wch-shade" />
            <div className="wch-name">{c.label}</div>
            <div className="wch-role">
              <b>{c.hint}</b> · {c.detail}
            </div>
          </div>
        </div>
        {inner}
      </div>
    )
  }
  return inner
}

function Fan({ cards, delay, value, onChange, interactive }) {
  return (
    <div className="wch-fan">
      {cards.map((c, i) => {
        const p = (POSES[cards.length] || POSES[3])[i]
        const Tag = interactive ? 'button' : 'div'
        return (
          <Tag
            key={c.id}
            className="wch-slot"
            {...(interactive
              ? { type: 'button', 'aria-pressed': value === c.id, 'aria-label': `${c.label}: ${c.hint}`, onClick: () => onChange(c.id) }
              : { 'aria-pressed': value === c.id })}
            style={{
              transform:
                'translate(-50%,-50%) translate3d(calc(var(--wch-cw) * var(--wch-spread) * ' + p.x + '),calc(var(--wch-cw) * ' + p.y + '),' + p.z + 'px) rotateZ(' + p.rz + 'deg) rotateY(' + p.ry + 'deg)',
            }}
          >
            <div className="wch-ghost" style={{ '--d': delay + i * 0.12 + 's' }}>
              <div className="wch-lift">
                <div className="wch-bob" style={{ '--b': -i * 2.1 + 's' }}>
                  <Card c={c} pose={p} />
                </div>
              </div>
            </div>
          </Tag>
        )
      })}
    </div>
  )
}

// The wordmark text is stretched to the full width. Seravek and Nunito Sans
// capitals are roughly 0.66 em wide.
function Line({ text, d }) {
  const fs = 200
  const w = Math.round(text.length * fs * 0.66)
  return (
    <svg className="wch-line wch-slam" style={{ '--d': d + 's' }} viewBox={'0 0 ' + w + ' ' + Math.round(fs * 0.76)} preserveAspectRatio="xMidYMin meet" aria-hidden>
      <text x="0" y={Math.round(fs * 0.74)} fontSize={fs} textLength={w} lengthAdjust="spacingAndGlyphs">
        {text}
      </text>
    </svg>
  )
}

export default function FormatHero({
  formats,
  value,
  onChange,
  word = 'ETHEREAL',
  lines = ['ETHEREAL', 'STUDIO'],
  note = 'Tap a card to start',
  ctaLabel = 'Set options',
  onCta,
  field = '#fffaf6',
  type = '#efc7b8',
  height = '100svh',
}) {
  const rootRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, visible = true
    const tick = () => {
      raf = 0
      x += (tx - x) * 0.06
      y += (ty - y) * 0.06
      root.style.setProperty('--wch-px', x.toFixed(4))
      root.style.setProperty('--wch-py', y.toFixed(4))
      if (visible && (Math.abs(tx - x) > 0.0005 || Math.abs(ty - y) > 0.0005)) raf = requestAnimationFrame(tick)
    }
    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick)
    }
    const move = (e) => {
      const r = root.getBoundingClientRect()
      tx = ((e.clientX - r.left) / r.width) * 2 - 1
      ty = ((e.clientY - r.top) / r.height) * 2 - 1
      kick()
    }
    const leave = () => {
      tx = 0
      ty = 0
      kick()
    }
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting
      if (visible) kick()
    })
    io.observe(root)
    root.addEventListener('pointermove', move)
    root.addEventListener('pointerleave', leave)
    return () => {
      io.disconnect()
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', leave)
      cancelAnimationFrame(raf)
    }
  }, [])

  const vars = {
    height,
    '--wch-field': field,
    '--wch-type': type,
    '--wch-g': 'clamp(16px, 2.6cqw, 40px)',
    '--wch-cw': formats.length > 3 ? 'clamp(120px, min(17.5cqw, 34cqh), 330px)' : 'clamp(130px, min(21cqw, 36cqh), 360px)',
    '--wch-spread': '1',
    '--wch-ct': '22cqh',
    '--wch-ch': '58cqh',
    '--wch-blur': 'clamp(6px, 1.2cqw, 16px)',
    '--wch-px': '0',
    '--wch-py': '0',
  }

  return (
    <section ref={rootRef} className={`wch-root ${formats.length > 3 ? "wch-four" : ""}`} style={vars} aria-label="Choose a post type or open the library">
      <style>{CSS}</style>

      <h1 className="wch-mark">
        <span className="wch-wide">
          <Line text={word} d={0.35} />
        </span>
        <span className="wch-narrow">
          <Line text={lines[0]} d={0.35} />
          <Line text={lines[1]} d={0.5} />
        </span>
        <span className="sr-only">{word}</span>
      </h1>

      <div className="wch-shadows" aria-hidden>
        <div className="wch-stage" style={{ top: 'var(--wch-ct)' }}>
          <Fan cards={formats} delay={0.8} value={value} />
        </div>
      </div>
      <div className="wch-stage">
        <Fan cards={formats} delay={0.8} value={value} onChange={onChange} interactive />
      </div>

      <div className="wch-foot">
        <span className="wch-tray wch-in" style={{ '--d': '1.45s' }}>
          <button type="button" className="wch-cta" onClick={onCta}>
            {ctaLabel}
            <i aria-hidden>↓</i>
          </button>
        </span>
        <p className="wch-note wch-in" style={{ '--d': '1.3s' }}>
          {note}
        </p>
      </div>
    </section>
  )
}
