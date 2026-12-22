// Single source of truth for the look of every generated piece.

export const BRAND = {
  name: 'Ethereal Rejuvenation Clinic',
  locations: 'Kirkland | Mercer Island',
  site: 'etherealrejuvenation.com',
  phones: { kirkland: '425 223 9641', mercer: '206 375 9553' },
  colors: {
    blush: '#fcd1bf',
    blushDeep: '#f4b597',
    gold: '#cc7947',
    espresso: '#4a2314',
    cream: '#fffaf6',
    stone: '#8c5a42',
  },
}

export const SIZES = {
  post: { w: 1080, h: 1350, aspect: '4:5' },
  // the carousel is one panorama made at the full strip size
  carousel: { w: 1080, h: 1350, aspect: '4:5' },
  video: { w: 1080, h: 1920, aspect: '9:16' },
}

// Appended to every image prompt. The point is to look like a real photo
// shoot in a real clinic, not a stock AI render: film stock, natural light,
// visible skin texture, quiet composition, and never any text in the image
// (all text is layered on top by the app in brand fonts).
export const PHOTO_STYLE = [
  'editorial photograph shot on 35mm film, Kodak Portra 400',
  'soft natural window light, warm neutral palette of cream, blush and muted gold',
  'real unretouched skin texture with visible pores, no airbrushing',
  'candid and calm, shallow depth of field, generous empty space for text',
  'medium or wide framing, never a tight close-up: the person or object takes up at most two thirds of the frame, with the room visible around them',
  'any cream, serum or oil looks clean and refined: a neat smooth swirl in an open jar, a tidy dollop, a single drop, or already rubbed in, never messy blobs, puddles or smears',
  'massage and treatments look calm and tidy: neatly folded towels, clean hands',
].join(', ')
// Without a real product: other bottles stay plain, and nothing has text.
const NO_TEXT = 'any other bottles plain and unlabeled, no text, no letters, no logos, no watermark, no product labels'
// With the real product photo: its own label stays, nothing else has text.
const KEEP_LABEL = 'keep the product label and Epionce logo exactly as in the reference image, no other text, no captions, no watermark'
export const photoStyle = (product) => `${PHOTO_STYLE}, ${product ? KEEP_LABEL : NO_TEXT}`

export const MOTION_STYLE =
  'realistic live-action footage, natural movement, soft light, no morphing, no warping faces or hands, no text appearing'

// Reels are built from 5 second clips, one per photo, so a 20 second reel is
// 4 photos and 4 clips. Each extra clip gets a different shot so the reel
// reads like one shoot rather than the same frame four times.
export const CLIP_SECONDS = 5
export const MAX_REEL_SECONDS = 20
export const EXTRA_SHOTS = [
  'closer detail shot of the same moment',
  'wider shot showing the calm setting',
  'detail of hands and textures',
]
export const EXTRA_MOTIONS = ['slow gentle push in', 'slow sideways drift', 'subtle slow pull back']

// Every photo prompt ends with PHOTO_STYLE, so a photo always keeps the
// realistic film look and never has text in it, whatever the subject is.
export const BRIEF_MAX = 300
export function photoPrompt(subject, shot = '', product = false) {
  return `${subject}${shot ? `, ${shot}` : ''}, ${photoStyle(product)}`
}
// Her own description, tidied: one line, length capped.
export function cleanBrief(text) {
  return String(text || '').replace(/\s+/g, ' ').trim().slice(0, BRIEF_MAX)
}

// For layered designs (big word behind the subject): keep the subject central
// with room above, so the word can sit behind their head and shoulders.
export const DEPTH_FRAMING = 'medium shot, subject centered from the waist up, taking up about half of the frame, clear space above the head and room visible on both sides'

// A carousel is one continuous photo the width of every slide together, so
// swiping moves through a single scene. The person stands at the far left
// (the cover), and the rest of the room carries on to the right.
export function panoramaPrompt(subject, slides, product = false) {
  return [
    `ultra wide seamless panoramic photograph, one continuous scene about ${slides} times wider than it is tall`,
    subject,
    `the person is only at the far left of the frame, filling the left ${Math.round(100 / slides)} percent, head and shoulders, clear space above the head`,
    'the rest of the frame continues the same calm room to the right: soft daylight, linen, plants, a treatment bed, skincare on a shelf, spread evenly with quiet plain areas between them',
    'lower third of the whole frame calm and uncluttered, one consistent eye level and light direction across the whole width',
    photoStyle(product),
  ].join(', ')
}
