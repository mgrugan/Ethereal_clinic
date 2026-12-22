// Buttons are raised 3D pills (see .btn-3d in index.css). Fields have 10px
// corners, small labels 6px, panels 16px.
// Only true circles (logo, dots) are fully round.

// Shared UI classes so every button, field and panel uses the same size and
// spacing. Spacing scale used across the app: 2 (8px) inside groups,
// 3 (12px) between related controls, 4 to 6 (16 to 24px) between blocks,
// 8 to 12 (32 to 48px) between page sections.

const btnBase =
  'inline-flex h-11 items-center justify-center gap-2 px-5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold'

export const btn = {
  primary: `${btnBase} btn-3d btn-3d-dark`,
  secondary: `${btnBase} btn-3d btn-3d-light`,
  accent: `${btnBase} btn-3d btn-3d-dark px-8`,
}

export const field =
  'h-11 w-full rounded-[10px] border border-espresso/15 bg-cream px-4 text-sm text-espresso focus:outline-2 focus:outline-gold'

export const textField =
  'w-full rounded-[10px] border border-espresso/10 bg-cream/60 px-4 py-3 text-espresso focus:outline-2 focus:outline-gold'

export const label = 'mb-2 block text-xs uppercase tracking-[0.2em] text-stone'

export const panel = 'rounded-2xl bg-white shadow-[0_12px_40px_-24px_rgba(74,35,20,0.35)]'
