// Internal content library, written from the clinic's own website
// (etherealrejuvenation.com and its shop). Every service, device and product
// named here is one the clinic lists. Facts like "results in 2 to 7 days" or
// "SPF 50, water resistant 80 minutes" are the clinic's or the product page's
// own wording. Re-check them with the clinic before publishing.
//
// Rules for writing here:
//  - No invented numbers. Only figures the clinic's pages state.
//  - Treatment claims say "can help", never "will fix". Treatment captions
//    end with the DISCLAIMER line.
//  - `scene` describes a photo with NO text in it. Text is layered by the app.
//  - `product` names a product in src/content/products.js. When an idea has
//    one, the real product photo is given to the image model, so the bottle,
//    tube or jar in the picture is the actual Epionce product.
//  - `words`: the big word behind the person; a few per idea for variety.
//  - `story`: the reel's shot list (hook, problem, solution, result). Shots
//    with `product: true` show the real product.

export const DISCLAIMER = 'Results vary. Every treatment starts with a consultation.'

const CTA =
  'Book at etherealrejuvenation.com or call Kirkland 425 223 9641 | Mercer Island 206 375 9553.'

// Instagram allows at most 5 hashtags. Broad to niche: the industry, the
// category, the specific topic (from the idea), the town, then the clinic.
export const MAX_TAGS = 5
const BROAD_TAG = '#MedSpa'
const LOCAL_TAG = '#KirklandMedSpa'
const BRAND_TAG = '#EtherealRejuvenation'
const CATEGORY_TAG = {
  'HydraFacial & facials': '#Skincare',
  'Epionce skincare': '#Skincare',
  'Botox & Jeuveau': '#Injectables',
  'Juvederm fillers': '#Injectables',
  'Microneedling & lasers': '#SkinTreatment',
  'SculpSure & TempSure': '#BodyContouring',
  'Lashes & brows': '#Beauty',
  Clinic: '#Skincare',
}

const DISPLAY_WORD = {
  'HydraFacial & facials': 'GLOW',
  'Epionce skincare': 'SKIN',
  'Botox & Jeuveau': 'SMOOTH',
  'Juvederm fillers': 'SUBTLE',
  'Microneedling & lasers': 'RENEW',
  'SculpSure & TempSure': 'SCULPT',
  'Lashes & brows': 'LIFT',
  Clinic: 'CALM',
}
export const displayWord = (idea) => idea.word || idea.words?.[0] || DISPLAY_WORD[idea.service] || 'GLOW'

export function captionTags(idea) {
  const same = (a, b) => a.toLowerCase() === b.toLowerCase()
  const cat = CATEGORY_TAG[idea.service] || '#Skincare'
  const used = [BROAD_TAG, cat, LOCAL_TAG, BRAND_TAG]
  const specific = idea.tags.find((t) => !used.some((u) => same(u, t))) || '#SkincareTips'
  return [BROAD_TAG, cat, specific, LOCAL_TAG, BRAND_TAG].slice(0, MAX_TAGS)
}

export const PILLARS = {
  educate: 'Educate',
  myth: 'Myth vs fact',
  feel: 'How it feels',
  routine: 'Routine',
  seasonal: 'Seasonal',
  trust: 'Trust',
  product: 'Product',
}

