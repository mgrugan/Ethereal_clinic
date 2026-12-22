// Internal content library.
//
// Each idea pairs a real customer want (what she is hoping for) with the
// hook that stops the scroll. Services come from the clinic's own listings
// (facials, anti-aging facials, dermal fillers, SculpSure body contouring,
// RF microneedling, BBL, Epionce medical-grade skincare, massage). Confirm
// the current menu with the clinic before publishing anything new.
//
// Rules for writing here:
//  - No invented numbers (no "90% of clients", no prices, no session counts)
//    unless the clinic has given them to us.
//  - Treatment claims say "can help", never "will fix". Treatment captions
//    end with the DISCLAIMER line.
//  - `scene` describes a photo with NO text in it. Text is layered by the app.

export const DISCLAIMER = 'Results vary. Every treatment starts with a consultation.'

const CTA =
  'Book at etherealrejuvenation.com or call Kirkland 425 223 9641 | Mercer Island 206 375 9553.'

// Instagram allows at most 5 hashtags. Every caption uses exactly 5, from
// broad to niche: the industry, the category, the specific treatment or
// topic (from the idea), the town, then the clinic itself.
export const MAX_TAGS = 5
const BROAD_TAG = '#MedSpa'
const LOCAL_TAG = '#KirklandMedSpa'
const BRAND_TAG = '#EtherealRejuvenation'
const CATEGORY_TAG = {
  Facials: '#Skincare',
  'Medical-grade skincare': '#Skincare',
  'Anti-aging treatments': '#AntiAging',
  'Dermal fillers': '#Injectables',
  'RF microneedling': '#SkinTreatment',
  'BBL photofacial': '#SkinTreatment',
  'Body contouring': '#BodyContouring',
  'SculpSure body contouring': '#BodyContouring',
  'Massage therapy': '#Wellness',
  'Gift cards': '#SelfCare',
  Consultations: '#Skincare',
  Clinic: '#Skincare',
}
const TAGS_BASE = [BROAD_TAG, LOCAL_TAG, BRAND_TAG]

// One short, strong word per service, set huge behind the subject on the
// layered designs. Short words keep the letters big.
const DISPLAY_WORD = {
  Facials: 'GLOW',
  'Medical-grade skincare': 'SKIN',
  'Anti-aging treatments': 'RENEW',
  'Dermal fillers': 'SUBTLE',
  'RF microneedling': 'RENEW',
  'BBL photofacial': 'CLEAR',
  'Body contouring': 'SCULPT',
  'SculpSure body contouring': 'SCULPT',
  'Massage therapy': 'REST',
  'Gift cards': 'GIFT',
  Consultations: 'TRUST',
  Clinic: 'CALM',
}
export const displayWord = (idea) => idea.word || DISPLAY_WORD[idea.service] || 'GLOW'

export function captionTags(idea) {
  const same = (a, b) => a.toLowerCase() === b.toLowerCase()
  const used = [BROAD_TAG, CATEGORY_TAG[idea.service] || '#Skincare', LOCAL_TAG, BRAND_TAG]
  const specific = idea.tags.find((t) => !used.some((u) => same(u, t))) || '#SkincareTips'
  return [BROAD_TAG, CATEGORY_TAG[idea.service] || '#Skincare', specific, LOCAL_TAG, BRAND_TAG].slice(0, MAX_TAGS)
}

export const PILLARS = {
  educate: 'Educate',
  myth: 'Myth vs fact',
  feel: 'How it feels',
  routine: 'Routine',
  seasonal: 'Seasonal',
  trust: 'Trust',
}

