// Per-idea extras for the layered designs and reels.
//
// words: the big word set behind the person. Each idea has its own few, so a
//   week of posts does not repeat GLOW over and over. One is picked per post,
//   avoiding words used recently.
// story: the reel's shot list, as a hook, problem, solution and result arc.
//   Each beat has a shot (what the photo shows) and the text on screen. The
//   solution shot always shows the treatment or the product, so even a 5
//   second reel is clearly about something. Shorter reels use fewer beats:
//     5 s  -> solution (with the hook as the opening line)
//     10 s -> problem, solution
//     15 s -> hook, problem, solution
//     20 s -> hook, problem, solution, result

export const STORIES = {
  'winter-barrier': {
    words: ['DEWY', 'SOFT', 'THAW'],
    story: {
      hook: { shot: 'woman from the waist up by a rain-streaked window touching her cheek, cream knit scarf', text: 'Tight, flaky, dull?' },
      problem: { shot: 'cold rainy window beside a radiator, a dry winter room, a woman pulling her scarf closer', text: 'Your barrier is tired' },
      solution: { shot: 'esthetician gently applying a smooth hydrating mask with a soft brush to a relaxed client on a treatment bed', text: 'A hydrating facial resets it' },
      result: { shot: 'woman with dewy calm skin smiling softly by the window, scarf loosened', text: 'Comfortable all winter' },
    },
  },
  'pnw-glow': {
    words: ['GLOW', 'BRIGHT', 'LIGHT'],
    story: {
      hook: { shot: 'misty evergreen trees through a large window on a gray morning', text: 'Gray skies' },
      problem: { shot: 'woman in a soft robe by the misty window, skin looking a little flat in the gray light', text: "Doesn't mean gray skin" },
      solution: { shot: 'esthetician massaging a brightening serum into a client\'s cheeks on a treatment bed, warm lamp light', text: 'A glow facial brings it back' },
      result: { shot: 'woman with fresh glowing skin by the window, soft warm light on her face', text: 'Book your glow facial' },
    },
  },
  'facial-what-happens': {
    words: ['FIRST', 'EASE', 'CALM'],
    story: {
      hook: { shot: 'calm treatment room with a made bed, folded cream towels and dried flowers', text: 'Your first facial' },
      problem: { shot: 'woman in a robe sitting on the edge of a treatment bed, hands in her lap, a little unsure', text: 'Not sure what happens?' },
      solution: { shot: 'esthetician talking with a client and then cleansing her skin with soft cotton pads, neat tray of plain bottles', text: 'Talk, treat, protect' },
      result: { shot: 'relaxed client sitting up smiling, fresh skin, a glass of water beside her', text: 'Nothing to be nervous about' },
    },
  },
  'epionce-routine': {
    words: ['THREE', 'SIMPLE', 'EDIT'],
    story: {
      hook: { shot: 'a cluttered bathroom shelf crowded with many mismatched plain bottles and jars', text: '12 products?' },
      problem: { shot: 'woman in a robe looking at the crowded shelf, unsure which bottle to use', text: 'More is not better' },
      solution: { shot: 'three plain unlabeled cream and taupe bottles lined up neatly on a travertine ledge, a hand reaching for one', text: 'Cleanse. Treat. Protect.' },
      result: { shot: 'woman patting a thin layer of moisturizer onto her cheek in a bright tidy bathroom', text: 'You need 3' },
    },
  },
  'spf-myth': {
    words: ['SHIELD', 'DAILY', 'UV'],
    story: {
      hook: { shot: 'overcast sky through a window with soft gray light coming in', text: '"It\'s cloudy"' },
      problem: { shot: 'woman in a cream sweater by the overcast window, light falling on her face', text: 'UV still gets through' },
      solution: { shot: 'a neat sunscreen tube on the windowsill and a woman smoothing a thin even layer onto her cheek', text: 'SPF. Every day.' },
      result: { shot: 'woman stepping out a front door into a gray day, calm and protected, scarf and coat', text: 'Rain or shine' },
    },
  },
  'tired-not-old': {
    words: ['RESTED', 'AWAKE', 'FRESH'],
    story: {
      hook: { shot: 'woman in her forties at a kitchen counter with morning coffee, a friend out of focus in the foreground', text: '"You look tired"' },
      problem: { shot: 'woman looking at her reflection in a hallway mirror, touching under her eyes', text: "You don't feel tired" },
      solution: { shot: 'provider gently examining a client\'s under-eye area in a calm clinic, gloved hands, neat tray', text: "Let's fix the mismatch" },
      result: { shot: 'the same woman laughing naturally at the counter, looking fresh and rested', text: 'Rested, like you feel' },
    },
  },
  'filler-natural': {
    words: ['SUBTLE', 'QUIET', 'NATURAL'],
    story: {
      hook: { shot: 'shoulders-up profile of a woman in her thirties by a window, natural cheek and lip contours', text: 'Can you tell?' },
      problem: { shot: 'woman scrolling past overdone filler photos on her phone, unimpressed', text: 'Worried it looks obvious?' },
      solution: { shot: 'provider marking a client\'s cheek with a fine white pencil during a consultation, mirror held up', text: 'Small amounts, by consultation' },
      result: { shot: 'woman laughing with friends at a cafe table, natural soft features', text: 'Neither can anyone else' },
    },
  },
  'filler-first-time': {
    words: ['ASK', 'PLAN', 'BEGIN'],
    story: {
      hook: { shot: 'a notebook with a pen and a cup of tea on a linen tablecloth in a bright consultation room', text: 'First time?' },
      problem: { shot: 'woman writing a list of questions in the notebook, thoughtful', text: 'Bring your questions' },
      solution: { shot: 'provider and client talking across a small round table, provider pointing to a simple face diagram', text: "We'll answer all of them" },
      result: { shot: 'client walking out of the clinic smiling, notebook under her arm', text: 'No pressure, just answers' },
    },
  },
  'rf-microneedling-texture': {
    words: ['SMOOTH', 'RENEW', 'REFINE'],
    story: {
      hook: { shot: 'woman from the shoulders up looking closely into a hand mirror at her skin', text: 'Makeup settling in?' },
      problem: { shot: 'makeup sponge and foundation on a vanity, woman frowning slightly at her reflection', text: "That's texture" },
      solution: { shot: 'provider gliding a sleek RF microneedling handpiece over a relaxed client\'s cheek, numbing cream already removed, clean tray', text: 'RF microneedling can help' },
      result: { shot: 'woman with smooth even skin applying a light tinted moisturizer, natural light', text: 'Smoother, from within' },
    },
  },
  'bbl-pigment': {
    words: ['CLEAR', 'EVEN', 'TONE'],
    story: {
      hook: { shot: 'summer beach hat and sunglasses on a chair, bright light', text: 'Summer sun spots?' },
      problem: { shot: 'woman with freckles and a few sun spots, bare face, in soft winter window light', text: 'They do not have to stay' },
      solution: { shot: 'client wearing protective eye shields on a treatment bed while a provider holds a sleek BBL light handpiece near her cheek', text: 'Winter is the time for BBL' },
      result: { shot: 'woman with even bright skin and less makeup by the window', text: 'Ask about BBL' },
    },
  },
  'melasma-honest': {
    words: ['HONEST', 'PATIENT', 'CARE'],
    story: {
      hook: { shot: 'woman with warm olive skin holding a wide-brim hat in soft shade near a white wall', text: 'Melasma is stubborn' },
      problem: { shot: 'a pile of half-used plain skincare bottles on a counter, a woman sighing at them', text: "Quick fixes aren't honest" },
      solution: { shot: 'provider and client reviewing a simple written skincare plan together, a neat pump bottle and SPF on the table', text: 'A careful plan is' },
      result: { shot: 'the woman walking in dappled shade with her hat, calm and confident', text: 'Ask about a melasma plan' },
    },
  },
  'sculpsure-stubborn': {
    words: ['SCULPT', 'SHAPE', 'TONE'],
    story: {
      hook: { shot: 'woman in a neutral activewear set stretching on a yoga mat in a bright minimalist room', text: 'Eating well. Working out.' },
      problem: { shot: 'woman in activewear looking at her side in a tall mirror, hand on her waist', text: "Still won't budge?" },
      solution: { shot: 'client lying comfortably on a treatment bed with a sleek SculpSure applicator frame over her midsection, provider beside her', text: 'Ask about SculpSure' },
      result: { shot: 'woman in a fitted neutral dress walking out into daylight, confident', text: 'No surgery, no downtime' },
    },
  },
  'jawline-definition': {
    words: ['DEFINE', 'PROFILE', 'LINE'],
    story: {
      hook: { shot: 'woman turning away from a phone camera, hand half covering her side profile', text: 'Hiding your side profile?' },
      problem: { shot: 'side profile of a woman looking out a window, soft light along her jaw and neck', text: "You're not alone" },
      solution: { shot: 'provider gently assessing a client\'s jawline with gloved fingertips in a calm clinic, mirror on the wall', text: 'We can help define it' },
      result: { shot: 'woman confidently posing in side profile for a friend\'s phone photo, laughing', text: 'Define your jawline' },
    },
  },
  'massage-reset': {
    words: ['REST', 'BREATHE', 'PAUSE'],
    story: {
      hook: { shot: 'a busy kitchen calendar full of notes, keys and a phone on the counter', text: 'When did you last pause?' },
      problem: { shot: 'woman rubbing her tense shoulder at a desk with a laptop', text: 'An hour' },
      solution: { shot: 'massage therapist\'s clean hands working on a client\'s shoulders on a massage table under a cream sheet, warm candlelight, folded towels', text: 'Only yours' },
      result: { shot: 'woman lying face down fully relaxed, eucalyptus on a side table, soft light', text: 'Massage therapy, book today' },
    },
  },
  'holiday-party-prep': {
    words: ['RADIANT', 'SPARKLE', 'READY'],
    story: {
      hook: { shot: 'a phone screen showing a holiday party photo on a table with string lights behind', text: 'Holiday photos last forever' },
      problem: { shot: 'woman looking closely at her skin in a warm bathroom mirror before a party', text: 'Plan your skin now' },
      solution: { shot: 'esthetician applying a smooth glow mask with a soft brush to a client\'s face, neat tray of plain bottles', text: 'A glow facial before the season' },
      result: { shot: 'woman in a champagne silk blouse fastening an earring, glowing skin, warm string lights', text: 'Book your glow' },
    },
  },
  'new-year-new-routine': {
    words: ['RESET', 'BEGIN', 'HABIT'],
    story: {
      hook: { shot: 'a woman\'s hands holding a ceramic mug next to an open planner on a linen bed, January morning light', text: 'New year, new you?' },
      problem: { shot: 'a long crossed-out list of resolutions in the planner', text: 'Too much at once' },
      solution: { shot: 'one plain moisturizer jar with a neat smooth swirl, open on the planner beside the mug', text: 'Same you.' },
      result: { shot: 'woman smiling with fresh skin, sipping coffee by a bright window', text: 'Better skin.' },
    },
  },
  'gift-card': {
    words: ['GIFT', 'TREAT', 'GIVE'],
    story: {
      hook: { shot: 'a pile of generic wrapped gifts with a returns receipt on top', text: 'The gift' },
      problem: { shot: 'woman holding an unwanted sweater still in its tag, shrugging', text: 'Nobody returns' },
      solution: { shot: 'a small cream gift box with a blush silk ribbon on a marble tray beside eucalyptus, a plain card tucked in the ribbon', text: 'An hour of calm' },
      result: { shot: 'woman opening the cream gift box and smiling, cozy holiday light', text: 'Ask about gift cards' },
    },
  },
  'consult-first': {
    words: ['TRUST', 'TRUTH', 'LISTEN'],
    story: {
      hook: { shot: 'two women sitting across a small round table in a bright clinic consultation area, one listening', text: "We'll be honest" },
      problem: { shot: 'client looking at a long treatment menu, overwhelmed', text: 'Even if it means' },
      solution: { shot: 'provider writing a short simple plan on a notepad and sliding it across to the client', text: 'Telling you not to book' },
      result: { shot: 'client shaking hands with the provider, relieved and smiling', text: 'Book a consultation' },
    },
  },
  'clinic-calm': {
    words: ['CALM', 'STILL', 'SERENE'],
    story: {
      hook: { shot: 'a cold bright sterile hospital-like hallway', text: 'Not sterile' },
      problem: { shot: 'an over-decorated spa room with too many candles and rose petals', text: 'Not fluffy' },
      solution: { shot: 'serene minimalist med spa room with cream walls, an arched mirror, white flowers and a neat treatment bed', text: 'Calm, with real results' },
      result: { shot: 'warm daylight across the stone floor of the empty clinic reception, fresh flowers', text: 'Kirkland and Mercer Island' },
    },
  },
  'skin-check-quiz': {
    words: ['THIRST', 'DRINK', 'QUENCH'],
    story: {
      hook: { shot: 'woman blotting a shiny forehead with a blotting paper at midday', text: 'Oily but tight?' },
      problem: { shot: 'woman touching her cheek right after washing her face, skin feels tight', text: 'Probably dehydrated' },
      solution: { shot: 'a single clear drop of hydrating serum falling from a glass dropper onto fingertips, a neat bottle beside', text: 'Not oily. Thirsty.' },
      result: { shot: 'woman with balanced comfortable skin smiling at the mirror', text: 'Ask us to check' },
    },
  },
  'neck-hands': {
    words: ['GRACE', 'POISE', 'NECK'],
    story: {
      hook: { shot: 'woman carefully patting cream on her face only, neck bare, at a vanity', text: 'Great face routine?' },
      problem: { shot: 'woman in a scoop-neck top looking at her neck and the backs of her hands in a mirror', text: 'Your neck noticed' },
      solution: { shot: 'woman smoothing a thin layer of cream down her neck with clean fingertips, a neat open jar with a smooth swirl on the vanity', text: "Don't stop at your jaw" },
      result: { shot: 'elegant woman with a simple gold necklace, smooth neck and hands, soft natural light', text: 'Ask about neck and hands' },
    },
  },
}