export const IDEAS = [
  // ---------- HydraFacial & facials ----------
  {
    id: 'hydrafacial-event',
    service: 'HydraFacial & facials',
    pillar: 'seasonal',
    want: 'To look fresh in photos at an event without risking a reaction',
    hook: 'Big day coming? Book your HydraFacial 2 to 3 days before.',
    headline: 'Your pre-event glow',
    sub: 'HydraFacial, timed right',
    slides: [
      { title: 'Timing', body: 'Book 2 to 3 days before the event. Skin has settled and looks its freshest.' },
      { title: 'No downtime', body: 'You can wear makeup after. Nobody will know you had anything done.' },
      { title: 'Built for you', body: 'Express, Deluxe or Platinum, with boosters and LED light therapy as add-ons.' },
    ],
    caption:
      'Weddings, reunions, holiday parties, headshots. A HydraFacial cleanses, exfoliates and hydrates in one visit, and it is gentle enough for sensitive skin. Book it 2 to 3 days before the day for the best glow.',
    tags: ['#HydraFacial', '#PreEventSkin', '#GlowUp'],
    scene: 'medium shot of a woman in a soft cream robe relaxing on a treatment bed while an esthetician in black scrubs holds a sleek HydraFacial handpiece near her cheek, calm treatment room, warm lamp light',
    motion: 'the esthetician glides the handpiece slowly across the cheek, warm light flickers softly',
    beats: ['Big day coming?', 'HydraFacial, 2 to 3 days before', 'Book your glow'],
    words: ['GLOW', 'READY', 'FRESH'],
    story: {
      hook: { shot: 'an elegant dress hanging on a closet door beside a vanity, an invitation card on the table, warm evening light', text: 'Big day coming?' },
      problem: { shot: 'woman at a vanity mirror looking closely at dull tired skin in soft daylight', text: 'Skin looking tired?' },
      solution: { shot: "esthetician guiding a HydraFacial handpiece across a relaxed client's cheek on a treatment bed", text: 'HydraFacial, 2 to 3 days before' },
      result: { shot: 'woman in the elegant dress laughing at a candlelit party, fresh glowing skin', text: 'Photo ready' },
    },
  },
  {
    id: 'hydrafacial-tiers',
    service: 'HydraFacial & facials',
    pillar: 'educate',
    want: 'To know which HydraFacial to book',
    hook: 'Express, Deluxe or Platinum? Here is the difference.',
    headline: 'Which HydraFacial?',
    sub: '30, 45 or 60 minutes',
    slides: [
      { title: 'Express, 30 min', body: 'The quick version. Cleanse, exfoliate and hydrate on a lunch break.' },
      { title: 'Deluxe, 45 min', body: 'More time for your skin, with a booster chosen for you.' },
      { title: 'Platinum, 60 min', body: 'The full treatment, with room for LED light therapy and extra boosters.' },
      { title: 'How often', body: 'Monthly sessions keep the results going.' },
    ],
    caption:
      'Every HydraFacial cleanses, exfoliates and hydrates. The difference is how much time and how many extras you want. Not sure? Ask at your visit and we will match it to your skin.',
    tags: ['#HydraFacial', '#HydraFacialKirkland', '#FacialTreatment'],
    scene: 'tidy treatment room with a HydraFacial machine beside a made treatment bed, folded cream towels and a small vase of dried flowers, soft afternoon window light',
    motion: 'slow push in toward the treatment bed, curtain moving gently in the light',
    beats: ['Express, Deluxe, Platinum?', '30, 45 or 60 minutes', 'Ask which fits your skin'],
    words: ['CHOOSE', 'FRESH', 'CLEAN'],
    story: {
      hook: { shot: 'calm treatment room with a HydraFacial machine and a made bed, warm lamp light', text: 'Which HydraFacial?' },
      problem: { shot: 'woman reading a spa menu on her phone in a bright cafe, slightly unsure', text: 'Express, Deluxe, Platinum?' },
      solution: { shot: "esthetician gliding a HydraFacial handpiece over a client's forehead, LED panel waiting beside the bed", text: '30, 45 or 60 minutes' },
      result: { shot: 'relaxed woman sitting up on the treatment bed with fresh clean skin, smiling', text: 'Monthly keeps it going' },
    },
  },
  {
    id: 'sensitive-skin-facial',
    service: 'HydraFacial & facials',
    pillar: 'myth',
    want: 'A facial that will not leave her sensitive skin red and angry',
    hook: 'Myth: Facials are too harsh for sensitive skin.',
    headline: 'Sensitive skin welcome',
    sub: 'Gentle, non-irritating, fully customizable',
    slides: [
      { title: 'The myth', body: '"My skin is too sensitive for a facial."' },
      { title: 'The fact', body: 'HydraFacial is gentle and non-irritating, and every step can be adjusted to your skin.' },
      { title: 'Afterwards', body: 'You can wear makeup right after. Skin keeps improving for 5 to 7 days.' },
    ],
    caption:
      'If past facials left you red and blotchy, it was the treatment, not your skin. HydraFacial is gentle and customizable, so even sensitive and dry skin can get a proper deep clean and hydration.',
    tags: ['#SensitiveSkin', '#HydraFacial', '#GentleSkincare'],
    scene: 'medium shot of a woman with fair sensitive skin and light freckles, calm expression, wrapped in a white towel on a treatment bed, soft diffused light',
    motion: 'she slowly opens her eyes and smiles, soft light drifts across the room',
    beats: ['Too sensitive for facials?', 'Not this one', 'Gentle. Customized.'],
    words: ['GENTLE', 'CALM', 'SOFT'],
    story: {
      hook: { shot: 'woman touching her slightly flushed cheek in a bathroom mirror, soft daylight', text: 'Too sensitive for facials?' },
      problem: { shot: 'woman hesitating at a clinic front desk, hand on her cheek', text: 'Past facials left you red?' },
      solution: { shot: "esthetician gently guiding a HydraFacial handpiece over a calm client's cheek, soft towels around her", text: 'Gentle and customized' },
      result: { shot: 'woman with calm even skin putting on light makeup at a vanity, smiling', text: 'Makeup on right after' },
    },
  },

  // ---------- Epionce skincare ----------
  {
    id: 'lytic-renewal-duo',
    service: 'Epionce skincare',
    pillar: 'product',
    product: 'renewal-facial-cream',
    want: 'Anti-aging results without the irritation she got from retinol',
    hook: 'Retinol made your skin peel? Meet the Epionce duo.',
    headline: 'The retinol alternative',
    sub: 'Lytic Tx + Renewal Facial Cream',
    slides: [
      { title: 'The problem', body: 'Retinoids can work, but plenty of skin answers with peeling, redness and flaking.' },
      { title: 'Step 1: Lytic Tx', body: 'A moderate-strength treatment lotion with salicylic and azelaic acid.' },
      { title: 'Step 2: Renewal', body: "Epionce's flagship cream, made to help reverse visible signs of aging." },
      { title: 'Together', body: 'Clinically shown to give better visible anti-aging results than leading retinoids.' },
    ],
    caption:
      'Used together, Epionce Lytic Tx and Renewal Facial Cream are clinically shown to give better visible anti-aging results than leading retinoids, without the irritation. Both are in stock at the clinic and in our online shop.',
    tags: ['#Epionce', '#RetinolAlternative', '#MedicalGradeSkincare'],
    scene: 'the jar of cream from the reference image sitting on a travertine bathroom ledge with a folded linen towel and a sprig of eucalyptus, soft morning window light, a woman in a cream robe softly out of focus in the background',
    motion: 'soft morning light slowly moves across the jar and the stone',
    beats: ['Retinol made you peel?', 'Lytic Tx + Renewal', 'Results without the irritation'],
    words: ['RENEW', 'REVERSE', 'DUO'],
    story: {
      hook: { shot: 'woman at a bathroom mirror frowning at dry flaky patches on her cheek, soft daylight', text: 'Retinol made you peel?' },
      problem: { shot: 'cluttered bathroom shelf of half-used skincare bottles, a woman pushing them aside', text: 'Too harsh, too many products' },
      solution: { shot: 'the Epionce jar from the reference image open on a travertine ledge, a clean hand taking a small neat amount', text: 'Lytic Tx + Renewal', product: true },
      result: { shot: 'woman with smooth calm skin smiling in morning window light', text: 'Results, minus the irritation' },
    },
  },
  {
    id: 'daily-shield-spf',
    service: 'Epionce skincare',
    pillar: 'myth',
    product: 'daily-shield-tinted-spf-50-sunscreen',
    want: 'An SPF she will actually wear every day under makeup',
    hook: 'Myth: You do not need sunscreen when it is cloudy.',
    headline: 'Clouds are not SPF',
    sub: 'Daily Shield Tinted SPF 50',
    slides: [
      { title: 'The myth', body: '"It is cloudy, I can skip sunscreen."' },
      { title: 'The fact', body: 'UV light passes through clouds. Your skin is exposed on gray days too.' },
      { title: 'The fix', body: 'Daily Shield Tinted SPF 50. Mineral zinc and titanium, water resistant for 80 minutes.' },
      { title: 'Bonus', body: 'The tint evens out skin tone, so it can stand in for a light foundation.' },
    ],
    caption:
      'Gray skies do not block UV. Epionce Daily Shield Tinted SPF 50 is a mineral sunscreen with a sheer tint that evens skin tone and sits well under makeup. It carries The Skin Cancer Foundation Seal of Recommendation.',
    tags: ['#SPFEveryDay', '#MineralSunscreen', '#Epionce'],
    scene: 'the sunscreen bottle from the reference image standing on a white window sill beside a rain-streaked window with misty evergreens outside, a cozy knit sleeve and hand resting next to it, soft gray daylight',
    motion: 'raindrops slide down the window behind the bottle, light shifts softly',
    beats: ['"It\'s cloudy"', 'UV still gets through', 'SPF 50. Every day.'],
    words: ['SHIELD', 'DAILY', 'GUARD'],
    story: {
      hook: { shot: 'rain-streaked window with misty evergreens outside, gray Seattle morning', text: '"It\'s cloudy"' },
      problem: { shot: 'woman stepping outside under a gray sky, light catching her bare skin', text: 'UV still gets through' },
      solution: { shot: 'the sunscreen bottle from the reference image on a window sill, a hand dotting a small neat amount on her fingertips', text: 'Daily Shield SPF 50', product: true },
      result: { shot: 'woman with even, protected skin walking along a misty waterfront, calm and confident', text: 'Every day. Even here.' },
    },
  },
  {
    id: 'breakout-routine',
    service: 'Epionce skincare',
    pillar: 'routine',
    product: 'purifying-wash',
    want: 'Clearer skin without drying it out',
    hook: 'Breakouts and oily skin? Start with the wash.',
    headline: 'Clearer skin, step one',
    sub: 'Purifying Wash + Lytic Plus Tx',
    slides: [
      { title: 'Cleanse', body: 'Purifying Wash uses salicylic acid to help clear blemishes, on face and body.' },
      { title: 'Treat', body: 'Lytic Plus Tx, a maximum-strength lotion that helps cleanse pores.' },
      { title: 'Keep it simple', body: 'Two steps, morning and night. Scrubbing harder only makes it angrier.' },
    ],
    caption:
      'Purifying Wash was named Best Cleanser in the 2024 Shape Beauty Awards. Pair it with Lytic Plus Tx for oily and problem-prone skin. Ask us which strength fits you.',
    tags: ['#AcneSkincare', '#OilySkin', '#Epionce'],
    scene: 'the tube from the reference image resting on the edge of a clean white sink with a neat folded towel and a small ceramic dish, bright morning bathroom light, a woman with a headband softly out of focus behind',
    motion: 'water drips slowly from the faucet, light shifts on the sink',
    beats: ['Breakouts?', 'Start with the wash', 'Clear, not stripped'],
    words: ['CLEAR', 'PURE', 'RESET'],
    story: {
      hook: { shot: 'young woman with a headband looking at a blemish in the bathroom mirror', text: 'Breakouts again?' },
      problem: { shot: 'harsh scrub and stacked drying products on a bathroom counter, a hand pushing them away', text: 'Scrubbing makes it worse' },
      solution: { shot: 'the tube from the reference image by the sink, clean hands working a light lather', text: 'Purifying Wash + Lytic Plus Tx', product: true },
      result: { shot: 'young woman with clearer calm skin smiling, towel around her neck, bright bathroom', text: 'Clear, not stripped' },
    },
  },
  {
    id: 'lytic-sport',
    service: 'Epionce skincare',
    pillar: 'product',
    product: 'lytic-sport-tx',
    want: 'Skincare that does not clog pores when she works out',
    hook: 'You sweat. Your skincare should keep up.',
    headline: 'Made for workouts',
    sub: 'Lytic Sport Tx',
    slides: [
      { title: 'The problem', body: 'Heavy creams plus sweat can mean clogged pores after every class.' },
      { title: 'The fix', body: 'Lytic Sport Tx is a low-lipid, maximum-strength lotion, ideal for athletic lifestyles.' },
      { title: "Who it's for", body: 'Combination to oily skin that spends time in the gym or the heat.' },
    ],
    caption:
      'Lytic Sport Tx is a low-lipid formulation, which makes it ideal for active lifestyles and humid climates. It is a maximum-strength treatment lotion for combination to oily skin.',
    tags: ['#ActiveSkin', '#WorkoutSkincare', '#Epionce'],
    scene: 'the tube from the reference image on a light wooden bench in a bright minimalist gym locker room, a rolled white towel and a water bottle beside it, a woman in athletic wear softly out of focus',
    motion: 'she slowly ties her hair back in the background, light glints on the tube',
    beats: ['You sweat', 'Skincare that keeps up', 'Lytic Sport Tx'],
    words: ['ACTIVE', 'SWEAT', 'MOVE'],
    story: {
      hook: { shot: 'woman finishing a run along a lakeside path, glowing and sweaty, morning light', text: 'You sweat' },
      problem: { shot: 'woman in a locker room touching a small blemish on her jaw in the mirror', text: 'Heavy creams clog pores' },
      solution: { shot: 'the tube from the reference image on a locker room bench, a hand squeezing a small neat dot onto fingertips', text: 'Lytic Sport Tx', product: true },
      result: { shot: 'woman with clear fresh skin walking out of the gym into daylight, bag on shoulder', text: 'Made for active skin' },
    },
  },
  {
    id: 'eye-serum',
    service: 'Epionce skincare',
    pillar: 'product',
    product: 'luminous-eye-serum',
    want: 'Less puffy, tired-looking eyes in the morning',
    hook: 'Slept fine. Eyes say otherwise?',
    headline: 'Wake up your eyes',
    sub: 'Luminous Eye Serum',
    slides: [
      { title: 'What it targets', body: 'The look of puffiness, dark circles, fine lines and droopiness.' },
      { title: 'What is inside', body: 'Botanicals like watermelon, astragalus and cacao, plus algae extracts.' },
      { title: 'How to use', body: 'A small amount, patted around the eye with your ring finger.' },
    ],
    caption:
      'Luminous Eye Serum is clinically proven to diminish the visible appearance of puffiness, dark circles, fine lines, wrinkles and droopiness. A tiny amount goes a long way.',
    tags: ['#EyeSerum', '#DarkCircles', '#Epionce'],
    scene: 'the slim tube from the reference image lying on a marble vanity tray beside a small mirror and a cup of coffee, a woman in a cream robe softly out of focus behind, soft early morning light',
    motion: 'steam rises slowly from the coffee, morning light grows',
    beats: ['Tired eyes?', 'Puffiness, dark circles', 'Luminous Eye Serum'],
    words: ['AWAKE', 'BRIGHT', 'RESTED'],
    story: {
      hook: { shot: 'woman turning off an alarm in a soft beige bedroom at dawn', text: 'Slept fine?' },
      problem: { shot: 'woman at a vanity mirror looking at puffy tired eyes, soft morning light', text: 'Eyes say otherwise' },
      solution: { shot: 'the slim tube from the reference image on a marble tray, a ring finger gently patting a tiny amount under the eye', text: 'Luminous Eye Serum', product: true },
      result: { shot: 'woman with bright rested eyes smiling over a cup of coffee by a window', text: 'Wake up your eyes' },
    },
  },
  {
    id: 'dry-skin-night',
    service: 'Epionce skincare',
    pillar: 'seasonal',
    product: 'intensive-nourishing-cream',
    want: 'Skin that does not feel tight and flaky all winter',
    hook: 'Your skin is not "just dry." It needs a real night cream.',
    headline: 'Winter skin, rescued',
    sub: 'Intensive Nourishing Cream',
    slides: [
      { title: 'Why it happens', body: 'Cold air outside, dry heat inside. Skin loses water faster than it can hold it.' },
      { title: 'What helps', body: 'Ceramides and botanicals like acacia seed, maca root and green algae.' },
      { title: 'Where', body: 'Face, neck and décolletage. Ideal as a night cream.' },
    ],
    caption:
      "Intensive Nourishing Cream is made for dry, photoaged skin, with ceramides to support your barrier. It was named Best Rich Moisturizer for Dry Skin by Women's Health.",
    tags: ['#WinterSkincare', '#DrySkin', '#Epionce'],
    scene: 'the jar from the reference image on a nightstand beside a softly glowing lamp, a knit throw and an open book, a cozy beige bedroom at night',
    motion: 'lamp light flickers gently, a curtain sways slightly',
    beats: ['Tight, flaky, dull?', 'Your skin needs ceramides', 'Intensive Nourishing Cream'],
    words: ['DEWY', 'THAW', 'NOURISH'],
    story: {
      hook: { shot: 'rain-streaked window at night with a warm lamp glowing inside', text: 'Tight, flaky, dull?' },
      problem: { shot: 'woman in a knit sweater touching a dry patch on her cheek by a radiator', text: 'Winter air dries you out' },
      solution: { shot: 'the jar from the reference image open on a nightstand, a clean hand taking a small neat swirl of cream', text: 'Intensive Nourishing Cream', product: true },
      result: { shot: 'woman with soft dewy skin reading in bed under warm lamp light', text: 'Wake up comfortable' },
    },
  },
  {
    id: 'firming-mask',
    service: 'Epionce skincare',
    pillar: 'routine',
    product: 'enriched-firming-mask',
    want: 'A once-a-week treat that makes skin look firmer',
    hook: 'One mask, once a week. That is the whole ritual.',
    headline: 'Your weekly reset',
    sub: 'Enriched Firming Mask',
    slides: [
      { title: 'What it does', body: 'Extra hydration for firmer looking skin, and helps reduce visible redness.' },
      { title: 'How', body: 'Leave on 5 to 10 minutes, or skip the rinse for extra hydration.' },
      { title: 'When', body: 'Once a week. Sunday night works.' },
    ],
    caption:
      'Enriched Firming Mask hydrates, calms visible redness and leaves skin looking firmer. Five to ten minutes, once a week.',
    tags: ['#SundayReset', '#FaceMask', '#Epionce'],
    scene: 'the tube from the reference image on a bathtub tray beside a lit candle and a folded towel, warm calm bathroom, soft evening light',
    motion: 'candle flame flickers, steam drifts slowly',
    beats: ['Once a week', '5 to 10 minutes', 'Enriched Firming Mask'],
    words: ['FIRM', 'RITUAL', 'SUNDAY'],
    story: {
      hook: { shot: 'warm bathroom at dusk with a candle being lit beside the tub', text: 'Sunday night?' },
      problem: { shot: 'woman in a robe looking at slightly red tired skin in a steamy mirror', text: 'Skin looking tired' },
      solution: { shot: 'the tube from the reference image on a bath tray, a hand smoothing a neat even layer of mask on her cheek', text: 'Enriched Firming Mask', product: true },
      result: { shot: 'woman relaxing in a robe with calm, firm-looking skin, candle light', text: 'Your weekly reset' },
    },
  },
  {
    id: 'which-cleanser',
    service: 'Epionce skincare',
    pillar: 'educate',
    product: 'gentle-foaming-cleanser',
    want: 'To stop guessing which cleanser suits her skin',
    hook: 'If your skin squeaks after washing, your cleanser is wrong.',
    headline: 'Pick your cleanser',
    sub: 'Three skin types, three answers',
    slides: [
      { title: 'Normal to combination', body: 'Gentle Foaming Cleanser. Set at an optimal pH, leaves skin feeling hydrated.' },
      { title: 'Oily or irritated', body: 'Lytic Gel Cleanser. Cleans without over-drying and calms the look of irritation.' },
      { title: 'Breakout prone', body: 'Purifying Wash, with salicylic acid to help clear blemishes.' },
    ],
    caption:
      'The right cleanser leaves skin clean and comfortable, not tight. Here is how we match the three Epionce cleansers we carry to your skin.',
    tags: ['#Cleanser', '#SkinType', '#Epionce'],
    scene: 'the pump bottle from the reference image on a pale stone bathroom counter beside a neat stack of white face cloths, soft morning window light, minimal and calm',
    motion: 'light shifts across the counter, a face cloth is lifted gently',
    beats: ['Skin squeaks?', 'Wrong cleanser', 'Match it to your skin'],
    words: ['CLEAN', 'BALANCE', 'MATCH'],
    story: {
      hook: { shot: 'woman rinsing her face at a white sink in morning light', text: 'Does your skin squeak?' },
      problem: { shot: 'woman touching tight dry cheeks after washing, towel in hand', text: 'Too harsh' },
      solution: { shot: 'the pump bottle from the reference image on a stone counter, a hand pressing out a small neat amount', text: 'The right cleanser', product: true },
      result: { shot: 'woman patting her face dry with a soft towel, comfortable calm skin, smiling', text: 'Clean, not tight' },
    },
  },

  // ---------- Botox & Jeuveau ----------
  {
    id: 'botox-timeline',
    service: 'Botox & Jeuveau',
    pillar: 'educate',
    want: 'To know when results show and how long they last',
    hook: 'Booked Botox? Here is the timeline.',
    headline: 'The Botox timeline',
    sub: 'From appointment to full results',
    slides: [
      { title: 'Day 0', body: 'A quick appointment with no downtime. Skip workouts for 12 to 24 hours.' },
      { title: 'Day 2 to 7', body: 'Results start to show.' },
      { title: 'Week 2', body: 'Full results.' },
      { title: 'Month 3 to 4', body: 'Results usually last this long. Time to rebook.' },
    ],
    caption:
      'Botox and Jeuveau are FDA-approved and can soften lines on the forehead and around the eyes. Results show in 2 to 7 days, are full at 2 weeks, and usually last 3 to 4 months.',
    tags: ['#Botox', '#Jeuveau', '#BotoxKirkland'],
    scene: 'medium shot of a woman in her forties with a smooth relaxed forehead, soft smile, sitting in a bright calm clinic room, real skin texture, natural light',
    motion: 'she turns slightly toward the window light and smiles',
    beats: ['Booked Botox?', 'Results in 2 to 7 days', 'Full at 2 weeks'],
    words: ['SMOOTH', 'EASE', 'REST'],
    story: {
      hook: { shot: 'calendar on a kitchen counter with a circled date, morning light, coffee cup', text: 'Booked Botox?' },
      problem: { shot: 'woman frowning slightly at forehead lines in a bathroom mirror', text: 'Wondering when it works?' },
      solution: { shot: "provider in a clean clinic gently marking a relaxed client's forehead with a white pencil, neat tray beside", text: 'Results in 2 to 7 days' },
      result: { shot: 'woman with a smooth relaxed forehead laughing with friends at an outdoor cafe', text: 'Full results at 2 weeks' },
    },
  },
  {
    id: 'botox-needles',
    service: 'Botox & Jeuveau',
    pillar: 'feel',
    want: 'To know if it hurts before she books',
    hook: '"Does Botox hurt?" Here is the honest answer.',
    headline: 'Does it hurt?',
    sub: 'Small needles, quick visit',
    slides: [
      { title: 'The needles', body: 'Dr. Bhogal uses small insulin needles for a virtually painless treatment.' },
      { title: 'No numbing', body: 'No need for local anesthetic or numbing cream.' },
      { title: 'Right after', body: 'No downtime. Just skip the gym for 12 to 24 hours.' },
    ],
    caption:
      'Our master injector Dr. Bhogal uses small insulin needles for a virtually painless treatment, with no need for numbing cream.',
    tags: ['#BotoxFirstTime', '#Injectables', '#Botox'],
    scene: 'medium shot of a relaxed woman sitting on a clinic chair, eyes closed, a provider in a white coat standing beside her, bright clean room, soft natural light',
    motion: 'she opens her eyes and smiles, the provider steps back',
    beats: ['Does it hurt?', 'Small insulin needles', 'No numbing needed'],
    words: ['EASE', 'QUICK', 'CALM'],
    story: {
      hook: { shot: 'woman sitting in a clinic waiting area holding her phone, a little nervous', text: 'Does it hurt?' },
      problem: { shot: 'woman on a clinic chair taking a slow breath, hands clasped', text: 'Nervous first time?' },
      solution: { shot: "provider in a white coat holding a tiny insulin syringe near a calm client's brow, clean bright room", text: 'Small insulin needles' },
      result: { shot: 'woman smiling as she leaves the clinic into daylight', text: 'In and out, no downtime' },
    },
  },
  {
    id: 'jawline-clenching',
    service: 'Botox & Jeuveau',
    pillar: 'educate',
    want: 'Relief from jaw clenching and a slimmer jawline',
    hook: 'Clench your jaw at night? Botox can help with that too.',
    headline: 'Relax your jaw',
    sub: 'Jawline slimming and clenching',
    slides: [
      { title: 'The clue', body: 'A sore jaw in the morning and a square-looking jawline.' },
      { title: 'What we do', body: 'Neurotoxin in the jaw muscle can help it relax.' },
      { title: 'The bonus', body: 'A relaxed muscle can also make the jawline look slimmer.' },
    ],
    caption:
      'Botox and Jeuveau are not only for lines. In the jaw muscle they can help ease symptoms of bruxism (clenching and grinding) and can slim the look of the jawline.',
    tags: ['#Bruxism', '#JawlineSlimming', '#MasseterBotox'],
    scene: 'medium shot of a woman in profile with a defined relaxed jawline, hair tucked behind her ear, soft side window light, neutral background',
    motion: 'she slowly turns her head toward the camera, light moves along her jaw',
    beats: ['Clench at night?', 'Botox can help', 'Relax your jaw'],
    words: ['RELAX', 'RELEASE', 'JAW'],
    story: {
      hook: { shot: 'woman waking in bed, rubbing her jaw, soft dawn light', text: 'Sore jaw every morning?' },
      problem: { shot: 'woman at a desk with a tense jaw, hand on cheek, late afternoon light', text: 'You might be clenching' },
      solution: { shot: "provider gently pressing along a client's jaw muscle with gloved fingertips before treatment, clean bright room", text: 'Botox in the jaw muscle' },
      result: { shot: 'woman in profile with a relaxed, slimmer-looking jawline, smiling', text: 'Relaxed and refined' },
    },
  },
  {
    id: 'sweat-treatment',
    service: 'Botox & Jeuveau',
    pillar: 'educate',
    want: 'To stop sweating through her shirts',
    hook: 'Sweat through your shirts? That is treatable.',
    headline: 'Stop the sweat',
    sub: 'Botox for hyperhidrosis',
    slides: [
      { title: 'What it is', body: 'Hyperhidrosis: sweating far more than your body needs to.' },
      { title: 'Where we treat', body: 'Underarms, hands and feet.' },
      { title: 'How', body: 'Botox can calm the sweat glands in the treated area.' },
    ],
    caption:
      'Excessive sweating is a medical condition, and Botox is one of the treatments for it. We treat underarms, hands and feet.',
    tags: ['#Hyperhidrosis', '#Botox', '#SweatTreatment'],
    scene: 'medium shot of a confident woman in a light silk blouse raising her arm to fix her hair, bright airy apartment, natural light',
    motion: 'she lifts her arm and fixes her hair, fabric moves softly',
    beats: ['Sweat through shirts?', 'That is treatable', 'Ask about hyperhidrosis'],
    words: ['DRY', 'FRESH', 'FREE'],
    story: {
      hook: { shot: 'woman holding up a silk blouse in front of a closet, hesitating', text: 'Avoid light colors?' },
      problem: { shot: 'woman in a meeting room keeping her arms close to her sides, a little tense', text: 'Sweating through your shirt?' },
      solution: { shot: 'provider in a clean clinic talking with a relaxed client lying back on a treatment bed, arm raised comfortably', text: 'Botox for sweating' },
      result: { shot: 'woman in the silk blouse laughing with her arms up at a summer gathering', text: 'Wear what you want' },
    },
  },

  // ---------- Juvederm fillers ----------
  {
    id: 'filler-areas',
    service: 'Juvederm fillers',
    pillar: 'educate',
    want: 'To understand what filler can do besides lips',
    hook: 'Filler is not just for lips.',
    headline: 'More than lips',
    sub: 'Where Juvéderm can help',
    slides: [
      { title: 'Cheeks', body: 'Restores volume to the midface.' },
      { title: 'Smile lines', body: 'Softens nasolabial folds and marionette lines.' },
      { title: 'Chin and jaw', body: 'Adds shape and balance to the profile.' },
      { title: 'Under the eyes', body: 'Fills hollows that make you look tired.' },
    ],
    caption:
      'Juvéderm can restore volume and soften lines in the cheeks, smile lines, marionette lines, chin, jaw and under the eyes. Sessions take 30 to 45 minutes and results last 8 months to 2 years on average.',
    tags: ['#Juvederm', '#DermalFiller', '#CheekFiller'],
    scene: 'medium shot of a woman in her late forties with soft natural cheek volume, gentle smile, in a soft beige sweater, natural window light, real skin texture',
    motion: 'she turns from three quarter to face the camera with a soft smile',
    beats: ['Not just for lips', 'Cheeks, smile lines, jaw', 'Natural, never overdone'],
    words: ['SUBTLE', 'BALANCE', 'VOLUME'],
    story: {
      hook: { shot: 'woman in soft light looking at her face in a hand mirror, three quarter view', text: 'Filler, only for lips?' },
      problem: { shot: 'woman lightly touching hollow cheeks and smile lines in a mirror', text: 'Volume fades with age' },
      solution: { shot: "provider with gloved hands gently treating a calm client's cheek in a bright clinic", text: 'Cheeks, smile lines, jaw' },
      result: { shot: 'woman with natural balanced features laughing outdoors in golden light', text: 'Still you, just rested' },
    },
  },
  {
    id: 'lip-filler-first',
    service: 'Juvederm fillers',
    pillar: 'feel',
    want: 'Natural lips without looking overdone',
    hook: 'Nervous about lip filler? Most first-timers are.',
    headline: 'Your first lip filler',
    sub: 'Natural, never overdone',
    slides: [
      { title: 'We talk first', body: 'What you want, what you do not, and a plan for your face.' },
      { title: 'Comfort', body: 'Numbing cream goes on first.' },
      { title: 'The visit', body: 'About 30 to 45 minutes.' },
      { title: 'Two weeks later', body: 'A follow-up to check how it has settled.' },
    ],
    caption:
      'Clients tell us they came in nervous and left glad they did. We explain every step, start with numbing cream, and see you again 2 weeks later.',
    tags: ['#LipFiller', '#NaturalLips', '#Juvederm'],
    scene: 'medium shot of a woman with naturally full soft lips and a gentle smile, in a cream knit top, soft window light, calm clinic background',
    motion: 'she smiles slowly and looks to the window',
    beats: ['Nervous about lip filler?', 'We go step by step', 'Natural, never overdone'],
    words: ['SOFT', 'NATURAL', 'POUT'],
    story: {
      hook: { shot: 'woman in a car outside a clinic taking a deep breath, phone in hand', text: 'Nervous?' },
      problem: { shot: 'woman scrolling photos on her phone, frowning', text: 'Worried it looks fake?' },
      solution: { shot: 'provider talking with a client and showing her a hand mirror in a bright clinic', text: 'Step by step' },
      result: { shot: 'woman with soft natural lips laughing at a cafe with a friend', text: 'Natural, never overdone' },
    },
  },
  {
    id: 'tired-eyes-filler',
    service: 'Juvederm fillers',
    pillar: 'educate',
    want: 'To stop being told she looks tired',
    hook: '"You look tired." Even after a full night of sleep?',
    headline: 'Not tired, just hollow',
    sub: 'Under-eye filler',
    slides: [
      { title: 'The real cause', body: 'Hollows under the eyes cast a shadow that reads as tired.' },
      { title: 'The fix', body: 'A small amount of filler in the tear trough can soften that shadow.' },
      { title: 'Results', body: 'On average, filler lasts 8 months to 2 years.' },
    ],
    caption:
      'Sometimes it is not sleep, it is shadow. Filler in the under-eye hollows (tear troughs) can soften the look of tiredness that rest does not fix.',
    tags: ['#TearTrough', '#UnderEyeFiller', '#Juvederm'],
    scene: 'medium shot of a rested woman in her thirties, bright eyes, hair in a low bun, holding a mug by a window, soft morning light',
    motion: 'she lifts the mug and smiles toward the window',
    beats: ['"You look tired"', 'It might be hollows', 'Ask about under-eye filler'],
    words: ['RESTED', 'BRIGHT', 'AWAKE'],
    story: {
      hook: { shot: 'woman stretching in bed with sunlight, clearly well rested', text: 'Slept well?' },
      problem: { shot: 'woman looking at shadows under her eyes in a mirror, frowning', text: 'Still look tired?' },
      solution: { shot: 'provider talking a calm client through a plan with a hand mirror, bright clean clinic', text: 'Under-eye filler' },
      result: { shot: 'woman with bright rested eyes smiling with a mug by a window', text: 'Look how you feel' },
    },
  },

  // ---------- Microneedling & lasers ----------
  {
    id: 'acne-scars-icon',
    service: 'Microneedling & lasers',
    pillar: 'educate',
    want: 'Smoother skin after years of acne scars',
    hook: 'Acne cleared up. The scars did not.',
    headline: 'Acne scars can fade',
    sub: 'The ICON fractional laser',
    slides: [
      { title: 'How it works', body: 'The ICON fractional laser treats acne and surgical scars anywhere on the body.' },
      { title: 'The visit', body: 'As little as 30 minutes. Most people get back to their day right away.' },
      { title: 'The plan', body: 'Most people need 4 to 8 sessions. Expect some redness and swelling at first.' },
    ],
    caption:
      'Our ICON fractional laser can reduce the look of acne scars and surgical scars. Treatments take as little as 30 minutes, and most people return to their day right after.',
    tags: ['#AcneScars', '#FractionalLaser', '#ScarTreatment'],
    scene: 'medium shot of a young woman with smooth even skin and visible natural texture, hair pulled back, soft clinic light, calm expression',
    motion: 'she turns her cheek to the light, slow and steady',
    beats: ['Acne gone, scars stayed?', 'ICON fractional laser', 'Scars can fade'],
    words: ['SMOOTH', 'FADE', 'RENEW'],
    story: {
      hook: { shot: 'young woman turning her face away from a friend taking a photo', text: 'Hiding your cheeks?' },
      problem: { shot: 'woman examining her cheek in a mirror, soft light', text: 'Acne gone, scars stayed' },
      solution: { shot: "provider in protective glasses guiding a laser handpiece over a client's cheek, client wearing eye shields", text: 'ICON fractional laser' },
      result: { shot: 'young woman with smoother skin smiling openly in a sunny group photo', text: 'No more hiding' },
    },
  },
  {
    id: 'microneedling-prp',
    service: 'Microneedling & lasers',
    pillar: 'educate',
    want: 'Firmer, smoother skin and smaller-looking pores',
    hook: 'Tiny pricks, big reason: collagen.',
    headline: 'Microneedling, explained',
    sub: 'With HA serum or PRP',
    slides: [
      { title: 'What it does', body: 'Tiny needles create micro-injuries that prompt collagen and elastin.' },
      { title: 'What it helps', body: 'Fine lines, wrinkles, acne scars, large pores and stretch marks.' },
      { title: 'The boost', body: 'Skin absorbs products better afterwards, so we add HA serum or PRP.' },
    ],
    caption:
      'Microneedling stimulates your own collagen and elastin. It can help with fine lines, acne scars, large pores and stretch marks. Choose hyaluronic serum or PRP to boost it.',
    tags: ['#Microneedling', '#PRPMicroneedling', '#CollagenBoost'],
    scene: 'medium shot of a provider in a white coat holding a microneedling pen beside a relaxed client lying on a treatment bed, bright tidy clinic room, soft daylight',
    motion: "the provider slowly lowers the pen toward the client's cheek, light steady",
    beats: ['Tiny needles', 'Big collagen', 'Microneedling with PRP'],
    words: ['COLLAGEN', 'RENEW', 'REBUILD'],
    story: {
      hook: { shot: 'microneedling pen resting on a clean tray beside a small vial of serum, bright clinic', text: 'Why tiny needles?' },
      problem: { shot: 'woman looking at large pores and fine lines in a mirror under soft light', text: 'Lines, scars, pores' },
      solution: { shot: "provider gliding a microneedling pen across a calm client's cheek with a light glossy serum layer", text: 'Your collagen, rebuilt' },
      result: { shot: 'woman with smooth fresh skin smiling in natural light', text: 'Microneedling with PRP' },
    },
  },
  {
    id: 'ipl-sun-spots',
    service: 'Microneedling & lasers',
    pillar: 'seasonal',
    want: 'To fade the sun spots that showed up after summer',
    hook: 'Summer left souvenirs on your skin?',
    headline: 'Sun spots, faded',
    sub: 'IPL photofacial',
    slides: [
      { title: 'Why now', body: 'Fall and winter, when you are out of the sun, are a good time to treat sun damage.' },
      { title: 'What it targets', body: 'Sun spots, uneven tone and redness.' },
      { title: 'After', body: 'Daily SPF helps keep new spots from forming.' },
    ],
    caption:
      'An IPL photofacial uses pulses of light to target sun spots, uneven tone and redness. The darker months, when you are out of the sun, are a good time to start.',
    tags: ['#IPL', '#SunSpots', '#Photofacial'],
    scene: 'medium shot of a woman in her fifties with even, healthy skin and natural texture, linen shirt, by a bright window with autumn leaves outside',
    motion: 'autumn leaves drift past the window, she turns toward the light',
    beats: ['Summer souvenirs?', 'IPL can fade them', 'Ask about IPL'],
    words: ['EVEN', 'CLEAR', 'TONE'],
    story: {
      hook: { shot: 'beach hat and sunglasses on a hook beside a window with autumn leaves outside', text: 'Summer left souvenirs?' },
      problem: { shot: 'woman examining brown spots on her cheek in a mirror, soft daylight', text: 'Sun spots, uneven tone' },
      solution: { shot: "provider in protective glasses holding an IPL handpiece to a client's cheek, client wearing eye shields, clean clinic", text: 'IPL photofacial' },
      result: { shot: 'woman with clear even skin walking under autumn trees, calm smile', text: 'Even tone again' },
    },
  },

  // ---------- SculpSure & TempSure ----------
  {
    id: 'sculpsure-areas',
    service: 'SculpSure & TempSure',
    pillar: 'educate',
    want: 'To lose the pocket of fat that will not shift with exercise',
    hook: 'Working out and that one spot still will not budge?',
    headline: 'For the stubborn spots',
    sub: 'SculpSure laser fat reduction',
    slides: [
      { title: 'How it works', body: 'Light-based technology targets and destroys treated fat cells. For good.' },
      { title: 'Where', body: 'Under the chin, belly, love handles, back and inner and outer thighs.' },
      { title: 'The visit', body: 'A 25 minute treatment. No surgery, no downtime.' },
    ],
    caption:
      'SculpSure is a non-invasive, light-based treatment that destroys treated fat cells for good. Each treatment takes 25 minutes, with no surgery and no downtime.',
    tags: ['#SculpSure', '#BodyContouring', '#NonSurgical'],
    scene: 'medium shot of a fit woman in a fitted neutral athletic set standing in a bright minimalist studio, hand on her waist, natural light',
    motion: 'she shifts her weight and turns slightly, soft light moves across the wall',
    beats: ['That one spot?', 'SculpSure, 25 minutes', 'No surgery, no downtime'],
    words: ['SCULPT', 'SHAPE', 'DEFINE'],
    story: {
      hook: { shot: 'woman finishing a workout in a bright studio, towel over her shoulder', text: 'Still working on it?' },
      problem: { shot: 'woman in athletic wear looking at her waist in a mirror', text: "That one spot won't budge" },
      solution: { shot: 'client lying comfortably on a treatment bed with SculpSure applicators on her abdomen, provider adjusting the frame', text: 'SculpSure, 25 minutes' },
      result: { shot: 'confident woman in a fitted dress walking through a bright room', text: 'No surgery, no downtime' },
    },
  },
  {
    id: 'double-chin',
    service: 'SculpSure & TempSure',
    pillar: 'educate',
    want: 'A sharper jaw and less fullness under the chin',
    hook: 'Avoiding side-profile photos?',
    headline: 'Under the chin',
    sub: 'Double chin reduction with SculpSure',
    slides: [
      { title: 'The cause', body: 'Fullness under the chin can stay put no matter how much you exercise.' },
      { title: 'The fix', body: 'SculpSure targets the fat cells under the chin. No surgery, no downtime.' },
      { title: 'See it', body: 'Ask to see our real before and after results at your consultation.' },
    ],
    caption:
      'SculpSure can treat the area under the chin to sharpen the jawline, with no surgery and no downtime. Ask to see our own before and after photos.',
    tags: ['#DoubleChin', '#JawlineContouring', '#SculpSure'],
    scene: 'medium shot of a woman in profile with a defined jawline and a simple gold necklace, hair pinned up, soft window light, warm neutral background',
    motion: 'she lifts her chin slightly and turns toward the light',
    beats: ['Avoiding side profiles?', 'SculpSure under the chin', 'No downtime'],
    words: ['DEFINE', 'PROFILE', 'LINE'],
    story: {
      hook: { shot: 'woman stepping out of a group photo, waving the camera away', text: 'Avoiding side profiles?' },
      problem: { shot: 'woman in profile frowning at a mirror, touching under her chin', text: 'Fullness under the chin' },
      solution: { shot: 'client relaxing on a treatment bed with a SculpSure applicator under the chin, provider beside her', text: 'SculpSure, no downtime' },
      result: { shot: 'woman in profile laughing in golden light, defined jawline', text: 'Your profile, back' },
    },
  },
  {
    id: 'tempsure-firm',
    service: 'SculpSure & TempSure',
    pillar: 'educate',
    want: 'Firmer skin and less cellulite without surgery',
    hook: 'Lost weight, but the skin did not tighten with it?',
    headline: 'Firm, no downtime',
    sub: 'TempSure Firm',
    slides: [
      { title: 'What it is', body: 'Radiofrequency energy that stimulates collagen.' },
      { title: 'What it helps', body: 'Sagging skin and the look of cellulite.' },
      { title: 'The visit', body: 'As short as 30 minutes, with zero downtime.' },
    ],
    caption:
      'TempSure Firm uses radiofrequency to stimulate collagen, firm sagging skin and reduce the look of cellulite. Treatments can be as short as 30 minutes, with zero downtime. It pairs well with SculpSure.',
    tags: ['#TempSure', '#SkinTightening', '#Cellulite'],
    scene: 'medium shot of a woman in a soft wrap dress sitting on a linen sofa, legs crossed, bright airy living room, natural light',
    motion: 'she uncrosses her legs and stands up gracefully',
    beats: ['Skin a little loose?', 'TempSure Firm', '30 minutes, zero downtime'],
    words: ['FIRM', 'TONE', 'TIGHTEN'],
    story: {
      hook: { shot: 'woman trying on a fitted dress in front of a bedroom mirror, morning light', text: 'Skin a little loose?' },
      problem: { shot: 'woman smoothing the fabric of her dress, frowning slightly', text: 'Sagging or cellulite?' },
      solution: { shot: "provider gliding a smooth radiofrequency handpiece over a client's thigh on a treatment bed, warm clinic light", text: 'TempSure Firm' },
      result: { shot: 'woman in the fitted dress walking confidently out into the sun', text: 'Zero downtime' },
    },
  },

  // ---------- Lashes & brows ----------
  {
    id: 'lash-lift',
    service: 'Lashes & brows',
    pillar: 'routine',
    want: 'Lashes that look done without mascara',
    hook: 'Skip the mascara.',
    headline: 'Lift, tint, done',
    sub: 'Lash lift and tint',
    slides: [
      { title: 'Lift', body: 'Your own lashes, curled up from the root.' },
      { title: 'Tint', body: 'Darkened so they show without mascara.' },
      { title: 'Low upkeep', body: 'No extensions to fill, no glue.' },
    ],
    caption:
      'A lash lift and tint makes your own lashes look curled and defined, no mascara and no extensions. Add a brow tint for a fully done look.',
    tags: ['#LashLift', '#LashTint', '#NoMakeupLook'],
    scene: 'medium shot of a woman with naturally lifted dark lashes and a fresh no-makeup look, soft cream top, bright natural light',
    motion: 'she blinks slowly and looks up, smiling',
    beats: ['Skip the mascara', 'Lift and tint', 'Your own lashes'],
    words: ['LIFT', 'LASH', 'BARE'],
    story: {
      hook: { shot: 'mascara wand set aside on a vanity, morning light', text: 'Tired of mascara?' },
      problem: { shot: 'woman wiping smudged mascara under her eye in a mirror', text: 'Smudges by noon?' },
      solution: { shot: "esthetician carefully working on a relaxed client's lashes with a fine tool, client lying back, bright room", text: 'Lash lift and tint' },
      result: { shot: 'woman with lifted lashes laughing at a brunch table, no makeup', text: 'Your own lashes, done' },
    },
  },

  // ---------- Clinic ----------
  {
    id: 'meet-dr-bhogal',
    service: 'Clinic',
    pillar: 'trust',
    want: 'To trust the person holding the needle',
    hook: 'Who is doing your injections matters.',
    headline: 'Meet our medical director',
    sub: 'Neeta Bhogal, MD, master injector',
    slides: [
      { title: 'Medical director', body: 'Dr. Neeta Bhogal leads our medical team.' },
      { title: 'Her approach', body: 'Small insulin needles, careful planning, natural results.' },
      { title: 'The team', body: 'A nurse injector, licensed master estheticians and a massage therapist.' },
    ],
    caption:
      'Every treatment plan at Ethereal is overseen by our medical director, Dr. Neeta Bhogal. She works with our nurse injector, master estheticians and massage therapist on a plan built around you.',
    tags: ['#MeetTheTeam', '#MasterInjector', '#MedicalDirector'],
    scene: "medium shot of a calm treatment room with a provider's white coat hanging by the door, a neat tray of supplies, plants and warm natural light",
    motion: 'slow push in through the doorway into the treatment room',
    beats: ['Who holds the needle?', 'Dr. Neeta Bhogal, MD', 'Medical director'],
    words: ['TRUST', 'CARE', 'EXPERT'],
    story: {
      hook: { shot: 'bright clinic hallway with a door opening onto a calm treatment room', text: 'Who holds the needle?' },
      problem: { shot: 'woman reading reviews on her phone in a cafe, uncertain', text: 'It matters' },
      solution: { shot: 'provider in a white coat reviewing a treatment plan with a client in a bright consultation room', text: 'A plan built around you' },
      result: { shot: 'client and provider smiling as they say goodbye at the front desk', text: 'Book a consultation' },
    },
  },
  {
    id: 'two-locations',
    service: 'Clinic',
    pillar: 'trust',
    want: 'A clinic close to home with hours that fit',
    hook: 'Kirkland or Mercer Island. Pick the one closer to you.',
    headline: 'Two clinics, one team',
    sub: 'Kirkland and Mercer Island',
    slides: [
      { title: 'Kirkland', body: '6501a 132nd Ave NE. Call 425 223 9641.' },
      { title: 'Mercer Island', body: '2558 76th Ave SE, Suite 140. Call 206 375 9553.' },
      { title: 'Hours', body: 'Tuesday to Saturday, 10 am to 6 pm.' },
    ],
    caption:
      'Same team, same care, two places. Visit us in Kirkland or on Mercer Island, Tuesday to Saturday, 10 am to 6 pm.',
    tags: ['#MercerIsland', '#KirklandWA', '#EastsideMedSpa'],
    scene: 'wide shot of a calm, light-filled clinic reception with a linen sofa, plants and soft natural wood, nobody at the desk, warm afternoon light',
    motion: 'slow glide across the reception toward the window',
    beats: ['Kirkland or Mercer Island', 'Same team, both places', 'Tue to Sat, 10 to 6'],
    words: ['NEAR', 'HOME', 'CALM'],
    story: {
      hook: { shot: 'Lake Washington shoreline on a calm morning, soft mist', text: 'On the Eastside?' },
      problem: { shot: 'woman in her car checking the time on a busy afternoon', text: 'Need a clinic that fits your day?' },
      solution: { shot: 'calm light-filled clinic reception with a linen sofa and plants, warm light', text: 'Kirkland or Mercer Island' },
      result: { shot: 'woman relaxing on the reception sofa with a cup of tea, smiling', text: 'Tue to Sat, 10 to 6' },
    },
  },
]

export const CTA_LINE = CTA
export const BASE_TAGS = [BROAD_TAG, LOCAL_TAG, BRAND_TAG]

// Full caption text ready to paste into Instagram.
export function buildCaption(idea) {
  const isTreatment = idea.service !== 'Clinic'
  const parts = [idea.hook, '', idea.caption]
  if (isTreatment) parts.push('', DISCLAIMER)
  parts.push('', CTA, '', captionTags(idea).join(' '))
  return parts.join('\n')
}

export const SERVICES = [...new Set(IDEAS.map((i) => i.service))]