export const IDEAS = [
  // ---------- Skincare & facials ----------
  {
    id: 'winter-barrier',
    service: 'Facials',
    pillar: 'seasonal',
    want: 'Skin that does not feel tight and flaky all winter',
    hook: 'Your skin is not "just dry." Your barrier is tired.',
    headline: 'Winter skin, rescued',
    sub: 'Hydration that lasts past lunch',
    slides: [
      { title: 'Why it happens', body: 'Cold air outside, dry heat inside. Your skin loses water faster than it can hold it.' },
      { title: 'What does not help', body: 'Scrubbing harder. Hot showers. Piling on five new products at once.' },
      { title: 'What does', body: 'A gentle cleanse, a barrier-repair moisturizer, and a hydrating facial to reset.' },
      { title: 'Your reset', body: 'Book a hydrating facial in Kirkland or on Mercer Island.' },
    ],
    caption:
      'Tight, flaky, a little dull? That is your skin barrier asking for help, not a sign you need a stronger product. Our hydrating facials focus on calming and rebuilding moisture so your skin stays comfortable through the gray months.',
    tags: ['#WinterSkincare', '#HydratingFacial', '#SkinBarrier'],
    scene: 'medium shot of a woman from the waist up by a rain-streaked window, a soft cream knit scarf around her neck, dewy hydrated skin, the window and room visible around her',
    motion: 'rain drops sliding down the window behind her, she gently tucks the scarf',
    beats: ['Tight, flaky, dull?', 'Your barrier is tired', 'Hydrating facials, booking now'],
  },
  {
    id: 'pnw-glow',
    service: 'Facials',
    pillar: 'seasonal',
    want: 'Glowing skin despite months of gray Seattle weather',
    hook: 'Gray skies. That does not mean gray skin.',
    headline: 'Bring back your glow',
    sub: 'A facial built for Pacific Northwest winters',
    slides: [
      { title: 'Dull is not permanent', body: 'Dead skin builds up when cell turnover slows. Light exfoliation brings fresh skin forward.' },
      { title: 'Glow is hydration', body: 'Skin that holds water reflects light. That is what "glow" really is.' },
      { title: 'One hour, one reset', body: 'Cleanse, exfoliate, hydrate, protect. You leave looking rested.' },
    ],
    caption:
      'Months of gray can leave skin looking as tired as the sky. A glow facial clears away dullness and floods skin with hydration, so you look rested even when the forecast is not.',
    tags: ['#GlowFacial', '#SeattleSkin', '#PNW'],
    scene: 'woman in a soft robe sitting by a large window with misty evergreen trees outside, light catching her glowing cheekbone, profile view',
    motion: 'mist drifting through evergreens outside, she turns slightly toward the light',
    beats: ['Gray skies', 'Not gray skin', 'Book your glow facial'],
  },
  {
    id: 'facial-what-happens',
    service: 'Facials',
    pillar: 'feel',
    want: 'To know what to expect before booking a first facial',
    hook: 'Never had a professional facial? Here is exactly what happens.',
    headline: 'Your first facial',
    sub: 'Step by step, no surprises',
    slides: [
      { title: '1. We talk first', body: 'Your concerns, your routine, anything your skin reacts to.' },
      { title: '2. Cleanse & analyze', body: 'We look at your skin up close to choose the right treatment.' },
      { title: '3. Treat', body: 'Exfoliation, extractions if needed, a mask chosen for your skin.' },
      { title: '4. Protect & plan', body: 'Moisture, SPF, and simple home-care advice you will actually use.' },
    ],
    caption:
      'Booking your first facial should feel exciting, not intimidating. Here is what a visit with us looks like, from the first conversation to the last layer of SPF.',
    tags: ['#FirstFacial', '#FacialKirkland', '#SelfCare'],
    scene: 'calm treatment room with a made treatment bed, folded cream towels, a small vase of dried flowers, soft afternoon light',
    motion: 'slow push in toward the treatment bed, curtain moving gently in the light',
    beats: ['Your first facial', 'Talk, treat, protect', 'Nothing to be nervous about'],
  },
  {
    id: 'epionce-routine',
    service: 'Medical-grade skincare',
    pillar: 'routine',
    want: 'A simple routine that works instead of a shelf of random products',
    hook: 'You do not need 12 products. You need the right 3.',
    headline: 'The 3-step routine',
    sub: 'Cleanse. Treat. Protect.',
    slides: [
      { title: 'Cleanse', body: 'Gentle, every morning and night. If your skin squeaks, it is too harsh.' },
      { title: 'Treat', body: 'One targeted product for your main concern. Let it work for weeks, not days.' },
      { title: 'Protect', body: 'Moisturizer and daily SPF. Yes, in Seattle. Yes, in winter.' },
      { title: 'Not sure which?', body: 'We will match medical-grade Epionce products to your skin.' },
    ],
    caption:
      'A crowded bathroom shelf is not a routine. We carry Epionce medical-grade skincare and will help you build a simple routine around what your skin actually needs.',
    tags: ['#Epionce', '#MedicalGradeSkincare', '#SkincareRoutine'],
    scene: 'three plain unlabeled minimalist skincare bottles in cream and taupe on a travertine bathroom ledge, morning light, a hand reaching for one',
    motion: 'hand slowly picks up a bottle, soft morning light shifts across the stone',
    beats: ['12 products?', 'You need 3', 'Cleanse. Treat. Protect.'],
  },
  {
    id: 'spf-myth',
    service: 'Medical-grade skincare',
    pillar: 'myth',
    want: 'To slow down visible aging without complicated treatments',
    hook: 'Myth: You do not need sunscreen when it is cloudy.',
    headline: 'Clouds are not SPF',
    sub: 'Daylight reaches your skin all year',
    slides: [
      { title: 'The myth', body: '"It is cloudy, I can skip sunscreen."' },
      { title: 'The fact', body: 'UV light passes through clouds. Your skin is exposed on gray days too.' },
      { title: 'The habit', body: 'SPF every morning, as the last step of your routine. Every day.' },
    ],
    caption:
      'The easiest anti-aging step costs the least and takes ten seconds. Clouds do not block UV, so daily SPF belongs in your routine all year, even here.',
    tags: ['#SPFEveryDay', '#SkincareMyths', '#AntiAging'],
    scene: 'medium shot of a woman in a cozy cream sweater by an overcast window, smoothing in a thin even layer of sunscreen with her fingertips, a tidy tube beside her on the sill, the room visible around her',
    motion: 'fingers slowly blend the cream into skin, cloud light shifts',
    beats: ['"It\'s cloudy"', 'UV still gets through', 'SPF. Every day.'],
  },

  // ---------- Anti-aging ----------
  {
    id: 'tired-not-old',
    service: 'Anti-aging treatments',
    pillar: 'educate',
    want: 'To stop being told "you look tired"',
    hook: 'If people keep asking if you are tired, read this.',
    headline: 'Look as rested as you feel',
    sub: 'Subtle, natural, still you',
    slides: [
      { title: '"You look tired"', body: 'Often it is not sleep. It is lost volume and dull skin.' },
      { title: 'What changes', body: 'Skin texture, under-eye hollows, and a softer jawline over time.' },
      { title: 'What can help', body: 'Facials, microneedling, or filler, chosen for your face, not a trend.' },
      { title: 'Start with a talk', body: 'A consultation to map out what would actually make a difference.' },
    ],
    caption:
      'Being told you look tired when you feel great is frustrating. The cause is usually skin quality and small volume changes, and there are gentle ways to address both. It starts with an honest conversation.',
    tags: ['#AntiAging', '#NaturalResults', '#AgeGracefully'],
    scene: 'woman in her forties laughing naturally at a kitchen counter with morning coffee, soft daylight, real skin texture and fine lines visible, relaxed and confident',
    motion: 'she laughs and looks out the window, steam rising from the mug',
    beats: ['"You look tired"', 'You don\'t feel tired', 'Let\'s fix the mismatch'],
  },
  {
    id: 'filler-natural',
    service: 'Dermal fillers',
    pillar: 'myth',
    want: 'Filler results that nobody can spot',
    hook: 'Myth: Filler always looks obvious.',
    headline: 'Filler, done quietly',
    sub: 'Friends notice you look great. Not why.',
    slides: [
      { title: 'The myth', body: '"Everyone can tell when you have had filler."' },
      { title: 'The fact', body: 'You only notice the overdone results. Well-placed filler is invisible.' },
      { title: 'Our approach', body: 'Conservative amounts, placed for balance, built up over time if needed.' },
      { title: 'Curious?', body: 'Book a consultation. No pressure, just a plan.' },
    ],
    caption:
      'The filler results you notice are the ones that went too far. The ones you do not notice are everywhere. Our approach is conservative and tailored, so you look refreshed and still entirely like yourself.',
    tags: ['#DermalFiller', '#NaturalFiller', '#SubtleResults'],
    scene: 'shoulders-up profile of a woman in her thirties by a window, natural cheek and lip contours, the room softly visible behind her, soft window light, minimal makeup, linen shirt',
    motion: 'she slowly turns her head from profile toward camera, calm expression',
    beats: ['Can you tell?', 'Neither can anyone else', 'Natural filler, by consultation'],
  },
  {
    id: 'filler-first-time',
    service: 'Dermal fillers',
    pillar: 'feel',
    want: 'To feel safe and informed before a first injectable appointment',
    hook: 'Thinking about filler for the first time? Save this.',
    headline: 'First-time filler guide',
    sub: 'Questions worth asking',
    slides: [
      { title: 'Ask who injects', body: 'Know your provider\'s training and how often they do this treatment.' },
      { title: 'Ask about the plan', body: 'Where, how much, and why. A good provider explains every step.' },
      { title: 'Ask about after', body: 'What to expect in the days after, and when to follow up.' },
      { title: 'We welcome questions', body: 'Bring your list to your consultation.' },
    ],
    caption:
      'Your first injectable appointment should come with answers, not pressure. Here are the questions we think every first-timer should ask, and we are happy to answer every one of them.',
    tags: ['#FillerFirstTimer', '#InjectablesEducation', '#MedSpaTips'],
    scene: 'a notebook with a pen and a cup of tea on a soft linen tablecloth in a bright consultation room, hands resting near the notebook',
    motion: 'hand slowly writes in the notebook, steam curls from the tea',
    beats: ['First time?', 'Bring your questions', 'We\'ll answer all of them'],
  },
  {
    id: 'rf-microneedling-texture',
    service: 'RF microneedling',
    pillar: 'educate',
    want: 'Smoother texture and less visible acne scarring',
    hook: 'Makeup sitting in every pore and scar? That is texture.',
    headline: 'Smoother skin, from within',
    sub: 'RF microneedling, explained simply',
    slides: [
      { title: 'What it is', body: 'Tiny needles plus gentle radiofrequency energy in one treatment.' },
      { title: 'What it does', body: 'Encourages your skin to make new collagen, which can soften texture over time.' },
      { title: 'Who it helps', body: 'Uneven texture, acne scarring, enlarged-looking pores, early laxity.' },
      { title: 'Is it right for you?', body: 'Book a consultation and we will tell you honestly.' },
    ],
    caption:
      'When foundation settles into every pore and scar, more coverage is not the answer. RF microneedling works below the surface to encourage new collagen, which can gradually smooth texture.',
    tags: ['#RFMicroneedling', '#AcneScars', '#SkinTexture'],
    scene: 'portrait of a woman from the shoulders up in warm light, healthy smooth skin with natural pores and soft peach fuzz, a calm room behind her',
    motion: 'very slow macro drift across the skin surface, light shifting',
    beats: ['Makeup settling in?', 'That\'s texture', 'RF microneedling can help'],
  },
  {
    id: 'bbl-pigment',
    service: 'BBL photofacial',
    pillar: 'educate',
    want: 'Clearer, more even skin tone without covering up',
    hook: 'Those sun spots from last summer? They do not have to stay.',
    headline: 'Even tone, less concealer',
    sub: 'BBL light therapy for sun spots and redness',
    slides: [
      { title: 'What BBL is', body: 'BroadBand Light: pulses of light that target pigment and redness.' },
      { title: 'Why winter', body: 'Less sun exposure makes this the ideal season to treat spots.' },
      { title: 'What to expect', body: 'Spots may darken briefly, then fade as skin renews.' },
      { title: 'Start here', body: 'A consultation to see if BBL suits your skin.' },
    ],
    caption:
      'Winter is the best time to treat sun spots and redness, because you are spending less time in the sun while your skin recovers. Ask us whether BBL is a good fit for your skin.',
    tags: ['#BBL', '#SunSpots', '#EvenSkinTone'],
    scene: 'woman with freckles and a few sun spots, bare face, sitting in soft winter window light, natural relaxed expression, real skin texture',
    motion: 'she closes her eyes and tilts her face into the window light',
    beats: ['Summer sun spots?', 'Winter is the time', 'Ask about BBL'],
  },
  {
    id: 'melasma-honest',
    service: 'Medical-grade skincare',
    pillar: 'trust',
    want: 'Honest help with stubborn pigmentation like melasma',
    hook: 'Melasma is stubborn. Anyone who promises a quick fix is not being honest.',
    headline: 'Melasma, honestly',
    sub: 'A plan, not a promise',
    slides: [
      { title: 'Why it is tricky', body: 'Melasma is driven by hormones, heat and light. It can come back.' },
      { title: 'What helps', body: 'Daily SPF, the right home care, and carefully chosen in-clinic treatment.' },
      { title: 'What we avoid', body: 'Aggressive heat that can make some pigment worse.' },
      { title: 'Your plan', body: 'Built after a consultation, adjusted as your skin responds.' },
    ],
    caption:
      'Melasma is one of the most frustrating skin concerns because it does not follow simple rules. We do not promise overnight results. We build a careful plan with you and adjust it as your skin responds.',
    tags: ['#Melasma', '#Hyperpigmentation', '#HonestSkincare'],
    scene: 'woman with warm olive skin holding a wide-brim hat, standing in soft shade near a white wall, gentle natural light, calm expression',
    motion: 'she lowers the hat slightly and smiles, leaves shadows moving on the wall',
    beats: ['Melasma is stubborn', 'Quick fixes aren\'t honest', 'A careful plan is'],
  },

  // ---------- Body contouring ----------
  {
    id: 'sculpsure-stubborn',
    service: 'SculpSure body contouring',
    pillar: 'educate',
    want: 'To shift the one area that will not change with diet and exercise',
    hook: 'You eat well. You work out. That one area still will not budge.',
    headline: 'For the area that won\'t budge',
    sub: 'Non-surgical SculpSure body contouring',
    slides: [
      { title: 'Not your fault', body: 'Some fat pockets resist diet and exercise. That is biology, not effort.' },
      { title: 'How SculpSure works', body: 'Laser energy targets fat cells under the skin. No surgery, no incisions.' },
      { title: 'Not weight loss', body: 'It is for shaping specific areas, best for people near their goal.' },
      { title: 'Find out more', body: 'Book a consultation in Kirkland.' },
    ],
    caption:
      'Doing everything right and still seeing that one stubborn spot? It is not a willpower problem. SculpSure is a non-surgical option for targeting specific areas. It is not a weight-loss treatment, and a consultation will tell you if it is right for you.',
    tags: ['#SculpSure', '#BodyContouring', '#NonSurgical'],
    scene: 'woman in a neutral matching activewear set stretching on a yoga mat in a bright minimalist room with plants, shot from behind at an angle, no face',
    motion: 'she stretches slowly, sunlight moving across the floor',
    beats: ['Eating well. Working out.', 'Still won\'t budge?', 'Ask about SculpSure'],
  },
  {
    id: 'jawline-definition',
    service: 'Body contouring',
    pillar: 'educate',
    want: 'A more defined jawline and less fullness under the chin',
    hook: 'Avoiding side-profile photos? You are not the only one.',
    headline: 'Define your jawline',
    sub: 'Soften fullness beneath the chin',
    slides: [
      { title: 'It is common', body: 'Fullness under the chin can show up at any weight and any age.' },
      { title: 'Your options', body: 'Non-surgical contouring treatments can help refine the area.' },
      { title: 'Natural is the goal', body: 'A balanced profile, not a different face.' },
      { title: 'Let\'s talk', body: 'Book a consultation to see what fits you.' },
    ],
    caption:
      'If you angle every photo to hide your side profile, you are not alone. Fullness under the chin is common and often has more to do with genetics than weight. Ask us about non-surgical options.',
    tags: ['#JawlineContouring', '#DoubleChin', '#ProfileGoals'],
    scene: 'side profile of a woman looking out a window, soft light defining her jaw and neck, hair tucked behind her ear, cream turtleneck folded down',
    motion: 'she slowly lifts her chin and turns toward the light',
    beats: ['Hiding your side profile?', 'You\'re not alone', 'Define your jawline'],
  },

  // ---------- Massage & wellness ----------
  {
    id: 'massage-reset',
    service: 'Massage therapy',
    pillar: 'feel',
    want: 'An hour where nobody needs anything from her',
    hook: 'When is the last time you had an hour that was only yours?',
    headline: 'One hour, only yours',
    sub: 'Massage therapy in Kirkland & Mercer Island',
    slides: [
      { title: 'You carry a lot', body: 'Work, family, the calendar. Your shoulders feel all of it.' },
      { title: 'Let it go', body: 'Massage eases tension and gives your mind a real pause.' },
      { title: 'Book the hour', body: 'You do not need a reason. This is the reason.' },
    ],
    caption:
      'Between work, family and everything else, an hour that belongs only to you can feel impossible. Consider this your permission slip. Our massage therapy is designed to help you fully switch off.',
    tags: ['#MassageTherapy', '#SelfCareSunday', '#StressRelief'],
    scene: 'woman lying face down on a massage table under a cream sheet, shoulders relaxed, warm candlelight, eucalyptus sprigs on a side table',
    motion: 'candle flame flickers softly, very slow push in',
    beats: ['An hour', 'Only yours', 'Massage therapy, book today'],
  },

  // ---------- Seasonal & events ----------
  {
    id: 'holiday-party-prep',
    service: 'Facials',
    pillar: 'seasonal',
    want: 'To look her best in holiday photos',
    hook: 'Holiday photos last forever. Plan your skin now.',
    headline: 'Camera-ready for the holidays',
    sub: 'Your pre-event skin timeline',
    slides: [
      { title: 'Weeks before', body: 'Book bigger treatments early so skin has time to settle.' },
      { title: 'The week of', body: 'A hydrating facial for that fresh, plump glow.' },
      { title: 'The day of', body: 'Skip anything new. Hydrate, SPF, and enjoy yourself.' },
    ],
    caption:
      'The holiday party photos will be around for years. A little planning goes a long way: bigger treatments early, a hydrating facial the week of, and nothing new on the day.',
    tags: ['#HolidayGlow', '#EventReady', '#PartySkin'],
    scene: 'woman in a silk champagne-colored blouse fastening an earring in front of a mirror, warm string lights blurred in the background, glowing skin',
    motion: 'she fastens the earring and smiles at her reflection, lights twinkle softly',
    beats: ['Holiday photos last forever', 'Plan your skin now', 'Book your glow'],
  },
  {
    id: 'new-year-new-routine',
    service: 'Medical-grade skincare',
    pillar: 'seasonal',
    want: 'A realistic fresh start for her skin in the new year',
    hook: 'Forget "new year, new you." Try "new year, same you, better skin."',
    headline: 'Same you. Better skin.',
    sub: 'A realistic New Year skin plan',
    slides: [
      { title: 'Keep it simple', body: 'One new habit sticks better than ten.' },
      { title: 'Pick your habit', body: 'Daily SPF, a nightly cleanse, or a monthly facial.' },
      { title: 'Get a baseline', body: 'A skin consultation shows where to focus first.' },
    ],
    caption:
      'Big resolutions fade by February. Small skin habits last. Choose one, stick with it, and let us help you figure out which one will make the biggest difference.',
    tags: ['#NewYearSkin', '#SkinGoals', '#2027'],
    scene: 'a woman\'s hands holding a ceramic mug next to an open planner on a linen bed, soft January morning light, a small skincare bottle nearby',
    motion: 'steam rises from the mug, page of the planner turns slowly',
    beats: ['New year, new you?', 'Same you.', 'Better skin.'],
  },
  {
    id: 'gift-card',
    service: 'Gift cards',
    pillar: 'seasonal',
    want: 'An easy gift that feels thoughtful',
    hook: 'The gift nobody returns.',
    headline: 'Give an hour of calm',
    sub: 'Gift cards for facials, massage and more',
    slides: [
      { title: 'For the one who has everything', body: 'Time to relax is the one thing they never buy for themselves.' },
      { title: 'Flexible', body: 'They choose the treatment that suits them.' },
      { title: 'Easy', body: 'Ask at either clinic or call us to arrange one.' },
    ],
    caption:
      'Still searching for the right gift? Give a facial, a massage, or a treatment of their choice. Ask us about gift cards at either location.',
    tags: ['#GiftIdeas', '#SpaGift', '#ShopLocalEastside'],
    scene: 'a small cream gift box with a blush silk ribbon on a marble tray beside a sprig of eucalyptus, soft warm light, no text on the box',
    motion: 'hands slowly tie the silk ribbon on the box',
    beats: ['The gift', 'Nobody returns', 'Ask about gift cards'],
  },

  // ---------- Trust & behind the scenes ----------
  {
    id: 'consult-first',
    service: 'Consultations',
    pillar: 'trust',
    want: 'Honest advice without being upsold',
    hook: 'We will sometimes tell you not to book a treatment.',
    headline: 'Honest advice first',
    sub: 'Every plan starts with a conversation',
    slides: [
      { title: 'We listen', body: 'What bothers you, what you have tried, what you want.' },
      { title: 'We assess', body: 'A close look at your skin before any recommendation.' },
      { title: 'We are honest', body: 'If a treatment will not help, we say so.' },
      { title: 'You decide', body: 'A clear plan, no pressure.' },
    ],
    caption:
      'Not every concern needs a treatment, and not every treatment suits every person. Our consultations are about honest advice first. If something will not help you, we will tell you.',
    tags: ['#HonestSkincare', '#SkinConsultation', '#MedSpa'],
    scene: 'two women sitting across a small round table in a bright clinic consultation area, one listening attentively, shot over the shoulder, faces softly out of focus',
    motion: 'gentle nodding conversation, slow lateral camera drift',
    beats: ['We\'ll be honest', 'Even if it means', 'Telling you not to book'],
  },
  {
    id: 'clinic-calm',
    service: 'Clinic',
    pillar: 'trust',
    want: 'A calm, clean, welcoming place to be treated',
    hook: 'Not a sterile clinic. Not a fluffy spa. Somewhere in between.',
    headline: 'Clinical results, calm space',
    sub: 'Kirkland | Mercer Island',
    slides: [
      { title: 'Clinical where it counts', body: 'Medical-grade products and proven technology.' },
      { title: 'Calm everywhere else', body: 'A quiet space designed to help you relax.' },
      { title: 'Two locations', body: 'Kirkland and Mercer Island, close to home on the Eastside.' },
    ],
    caption:
      'Our goal is simple: real results in a space that feels calm. Visit us in Kirkland or on Mercer Island.',
    tags: ['#KirklandWA', '#MercerIslandWA', '#Medspa'],
    scene: 'serene minimalist med spa interior, cream walls, a single arched mirror, fresh white flowers, warm daylight across a stone floor, empty',
    motion: 'slow dolly through the room, light shifting on the floor',
    beats: ['Not sterile', 'Not fluffy', 'Just calm, real results'],
  },
  {
    id: 'skin-check-quiz',
    service: 'Facials',
    pillar: 'educate',
    want: 'To figure out what her skin actually needs',
    hook: 'Oily by noon but tight after washing? Your skin might be dehydrated, not oily.',
    headline: 'Dry or dehydrated?',
    sub: 'They are not the same thing',
    slides: [
      { title: 'Dry skin', body: 'Lacks oil. Feels rough, can flake, often all year.' },
      { title: 'Dehydrated skin', body: 'Lacks water. Can be oily AND tight. Fine lines look sharper.' },
      { title: 'Why it matters', body: 'They need different products. Guessing wrong makes both worse.' },
      { title: 'Not sure?', body: 'We will tell you at your next facial.' },
    ],
    caption:
      'Oily by afternoon but tight after cleansing? That is often dehydration, not oiliness. Dry and dehydrated skin need different care, and we can tell you which one you are dealing with.',
    tags: ['#DehydratedSkin', '#SkinTypes', '#SkincareTips'],
    scene: 'a single clear drop of serum falling from a glass dropper onto a woman\'s inner wrist, shot from a little distance, warm cream backdrop',
    motion: 'the water drop slowly spreads and absorbs into the skin',
    beats: ['Oily but tight?', 'Probably dehydrated', 'Not oily'],
  },
  {
    id: 'neck-hands',
    service: 'Anti-aging treatments',
    pillar: 'educate',
    want: 'Her neck and hands to match her face',
    hook: 'You take great care of your face. Your neck and hands noticed.',
    headline: 'Don\'t stop at your jaw',
    sub: 'Neck, chest and hands show age too',
    slides: [
      { title: 'They get the same sun', body: 'But they rarely get the same skincare.' },
      { title: 'Easy fix #1', body: 'Bring your moisturizer and SPF down your neck and chest.' },
      { title: 'Easy fix #2', body: 'Sunscreen on the backs of your hands, especially while driving.' },
      { title: 'Want more?', body: 'Ask which treatments can include these areas.' },
    ],
    caption:
      'Most routines stop at the jawline. Your neck, chest and hands see just as much sun and usually get far less care. Two small habits make a real difference.',
    tags: ['#NeckCare', '#HandCare', '#AntiAgingTips'],
    scene: 'medium shot of an elegant woman from the waist up, fingertips smoothing an invisible thin layer of cream on her collarbone, simple gold necklace, soft natural light, real skin texture',
    motion: 'fingers slowly smooth cream along the collarbone',
    beats: ['Great face routine?', 'Your neck noticed', 'Don\'t stop at your jaw'],
  },
]

export const CTA_LINE = CTA
export const BASE_TAGS = TAGS_BASE

// Full caption text ready to paste into Instagram.
export function buildCaption(idea) {
  const isTreatment = !['Gift cards', 'Clinic'].includes(idea.service)
  const parts = [idea.hook, '', idea.caption]
  if (isTreatment) parts.push('', DISCLAIMER)
  parts.push('', CTA, '', captionTags(idea).join(' '))
  return parts.join('\n')
}

export const SERVICES = [...new Set(IDEAS.map((i) => i.service))]
