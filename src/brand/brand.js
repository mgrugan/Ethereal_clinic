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
  'realistic live-action footage shot on a cinema camera on a gimbal, soft light, no morphing, no warping faces or hands, no text appearing'

// Reel lengths go up in 5 second steps. AI reels are one scene filmed in
// parts of 10 or 5 seconds (see reelPlan in stories.js). EXTRA_SHOTS vary the
// photo when she asks for more options of a post.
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
// One wide photo for a whole carousel. The cover's person is at the far
// left; the slides after it show the treatment happening and a happy client,
// so no slide is an empty room. solution: the idea's own treatment shot.
export function panoramaPrompt(subject, slides, product = false, solution = '') {
  const part = Math.round(100 / slides)
  const people = [
    `around the middle of the frame: ${solution || 'a clinician in a soft cream uniform caring for a relaxed client on a treatment bed'}, seen from the side`,
    'further right: a client sitting up afterward, smiling softly at her result in a hand mirror',
    'near the far right: a calm reception corner with a smiling staff member in a cream top at a desk',
  ].slice(0, slides >= 5 ? 3 : slides === 4 ? 2 : 1)
  return [
    `ultra wide seamless panoramic photograph, one continuous scene about ${slides} times wider than it is tall`,
    subject,
    `the main person is at the far left of the frame, centered within the left ${part} percent, seen from the front or three-quarter view with the face sharp and in focus, never from behind, head and shoulders with the head in the middle of the frame height and plain empty wall above the head filling the top third`,
    ...people,
    'the people are spread evenly across the width with calm open space between them, no person close to another',
    'all in one single continuous room photographed in one exposure: the same walls, floor, soft daylight and color running unbroken from the left edge to the right edge, linen, plants, a treatment bed, skincare on a shelf',
    'not a collage, no panels, no split screen, no borders, no dividing lines, no frames, no seams',
    'lower third of the whole frame calm and uncluttered, one consistent eye level and light direction across the whole width',
    photoStyle(product),
  ].join(', ')
}

// The carousel cover is made on its own by the realistic photo model, framed
// so the big word can sit behind or just above the person. One of two
// framings is picked each time, for variety.
export const COVER_FRAMINGS = [
  'photographed from a few steps back with an 85mm lens: waist-up, the person sharp and centered, the top of their head about 30 percent down from the top of the frame, plain softly lit wall above the head',
  'head-and-shoulders portrait from the front or three-quarter view with an 85mm lens, face sharp and in focus, the top of the head about a quarter of the way down the frame, plain softly lit wall above the head',
]
const REAL_PERSON = 'an ordinary real person, not a model: natural imperfect skin with pores and fine lines, natural flyaway hair, a relaxed unposed expression, candid documentary photo, never glossy or doll-like'
export function coverPrompt(subject) {
  const framing = COVER_FRAMINGS[Math.floor(Math.random() * COVER_FRAMINGS.length)]
  return photoPrompt(`${subject}, ${REAL_PERSON}`, framing)
}
