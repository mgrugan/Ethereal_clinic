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
  'no text, no letters, no logos, no watermark, no product labels',
].join(', ')

export const MOTION_STYLE =
  'slow, subtle handheld camera drift, natural movement, soft light, no morphing, no text appearing'