// How each beat is framed, so the reel has depth: a wide opening with things
// in the foreground, closer as the story gets specific, a clean detail of the
// treatment or product, then a wide reveal.
const FRAMING = {
  hook: 'wide establishing shot with real depth, soft out-of-focus foreground elements framing the scene',
  problem: 'medium shot, layered depth with foreground and background',
  solution: 'close detail shot of the hands and the treatment or product, crisp, clean and tidy',
  result: 'wide shot, calm and open, room visible around the person',
}

// Camera direction for each AI clip. In reels of 10 s and longer every clip
// starts on one shot and ends on the next, so the camera travels through the
// story in one continuous move, like a single take, instead of hard cuts.
const TRAVEL = {
  hook: 'one continuous camera move: the camera glides forward through the space with parallax depth, foreground elements sliding past the lens, and travels smoothly into the next scene, no cuts',
  problem: 'one continuous camera move: the camera pushes in and drifts closer, then flows smoothly into the next scene, no cuts, cinematic parallax',
  solution: 'one continuous camera move: the camera slowly arcs around the detail with shallow depth of field, then eases back and flows into the next scene, no cuts',
}
const LAST_MOVE = {
  solution: 'slow cinematic push in toward the detail with parallax depth, gentle rack focus, smooth and steady',
  result: 'slow cinematic crane move: the camera pulls back and rises to reveal the whole calm room, smooth and steady',
  problem: 'slow cinematic push in with parallax depth, smooth and steady',
  hook: 'slow cinematic dolly in with parallax depth, smooth and steady',
}

