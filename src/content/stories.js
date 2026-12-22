// Reel planning and big-word picking, from each idea's own `story` and
// `words` (see ideas.js).
//
// Shorter reels use fewer story beats:
//   5 s  -> solution (with the hook as the opening line)
//   10 s -> problem, solution
//   15 s -> hook, problem, solution
//   20 s -> hook, problem, solution, result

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
  const s = idea.story
  if (!s) return { shots: [], beats: idea.beats, moves: [], products: [] }
  const phases = PHASES[seconds] || PHASES[20].slice(0, Math.max(1, Math.round(seconds / 5)))
  const shots = phases.map((p) => `${s[p].shot}, ${FRAMING[p]}`)
  // a 5 s reel still opens on the hook line, then lands on the solution
  const beats = seconds <= 5 ? [s.hook.text, s.solution.text] : phases.map((p) => s[p].text)
  const moves = phases.map((p, i) => (i < phases.length - 1 ? TRAVEL[p] : LAST_MOVE[p]))
  // which shots show the real product (its photo goes to the image model)
  const products = phases.map((p) => (s[p].product && idea.product) || null)
  return { shots, beats, moves, products }
}

// Pick the big word for one post, skipping words used recently.
const RECENT_KEY = 'ethereal-recent-words'
export function pickWord(idea, fallback) {
  const words = idea.words?.length ? idea.words : [fallback]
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
