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
  '.wch-root{position:relative;width:100%;overflow:hidden;container-type:size;background:var(--wch-field);color:#3a2e2a;isolation:isolate}' +
  '.wch-root *{box-sizing:border-box}' +
    '.wch-mark{position:absolute;left:0;right:0;top:clamp(14px,3cqh,36px);z-index:1;display:flex;flex-direction:column;gap:0;margin:0}' +
  '.wch-line{display:block;width:100%;height:auto;overflow:visible;clip-path:inset(0 0 0 0)}' +
  '.wch-line text{font-family:var(--font-display);font-weight:500;fill:var(--wch-type)}' +
  '.wch-slam{animation:wch-slam .8s cubic-bezier(.16,.84,.3,1) both;animation-delay:var(--d,0s)}' +
  '.wch-narrow{display:none}' +
  '.wch-stage{pointer-events:none;position:absolute;left:0;right:0;top:var(--wch-ct);height:var(--wch-ch);z-index:3;perspective:1200px;perspective-origin:50% 30%}' +
  '.wch-shadows{position:absolute;inset:0;z-index:2;filter:blur(var(--wch-blur));opacity:.32;mix-blend-mode:multiply;pointer-events:none;transform:translate(calc(var(--wch-px) * -22px + 3cqw),calc(var(--wch-py) * -10px + 4.6cqh)) skewX(-14deg)}' +
  '.wch-fan{pointer-events:none;position:absolute;inset:0;transform-style:preserve-3d;transform:rotateX(calc(18deg + var(--wch-py) * -5deg)) rotateY(calc(var(--wch-px) * 9deg))}' +
  '.wch-shadows .wch-fan{transform:rotateX(18deg)}' +
  '.wch-slot{pointer-events:auto;position:absolute;left:50%;top:50%;width:var(--wch-cw);height:calc(var(--wch-cw) * 1.32);transform-style:preserve-3d;padding:0;border:0;background:none;cursor:pointer;color:inherit;font:inherit;text-align:left}' +
  '.wch-slot:focus-visible{outline:none}' +
  '.wch-slot:focus-visible .wch-face{box-shadow:inset 0 0 0 3px #f7d4c7}' +
  '.wch-ghost{position:absolute;inset:0;transform-style:preserve-3d;animation:wch-fly 1.1s cubic-bezier(.2,.75,.25,1) both;animation-delay:var(--d,0s)}' +
  '.wch-shadows .wch-ghost{animation-name:wch-fly-s}' +
  '.wch-lift{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .45s cubic-bezier(.2,.7,.2,1)}' +
  '.wch-slot:hover .wch-lift{transform:translate3d(0,-3%,30px)}' +
  '.wch-slot[aria-pressed=true] .wch-lift{transform:translate3d(0,-6%,60px)}' +
  '.wch-bob{position:absolute;inset:0;transform-style:preserve-3d;animation:wch-bob 7s ease-in-out infinite;animation-delay:var(--b,0s)}' +
  '.wch-strip{position:absolute;top:0;height:100%;width:calc(var(--wch-cw) / ' + STRIPS + ' + 2px);transform-style:preserve-3d;transform-origin:0 50%}' +
  '.wch-face{position:absolute;top:0;height:100%;width:var(--wch-cw);background:#3a2e2a;color:#fbf6f1;overflow:hidden;backface-visibility:hidden;transition:box-shadow .3s}' +
  '.wch-slot[aria-pressed=true] .wch-face{box-shadow:inset 0 0 0 calc(var(--wch-cw) * .018) #c6a15b}' +
  '.wch-clip{position:absolute;inset:0;overflow:hidden}' +
  '.wch-shadows .wch-face{background:#3a1c0c;box-shadow:none!important}' +
  '.wch-shadows .wch-face>*{display:none}' +
  '.wch-name{position:absolute;left:8%;right:8%;bottom:15%;font-family:var(--font-display);font-weight:500;font-size:calc(var(--wch-cw) * .14);line-height:1;letter-spacing:-.01em;color:#fbf6f1}' +
  '.wch-slot[aria-pressed=true] .wch-name{color:#c6a15b}' +
  '.wch-shade{position:absolute;inset:0;background:linear-gradient(to top,rgba(43,33,30,.88) 0%,rgba(43,33,30,.35) 38%,rgba(43,33,30,0) 60%)}' +
  '.wch-role{position:absolute;left:8%;right:8%;bottom:6%;font-family:var(--font-sans);font-size:calc(var(--wch-cw) * .05);line-height:1.35;color:rgba(251,246,241,.78)}' +
  '.wch-role b{font-weight:500;color:#fbf6f1}' +
  '.wch-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;background:linear-gradient(150deg,#fbf6f1,#f7d4c7 60%,#e9b8a6)}' +
  '.wch-idx{position:absolute;right:7%;top:5%;padding:.35em .7em;border-radius:6px;background:rgba(251,246,241,.82);font-family:var(--font-sans);font-size:calc(var(--wch-cw) * .045);color:#3a2e2a;font-variant-numeric:tabular-nums}' +
  '.wch-foot{position:absolute;left:var(--wch-g);right:var(--wch-g);bottom:clamp(18px,4cqh,44px);display:flex;flex-direction:column;align-items:center;gap:10px;z-index:6;text-align:center}' +
  '.wch-note{margin:0;font-size:13px;line-height:1.4;color:#8a7b72}' +
  // Outlined pill. Fills in on hover (mouse), on press (touch) and on keyboard focus.
  '.wch-cta{display:inline-flex;align-items:center;gap:14px;min-height:50px;padding:0 10px 0 24px;border:1.5px solid #3a2e2a;border-radius:10px;background:transparent;color:#3a2e2a;font:inherit;font-size:15px;font-weight:500;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:background-color .25s,color .25s,transform .25s cubic-bezier(.2,.7,.2,1)}' +
  '.wch-cta i{display:grid;place-items:center;width:28px;height:28px;border:1px solid currentColor;border-radius:6px;font-style:normal;opacity:.7;transition:transform .25s}' +
  '@media (hover:hover){.wch-cta:hover{background:#3a2e2a;color:#fbf6f1;transform:translateY(-2px)}.wch-cta:hover i{transform:translateY(2px)}}' +
  '.wch-cta:active{background:#3a2e2a;color:#fbf6f1}' +
  '.wch-cta:focus-visible{outline:2px solid #c6a15b;outline-offset:3px;background:#3a2e2a;color:#fbf6f1}' +
  '.wch-in{animation:wch-rise .7s cubic-bezier(.2,.7,.2,1) both;animation-delay:var(--d,0s)}' +
  '@keyframes wch-slam{0%{opacity:0;transform:translateY(34%) scaleY(1.18);clip-path:inset(100% 0 0 0)}60%{opacity:1}100%{opacity:1;transform:none;clip-path:inset(0 0 0 0)}}' +
  '@keyframes wch-fly{0%{opacity:0;transform:translate3d(0,60%,-500px) rotateZ(-30deg);filter:blur(10px)}45%{opacity:.35;filter:blur(6px)}100%{opacity:1;transform:none;filter:none}}' +
  '@keyframes wch-fly-s{0%{opacity:0;transform:translate3d(0,60%,-500px) rotateZ(-30deg)}100%{opacity:1;transform:none}}' +
  '@keyframes wch-bob{0%,100%{transform:translate3d(0,0,0) rotateZ(0)}50%{transform:translate3d(0,-2.2%,18px) rotateZ(.8deg)}}' +
  '@keyframes wch-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
  '@container (max-aspect-ratio:1/1){.wch-wide{display:none}.wch-narrow{display:block}.wch-stage{--wch-cw:min(35cqw,29cqh);--wch-spread:.8;top:24cqh!important;height:60cqh}}' +
  // small screens: the fine print is too small to read on a tilted card, so show just the name and photo
  '@container (max-width:640px){.wch-role,.wch-idx{display:none}.wch-name{bottom:8%;font-size:calc(var(--wch-cw) * .17)}}' +
  '@media (prefers-reduced-motion:reduce){.wch-slam,.wch-ghost,.wch-bob,.wch-in{animation:none}.wch-lift{transition:none}}'

