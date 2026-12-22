// Single source of truth for the look of every generated piece.

export const BRAND = {
  name: 'Ethereal Rejuvenation Clinic',
  locations: 'Kirkland | Mercer Island',
  site: 'etherealrejuvenation.com',
  phones: { kirkland: '425 223 9641', mercer: '206 375 9553' },
  colors: {
    blush: '#f7d4c7',
    blushDeep: '#e9b8a6',
    gold: '#c6a15b',
    espresso: '#3a2e2a',
    cream: '#fbf6f1',
    stone: '#8a7b72',
  },
}

export const SIZES = {
  post: { w: 1080, h: 1350, aspect: '4:5' },
  // the carousel photo spans slide 1 and part of slide 2, so it is wide
  carousel: { w: 1080, h: 1350, aspect: '4:5', photoAspect: '16:9' },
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
  'no text, no letters, no logos, no watermark, no product labels',
].join(', ')

export const MOTION_STYLE =
  'slow, subtle handheld camera drift, natural movement, soft light, no morphing, no text appearing'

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
export function photoPrompt(subject, shot = '') {
  return `${subject}${shot ? `, ${shot}` : ''}, ${PHOTO_STYLE}`
}
// Her own description, tidied: one line, length capped.
export function cleanBrief(text) {
  return String(text || '').replace(/\s+/g, ' ').trim().slice(0, BRIEF_MAX)
}

// For layered designs (big word behind the subject): keep the subject central
// with room above, so the word can sit behind their head and shoulders.
export const DEPTH_FRAMING = 'subject centered in the frame, head and shoulders in the middle third, clear space above the head'

// Each carousel slide gets its own photo from the same story, so the set feels
// like one shoot: a different shot per slide, same light and palette.
export const CAROUSEL_SHOTS = [
  'close-up detail of skin texture and hands, same setting and light',
  'skincare textures and products on soft linen, same palette',
  'calm treatment room detail, same soft daylight',
  'soft profile portrait looking away, same setting',
]
export const CAROUSEL_CTA_SCENE = 'serene minimalist med spa reception with fresh white flowers and soft daylight, no people'