const PHASES = { 5: ['solution'], 10: ['problem', 'solution'], 15: ['hook', 'problem', 'solution'], 20: ['hook', 'problem', 'solution', 'result'] }

// The reel's shots for a given length, and the text beats spread across it.
export function reelPlan(idea, seconds) {
  const s = STORIES[idea.id]?.story
  if (!s) return { shots: [], beats: idea.beats, moves: [] }
  const phases = PHASES[seconds] || PHASES[20].slice(0, Math.max(1, Math.round(seconds / 5)))
  const shots = phases.map((p) => `${s[p].shot}, ${FRAMING[p]}`)
  // a 5 s reel still opens on the hook line, then lands on the solution
  const beats = seconds <= 5 ? [s.hook.text, s.solution.text] : phases.map((p) => s[p].text)
  const moves = phases.map((p, i) => (i < phases.length - 1 ? TRAVEL[p] : LAST_MOVE[p]))
  return { shots, beats, moves }
}

// Pick the big word for one post, skipping words used recently.
const RECENT_KEY = 'ethereal-recent-words'
export function pickWord(idea, fallback) {
  const words = STORIES[idea.id]?.words || [fallback]
  let recent = []
  try {
    recent = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]')
  } catch {}
  const word = words.find((w) => !recent.includes(w)) || words[Math.floor(Math.random() * words.length)]
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([word, ...recent.filter((w) => w !== word)].slice(0, 12)))
  } catch {}
  return word
}
