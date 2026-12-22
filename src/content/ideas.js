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
//    Each must make sense next to the headline on its own.
//  - Ideas about a problem are written as a funnel: the cover names the
//    problem, the middle slides build on it without naming the cause or the
//    fix, and the last content slide reveals both. Then the booking slide.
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
    words: ["GLOW", "FRESH"],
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
    words: ["CHOOSE", "FRESH"],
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
    hook: "Every facial leaves your skin red? It might not be your skin.",
    headline: "Red after every facial?",
    sub: "It might not be your skin",
    slides: [
      { title: "Sound familiar?", body: "Blotchy for days. Stinging when anything touches it. So you stopped booking." },
      { title: "So you blamed your skin", body: "\"Too sensitive for facials.\" Most people with reactive skin decide that at some point." },
      { title: "Here is the thing", body: "Plenty of sensitive skin does well with a facial. What went wrong was something else." },
      { title: "It was the treatment", body: "HydraFacial is gentle and non-irritating, and every step is adjusted to your skin. You can wear makeup right after." },
    ],
    caption:
      'If past facials left you red and blotchy, it was the treatment, not your skin. HydraFacial is gentle and customizable, so even sensitive and dry skin can get a proper deep clean and hydration.',
    tags: ['#SensitiveSkin', '#HydraFacial', '#GentleSkincare'],
    scene: 'medium shot of a woman with fair sensitive skin and light freckles, calm expression, wrapped in a white towel on a treatment bed, soft diffused light',
    motion: 'she slowly opens her eyes and smiles, soft light drifts across the room',
    beats: ['Too sensitive for facials?', 'Not this one', 'Gentle. Customized.'],
    words: ["CALM", "GENTLE"],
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
    hook: "Peeling, red, flaky. And you were told that means it is working.",
    headline: "Retinol made you peel?",
    sub: "You were told that means it works",
    slides: [
      { title: "The peeling", body: "Flakes by day three. Red patches you cover with makeup." },
      { title: "\"It means it is working\"", body: "So you push through. Or you quit, and give up the results you wanted." },
      { title: "You do not have to choose", body: "Results or calm skin. There is a way to get both, and it takes two steps, not one." },
      { title: "Lytic Tx + Renewal", body: "Used together, this Epionce duo is clinically shown to give better visible anti-aging results than leading retinoids, without the irritation." },
    ],
    caption:
      'Used together, Epionce Lytic Tx and Renewal Facial Cream are clinically shown to give better visible anti-aging results than leading retinoids, without the irritation. Both are in stock at the clinic and in our online shop.',
    tags: ['#Epionce', '#RetinolAlternative', '#MedicalGradeSkincare'],
    scene: 'the jar of cream from the reference image sitting on a travertine bathroom ledge with a folded linen towel and a sprig of eucalyptus, soft morning window light, a woman in a cream robe softly out of focus in the background',
    motion: 'soft morning light slowly moves across the jar and the stone',
    beats: ['Retinol made you peel?', 'Lytic Tx + Renewal', 'Results without the irritation'],
    words: ["RENEW", "CALM"],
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
    hook: "No sun all day, and your skin still paid for it.",
    headline: "Pink cheeks on a gray day?",
    sub: "No sun in sight, and still",
    slides: [
      { title: "Gray all day", body: "No sun in sight, so the sunscreen stayed in the drawer." },
      { title: "Then the pink cheeks", body: "Or new spots by fall. The same story every Seattle summer." },
      { title: "The sky fooled you", body: "Clouds hide the sun. They do not hide what it does to your skin." },
      { title: "UV gets through clouds", body: "Daily Shield Tinted SPF 50: mineral zinc and titanium, water resistant for 80 minutes, with a tint that evens skin tone." },
    ],
    caption:
      'Gray skies do not block UV. Epionce Daily Shield Tinted SPF 50 is a mineral sunscreen with a sheer tint that evens skin tone and sits well under makeup. It carries The Skin Cancer Foundation Seal of Recommendation.',
    tags: ['#SPFEveryDay', '#MineralSunscreen', '#Epionce'],
    scene: 'the sunscreen bottle from the reference image standing on a white window sill beside a rain-streaked window with misty evergreens outside, a cozy knit sleeve and hand resting next to it, soft gray daylight',
    motion: 'raindrops slide down the window behind the bottle, light shifts softly',
    beats: ['"It\'s cloudy"', 'UV still gets through', 'SPF 50. Every day.'],
    words: ["SHIELD", "DAILY"],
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
    hook: "You have tried everything. They still come back.",
    headline: "Breakouts keep coming back?",
    sub: "Even after you tried everything",
    slides: [
      { title: "Clear for a week", body: "Then the same spots, in the same places." },
      { title: "So you scrub harder", body: "Stronger products, more often. Your skin only gets angrier." },
      { title: "More is not the answer", body: "The fix is not stronger. It is simpler." },
      { title: "Two steps, morning and night", body: "Purifying Wash with salicylic acid, then Lytic Plus Tx to help cleanse pores. Ask us which strength fits you." },
    ],
    caption:
      'Purifying Wash was named Best Cleanser in the 2024 Shape Beauty Awards. Pair it with Lytic Plus Tx for oily and problem-prone skin. Ask us which strength fits you.',
    tags: ['#AcneSkincare', '#OilySkin', '#Epionce'],
    scene: 'the tube from the reference image resting on the edge of a clean white sink with a neat folded towel and a small ceramic dish, bright morning bathroom light, a woman with a headband softly out of focus behind',
    motion: 'water drips slowly from the faucet, light shifts on the sink',
    beats: ['Breakouts?', 'Start with the wash', 'Clear, not stripped'],
    words: ["CLEAR", "RESET"],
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
    hook: "You work out for your health. Your skin keeps paying for it.",
    headline: "Breakouts after the gym?",
    sub: "Your skin keeps paying for it",
    slides: [
      { title: "After every class", body: "New bumps along the jaw and forehead." },
      { title: "You wash right away", body: "Then your usual cream goes back on. And it happens again." },
      { title: "It is not the sweat alone", body: "It is what the sweat is sitting under." },
      { title: "Heavy cream + sweat", body: "Can mean clogged pores. Lytic Sport Tx is a low-lipid, maximum-strength lotion made for active lifestyles." },
    ],
    caption:
      'Lytic Sport Tx is a low-lipid formulation, which makes it ideal for active lifestyles and humid climates. It is a maximum-strength treatment lotion for combination to oily skin.',
    tags: ['#ActiveSkin', '#WorkoutSkincare', '#Epionce'],
    scene: 'the tube from the reference image on a light wooden bench in a bright minimalist gym locker room, a rolled white towel and a water bottle beside it, a woman in athletic wear softly out of focus',
    motion: 'she slowly ties her hair back in the background, light glints on the tube',
    beats: ['You sweat', 'Skincare that keeps up', 'Lytic Sport Tx'],
    words: ["SWEAT", "ACTIVE"],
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
    hook: "Eight hours of sleep, and you still look tired.",
    headline: "Slept fine. Eyes say otherwise?",
    sub: "Eight hours, still tired eyes",
    slides: [
      { title: "The mirror says tired", body: "Puffy in the morning, shadows by noon." },
      { title: "More sleep did not fix it", body: "Neither did more concealer." },
      { title: "It is not only about rest", body: "The skin around your eyes needs its own care." },
      { title: "Luminous Eye Serum", body: "Clinically proven to diminish the look of puffiness, dark circles, fine lines and droopiness. A tiny amount, patted on with your ring finger." },
    ],
    caption:
      'Luminous Eye Serum is clinically proven to diminish the visible appearance of puffiness, dark circles, fine lines, wrinkles and droopiness. A tiny amount goes a long way.',
    tags: ['#EyeSerum', '#DarkCircles', '#Epionce'],
    scene: 'the slim tube from the reference image lying on a marble vanity tray beside a small mirror and a cup of coffee, a woman in a cream robe softly out of focus behind, soft early morning light',
    motion: 'steam rises slowly from the coffee, morning light grows',
    beats: ['Tired eyes?', 'Puffiness, dark circles', 'Luminous Eye Serum'],
    words: ["AWAKE", "RESTED"],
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
    hook: "More moisturizer, and it is still tight by noon.",
    headline: "Tight, flaky, dull?",
    sub: "More moisturizer is not working",
    slides: [
      { title: "Every winter", body: "Tight after washing. Flakes under makeup." },
      { title: "So you add more cream", body: "It feels better for an hour, then it is back." },
      { title: "It is not just dryness", body: "Your skin is losing water faster than it can hold on to it." },
      { title: "Support the barrier", body: "Cold air outside, dry heat inside. Intensive Nourishing Cream has ceramides to support your barrier. Use it at night on face, neck and décolletage." },
    ],
    caption:
      "Intensive Nourishing Cream is made for dry, photoaged skin, with ceramides to support your barrier. It was named Best Rich Moisturizer for Dry Skin by Women's Health.",
    tags: ['#WinterSkincare', '#DrySkin', '#Epionce'],
    scene: 'the jar from the reference image on a nightstand beside a softly glowing lamp, a knit throw and an open book, a cozy beige bedroom at night',
    motion: 'lamp light flickers gently, a curtain sways slightly',
    beats: ['Tight, flaky, dull?', 'Your skin needs ceramides', 'Intensive Nourishing Cream'],
    words: ["NOURISH", "DEWY"],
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
    hook: "That squeaky clean feeling is a warning, not a win.",
    headline: "Does your skin squeak?",
    sub: "That feeling is a warning",
    slides: [
      { title: "Squeaky clean", body: "Then tight. Then shiny by lunch, or flaky by dinner." },
      { title: "You blamed your moisturizer", body: "Swapped it twice. Nothing changed." },
      { title: "Look one step earlier", body: "The problem starts before your moisturizer goes on." },
      { title: "The wrong cleanser", body: "Normal to combination: Gentle Foaming Cleanser. Oily or irritated: Lytic Gel Cleanser. Breakout prone: Purifying Wash." },
    ],
    caption:
      'The right cleanser leaves skin clean and comfortable, not tight. Here is how we match the three Epionce cleansers we carry to your skin.',
    tags: ['#Cleanser', '#SkinType', '#Epionce'],
    scene: 'the pump bottle from the reference image on a pale stone bathroom counter beside a neat stack of white face cloths, soft morning window light, minimal and calm',
    motion: 'light shifts across the counter, a face cloth is lifted gently',
    beats: ['Skin squeaks?', 'Wrong cleanser', 'Match it to your skin'],
    words: ["CLEAN", "BALANCE"],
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
    words: ["SMOOTH", "TIMING"],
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
    words: ["EASE", "CALM"],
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
    hook: "Your jaw aches when you wake up, and you do not know why.",
    headline: "Sore jaw every morning?",
    sub: "And you do not know why",
    slides: [
      { title: "Every morning", body: "A tight, aching jaw before you have said a word." },
      { title: "And in the mirror", body: "Your jawline looks squarer than it used to." },
      { title: "The two are connected", body: "Something is happening while you sleep." },
      { title: "You might be clenching", body: "Botox or Jeuveau in the jaw muscle can help it relax, easing clenching and grinding and slimming the look of the jawline." },
    ],
    caption:
      'Botox and Jeuveau are not only for lines. In the jaw muscle they can help ease symptoms of bruxism (clenching and grinding) and can slim the look of the jawline.',
    tags: ['#Bruxism', '#JawlineSlimming', '#MasseterBotox'],
    scene: 'medium shot of a woman in profile with a defined relaxed jawline, hair tucked behind her ear, soft side window light, neutral background',
    motion: 'she slowly turns her head toward the camera, light moves along her jaw',
    beats: ['Clench at night?', 'Botox can help', 'Relax your jaw'],
    words: ["RELAX", "JAW"],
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
    hook: "You plan your outfits around it.",
    headline: "Sweat through your shirts?",
    sub: "You plan your outfits around it",
    slides: [
      { title: "Dark colors only", body: "Arms close to your sides in meetings. A spare shirt in the car." },
      { title: "Stronger deodorant", body: "Then the clinical one. Still there by noon." },
      { title: "It is not a hygiene thing", body: "And it is not something you just have to live with." },
      { title: "It is treatable", body: "Sweating far more than your body needs is called hyperhidrosis. Botox can calm the sweat glands in the underarms, hands and feet." },
    ],
    caption:
      'Excessive sweating is a medical condition, and Botox is one of the treatments for it. We treat underarms, hands and feet.',
    tags: ['#Hyperhidrosis', '#Botox', '#SweatTreatment'],
    scene: 'medium shot of a confident woman in a light silk blouse raising her arm to fix her hair, bright airy apartment, natural light',
    motion: 'she lifts her arm and fixes her hair, fabric moves softly',
    beats: ['Sweat through shirts?', 'That is treatable', 'Ask about hyperhidrosis'],
    words: ["DRY", "FREE"],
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
    hook: "Same skincare, same sleep, but something looks different.",
    headline: "Face looking flatter?",
    sub: "Something looks different",
    slides: [
      { title: "Something changed", body: "Cheeks a bit flatter. Lines by your mouth a bit deeper." },
      { title: "Skincare did not fix it", body: "Because it is not on the surface." },
      { title: "It is not your skin", body: "It is what sits underneath it." },
      { title: "Volume fades with age", body: "Juvéderm can restore it in the cheeks, smile lines, marionette lines, chin, jaw and under the eyes. Sessions take 30 to 45 minutes." },
    ],
    caption:
      'Juvéderm can restore volume and soften lines in the cheeks, smile lines, marionette lines, chin, jaw and under the eyes. Sessions take 30 to 45 minutes and results last 8 months to 2 years on average.',
    tags: ['#Juvederm', '#DermalFiller', '#CheekFiller'],
    scene: 'medium shot of a woman in her late forties with soft natural cheek volume, gentle smile, in a soft beige sweater, natural window light, real skin texture',
    motion: 'she turns from three quarter to face the camera with a soft smile',
    beats: ['Not just for lips', 'Cheeks, smile lines, jaw', 'Natural, never overdone'],
    words: ["VOLUME", "BALANCE"],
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
    hook: "You slept eight hours. People still say it.",
    headline: "\"You look tired\"",
    sub: "Even after a full night of sleep",
    slides: [
      { title: "Even after a good night", body: "Rested inside, tired in the mirror." },
      { title: "Concealer helps a little", body: "Until the light hits from above." },
      { title: "It is not your sleep", body: "It is the way light falls under your eyes." },
      { title: "Hollows cast a shadow", body: "A small amount of filler in the tear trough can soften that shadow. On average, filler lasts 8 months to 2 years." },
    ],
    caption:
      'Sometimes it is not sleep, it is shadow. Filler in the under-eye hollows (tear troughs) can soften the look of tiredness that rest does not fix.',
    tags: ['#TearTrough', '#UnderEyeFiller', '#Juvederm'],
    scene: 'medium shot of a rested woman in her thirties, bright eyes, hair in a low bun, holding a mug by a window, soft morning light',
    motion: 'she lifts the mug and smiles toward the window',
    beats: ['"You look tired"', 'It might be hollows', 'Ask about under-eye filler'],
    words: ["RESTED", "AWAKE"],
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
    hook: "Clear skin, and you still hide your cheeks in photos.",
    headline: "Acne gone, scars stayed?",
    sub: "Still hiding your cheeks",
    slides: [
      { title: "The breakouts stopped", body: "The marks they left did not." },
      { title: "Waiting did not help", body: "Neither did another cream." },
      { title: "Scars sit deeper", body: "So the answer has to reach deeper too." },
      { title: "The ICON fractional laser", body: "Can reduce the look of acne and surgical scars. Most people need 4 to 8 sessions of about 30 minutes." },
    ],
    caption:
      'Our ICON fractional laser can reduce the look of acne scars and surgical scars. Treatments take as little as 30 minutes, and most people return to their day right after.',
    tags: ['#AcneScars', '#FractionalLaser', '#ScarTreatment'],
    scene: 'medium shot of a young woman with smooth even skin and visible natural texture, hair pulled back, soft clinic light, calm expression',
    motion: 'she turns her cheek to the light, slow and steady',
    beats: ['Acne gone, scars stayed?', 'ICON fractional laser', 'Scars can fade'],
    words: ["SMOOTH", "FADE"],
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
    hook: "Serums, peels, masks. The texture is still there.",
    headline: "Lines, pores, old marks?",
    sub: "The texture is still there",
    slides: [
      { title: "The texture", body: "Fine lines, larger pores, old acne marks." },
      { title: "Products on top", body: "Help for a day, then it looks the same." },
      { title: "Change starts deeper", body: "Your skin can rebuild itself with the right prompt." },
      { title: "Microneedling", body: "Tiny needles prompt your own collagen and elastin. We add hyaluronic serum or PRP, which skin absorbs better right after." },
    ],
    caption:
      'Microneedling stimulates your own collagen and elastin. It can help with fine lines, acne scars, large pores and stretch marks. Choose hyaluronic serum or PRP to boost it.',
    tags: ['#Microneedling', '#PRPMicroneedling', '#CollagenBoost'],
    scene: 'medium shot of a provider in a white coat holding a microneedling pen beside a relaxed client lying on a treatment bed, bright tidy clinic room, soft daylight',
    motion: "the provider slowly lowers the pen toward the client's cheek, light steady",
    beats: ['Tiny needles', 'Big collagen', 'Microneedling with PRP'],
    words: ["RENEW", "REBUILD"],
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
    hook: "Your tan faded. Those spots did not.",
    headline: "Summer left spots?",
    sub: "Your tan faded, they did not",
    slides: [
      { title: "Your tan faded", body: "Those brown spots did not." },
      { title: "Concealer covers them", body: "Until the next bare-faced photo." },
      { title: "There is a best time", body: "To deal with them. It is now, while you are out of the sun." },
      { title: "IPL photofacial", body: "Pulses of light target sun spots, uneven tone and redness. Daily SPF after helps keep new spots from forming." },
    ],
    caption:
      'An IPL photofacial uses pulses of light to target sun spots, uneven tone and redness. The darker months, when you are out of the sun, are a good time to start.',
    tags: ['#IPL', '#SunSpots', '#Photofacial'],
    scene: 'medium shot of a woman in her fifties with even, healthy skin and natural texture, linen shirt, by a bright window with autumn leaves outside',
    motion: 'autumn leaves drift past the window, she turns toward the light',
    beats: ['Summer souvenirs?', 'IPL can fade them', 'Ask about IPL'],
    words: ["EVEN", "TONE"],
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
    hook: "You work out. You eat well. It is still there.",
    headline: "That one spot won't budge?",
    sub: "You work out, it is still there",
    slides: [
      { title: "Training hard", body: "Stronger and fitter, and that one spot looks exactly the same." },
      { title: "More crunches", body: "Did not change it either." },
      { title: "Effort is not the issue", body: "Some fat stays put no matter how much you exercise." },
      { title: "SculpSure", body: "Light-based technology targets and destroys treated fat cells for good. 25 minutes, no surgery, no downtime." },
    ],
    caption:
      'SculpSure is a non-invasive, light-based treatment that destroys treated fat cells for good. Each treatment takes 25 minutes, with no surgery and no downtime.',
    tags: ['#SculpSure', '#BodyContouring', '#NonSurgical'],
    scene: 'medium shot of a fit woman in a fitted neutral athletic set standing in a bright minimalist studio, hand on her waist, natural light',
    motion: 'she shifts her weight and turns slightly, soft light moves across the wall',
    beats: ['That one spot?', 'SculpSure, 25 minutes', 'No surgery, no downtime'],
    words: ["SCULPT", "SHAPE"],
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
    hook: "You know your angles. Side-on is not one of them.",
    headline: "Avoiding side profiles?",
    sub: "Side-on is not your angle",
    slides: [
      { title: "Group photos", body: "You step to the end, chin up, facing the camera." },
      { title: "Workouts did not shift it", body: "The fullness under your chin stayed put." },
      { title: "It is not about effort", body: "That spot can stay no matter how much you exercise." },
      { title: "SculpSure under the chin", body: "Targets the fat cells under the chin to sharpen the jawline. No surgery, no downtime. Ask to see our real before and afters." },
    ],
    caption:
      'SculpSure can treat the area under the chin to sharpen the jawline, with no surgery and no downtime. Ask to see our own before and after photos.',
    tags: ['#DoubleChin', '#JawlineContouring', '#SculpSure'],
    scene: 'medium shot of a woman in profile with a defined jawline and a simple gold necklace, hair pinned up, soft window light, warm neutral background',
    motion: 'she lifts her chin slightly and turns toward the light',
    beats: ['Avoiding side profiles?', 'SculpSure under the chin', 'No downtime'],
    words: ["PROFILE", "DEFINE"],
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
    hook: "You hit your goal. Your skin did not get the memo.",
    headline: "Skin a little loose?",
    sub: "Your goal, but not your skin",
    slides: [
      { title: "Weight down", body: "Skin still soft and loose in places." },
      { title: "Firming lotions", body: "Felt nice. Changed nothing." },
      { title: "It sits under the surface", body: "What is missing is something your skin makes itself." },
      { title: "TempSure Firm", body: "Radiofrequency that stimulates collagen to firm sagging skin and reduce the look of cellulite. As short as 30 minutes, zero downtime." },
    ],
    caption:
      'TempSure Firm uses radiofrequency to stimulate collagen, firm sagging skin and reduce the look of cellulite. Treatments can be as short as 30 minutes, with zero downtime. It pairs well with SculpSure.',
    tags: ['#TempSure', '#SkinTightening', '#Cellulite'],
    scene: 'medium shot of a woman in a soft wrap dress sitting on a linen sofa, legs crossed, bright airy living room, natural light',
    motion: 'she uncrosses her legs and stands up gracefully',
    beats: ['Skin a little loose?', 'TempSure Firm', '30 minutes, zero downtime'],
    words: ["FIRM", "TONE"],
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
    hook: "Curl, coat, touch up, repeat.",
    headline: "Mascara smudged by noon?",
    sub: "Curl, coat, touch up, repeat",
    slides: [
      { title: "Every morning", body: "Curler, two coats, careful not to clump." },
      { title: "By noon", body: "Smudges under your eyes, and your lashes back down." },
      { title: "What if you skipped it", body: "And your lashes still looked done?" },
      { title: "Lash lift and tint", body: "Your own lashes, curled up from the root and darkened so they show without mascara. No extensions, no glue." },
    ],
    caption:
      'A lash lift and tint makes your own lashes look curled and defined, no mascara and no extensions. Add a brow tint for a fully done look.',
    tags: ['#LashLift', '#LashTint', '#NoMakeupLook'],
    scene: 'medium shot of a woman with naturally lifted dark lashes and a fresh no-makeup look, soft cream top, bright natural light',
    motion: 'she blinks slowly and looks up, smiling',
    beats: ['Skip the mascara', 'Lift and tint', 'Your own lashes'],
    words: ["LIFT", "LASH"],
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
    words: ["NEAR", "LOCAL"],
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