// how each card sits in the fan: x/y offset (in card widths), turn, tilt, curl per strip (deg)
const POSE = [
  { x: -1.08, y: 0.1, z: -60, rz: -16, ry: 22, curl: 7 },
  { x: 0, y: -0.02, z: 0, rz: -4, ry: 4, curl: -6 },
  { x: 1.02, y: -0.16, z: 60, rz: 12, ry: -20, curl: 8 },
]

function Card({ c, i, total }) {
  const sw = 'calc(var(--wch-cw) / ' + STRIPS + ')'
  const pose = POSE[i % POSE.length]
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
            <div className="wch-idx">
              {String(i + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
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
        const p = POSE[i % POSE.length]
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
                  <Card c={c} i={i} total={cards.length} />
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
  field = '#fbf6f1',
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
    '--wch-cw': 'clamp(130px, min(21cqw, 36cqh), 360px)',
    '--wch-spread': '1',
    '--wch-ct': '22cqh',
    '--wch-ch': '58cqh',
    '--wch-blur': 'clamp(6px, 1.2cqw, 16px)',
    '--wch-px': '0',
    '--wch-py': '0',
  }

  return (
    <section ref={rootRef} className="wch-root" style={vars} aria-label="Choose a post type">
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
        <button type="button" className="wch-cta wch-in" style={{ '--d': '1.45s' }} onClick={onCta}>
          {ctaLabel}
          <i aria-hidden>↓</i>
        </button>
        <p className="wch-note wch-in" style={{ '--d': '1.3s' }}>
          {note}
        </p>
      </div>
    </section>
  )
}
