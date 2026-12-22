import { useId } from 'react'

/**
 * Shiny button: a glowing edge sweeps around the border, and on hover or
 * keyboard focus it widens, brightens and the inside glows. Adapted from the
 * Shiny Button component, in the brand colors (espresso fill, cream label,
 * warm gold-brown glow) as a raised 3D pill with a disabled state.
 */
export default function ShinyButton({
  label = 'Generate',
  onClick,
  disabled = false,
  className = '',
  fillColor = '#4a2314',
  insetColor = '#331810',
  labelColor = '#fffaf6',
  accentColor = '#b8864b',
  accentSoftColor = '#e6c28a',
  sweepDuration = 3,
  easeDuration = 0.8,
  arcWidth = 5,
  cornerRadius = 999,
  speckleOpacity = 0.35,
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const s = `gleam-${id}`

  const css = `
    @property --ga-${id} { syntax: "<angle>"; initial-value: 0deg; inherits: false; }
    @property --gao-${id} { syntax: "<angle>"; initial-value: 0deg; inherits: false; }
    @property --gp-${id} { syntax: "<percentage>"; initial-value: ${arcWidth}%; inherits: false; }
    @property --gs-${id} { syntax: "<color>"; initial-value: #fffaf6; inherits: false; }

    .${s} {
      --animation: ga-${id} linear infinite;
      --duration: ${sweepDuration}s;
      --transition: ${easeDuration}s cubic-bezier(0.25, 1, 0.5, 1);
      isolation: isolate;
      position: relative;
      overflow: hidden;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 48px;
      padding: 0 2.25rem;
      font: inherit;
      font-size: 0.9375rem;
      font-weight: 500;
      line-height: 1.2;
      border: 1px solid transparent;
      border-radius: ${cornerRadius}px;
      color: ${labelColor};
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
      background:
        linear-gradient(${fillColor}, ${fillColor}) padding-box,
        conic-gradient(
          from calc(var(--ga-${id}) - var(--gao-${id})),
          transparent,
          ${accentColor} var(--gp-${id}),
          var(--gs-${id}) calc(var(--gp-${id}) * 2),
          ${accentColor} calc(var(--gp-${id}) * 3),
          transparent calc(var(--gp-${id}) * 4)
        ) border-box;
      /* raised 3D: top highlight, dark bottom edge, drop shadow */
      box-shadow:
        inset 0 0 0 1px ${insetColor},
        inset 0 2px 0 -1px rgba(255, 255, 255, 0.18),
        inset 0 -2px 0 -1px rgba(0, 0, 0, 0.35),
        0 1px 1px rgba(51, 24, 16, 0.3),
        0 10px 22px -8px rgba(51, 24, 16, 0.6);
      transition: var(--transition);
      transition-property: --gao-${id}, --gp-${id}, --gs-${id};
    }
    .${s}::before, .${s}::after, .${s} span::before {
      content: "";
      pointer-events: none;
      position: absolute;
      inset-inline-start: 50%;
      inset-block-start: 50%;
      translate: -50% -50%;
      z-index: -1;
    }
    .${s}:active:not(:disabled) { translate: 0 1px; box-shadow: inset 0 0 0 1px ${insetColor}, inset 0 2px 5px rgba(0, 0, 0, 0.4), 0 1px 1px rgba(51, 24, 16, 0.25); }
    .${s}::before {
      --size: calc(100% - 6px);
      width: var(--size);
      height: var(--size);
      background: radial-gradient(circle at 2px 2px, #fffaf6 0.5px, transparent 0) padding-box;
      background-size: 4px 4px;
      background-repeat: space;
      mask-image: conic-gradient(from calc(var(--ga-${id}) + 45deg), black, transparent 10% 90%, black);
      border-radius: inherit;
      opacity: ${speckleOpacity};
    }
    .${s}::after {
      --animation: shimmer-${id} linear infinite;
      width: 100%;
      aspect-ratio: 1;
      background: linear-gradient(-50deg, transparent, ${accentColor}, transparent);
      mask-image: radial-gradient(circle at bottom, transparent 40%, black);
      opacity: 0.5;
    }
    .${s} span { z-index: 1; }
    .${s} span::before {
      --size: calc(100% + 1rem);
      width: var(--size);
      height: var(--size);
      box-shadow: inset 0 -1ex 2rem 4px ${accentColor};
      opacity: 0;
      transition: opacity var(--transition);
      animation: calc(var(--duration) * 1.5) breathe-${id} linear infinite;
    }
    .${s}, .${s}::before, .${s}::after {
      animation: var(--animation) var(--duration), var(--animation) calc(var(--duration) / 0.4) reverse paused;
      animation-composition: add;
    }
    .${s}:is(:hover, :focus-visible, :active):not(:disabled) {
      --gp-${id}: 20%;
      --gao-${id}: 95deg;
      --gs-${id}: ${accentSoftColor};
    }
    .${s}:is(:hover, :focus-visible, :active):not(:disabled),
    .${s}:is(:hover, :focus-visible, :active):not(:disabled)::before,
    .${s}:is(:hover, :focus-visible, :active):not(:disabled)::after { animation-play-state: running; }
    .${s}:is(:hover, :focus-visible, :active):not(:disabled) span::before { opacity: 1; }
    .${s}:focus-visible { outline: 2px solid ${accentColor}; outline-offset: 3px; }
    .${s}:disabled { cursor: not-allowed; opacity: 0.45; }
    .${s}:disabled, .${s}:disabled::before, .${s}:disabled::after { animation: none; }

    @keyframes ga-${id} { to { --ga-${id}: 360deg; } }
    @keyframes shimmer-${id} { to { rotate: 360deg; } }
    @keyframes breathe-${id} { from, to { scale: 1; } 50% { scale: 1.2; } }

    @media (prefers-reduced-motion: reduce) {
      .${s}, .${s}::before, .${s}::after, .${s} span::before { animation: none !important; }
      .${s} { transition: none; }
    }
  `

  return (
    <>
      <style>{css}</style>
      <button type="button" className={`${s} ${className}`} onClick={onClick} disabled={disabled}>
        <span>{label}</span>
      </button>
    </>
  )
}
