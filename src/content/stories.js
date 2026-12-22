// Reel planning and big-word picking, from each idea's own `story` and
// `words` (see ideas.js).
//
// Shorter reels use fewer text beats:
//   5 s  -> solution (with the hook as the opening line)
//   10 s -> problem, solution
//   15 s -> hook, problem, solution
//   20 s -> hook, problem, solution, result

// A reel is one scene filmed in one unbroken camera move, like a gimbal shot
// through a real room. The story (hook, problem, solution, result) is told
// by the text; the picture never cuts or turns into a different scene.
//
// The scene is the idea's solution shot (the treatment or the product), made
// as one wide photo with room around it so the camera has space to travel.
// The clip is made in parts (10 s, or 5 s), each starting on the last frame
// of the one before, so the move carries on with no seam.
const PHASES = { 5: ['solution'], 10: ['problem', 'solution'], 15: ['hook', 'problem', 'solution'], 20: ['hook', 'problem', 'solution', 'result'] }
const PARTS = { 5: [5], 10: [10], 15: [10, 5], 20: [10, 10] }

const SCENE_FRAMING =
  'wide shot of the whole scene with real depth: soft out-of-focus foreground elements near the lens, the subject in the middle ground, the room behind, space around the subject for the camera to move'

// Rules every part repeats, so the model keeps one world.
const ONE_TAKE =
  'one unbroken real-time shot in the same room, the same person and the same lighting throughout, nothing appears, disappears or changes shape, natural small movements only (breathing, a slow blink, hands moving gently)'

// The camera path, part by part. Later parts carry on the earlier move.
const PATH = {
  5: ['the camera slowly dollies in while arcing a little to the right, foreground elements sliding past the lens, parallax depth, smooth gimbal move'],
  10: ['the camera slowly dollies in while arcing around the subject from the front three-quarter view toward the side, foreground elements sliding past the lens, parallax depth, smooth gimbal move'],
  15: [
    'the camera slowly dollies in while arcing around the subject from the front three-quarter view toward the side, foreground elements sliding past the lens, parallax depth, smooth gimbal move',
    'the camera carries on the same slow arc, then gently tilts down and eases in toward the hands and the product, soft rack focus, smooth gimbal move',
  ],
  20: [
    'the camera slowly dollies in while arcing around the subject from the front three-quarter view toward the side, foreground elements sliding past the lens, parallax depth, smooth gimbal move',
    'the camera carries on the same slow arc past the subject, eases in on the hands and the product with a soft rack focus, then slowly rises and pulls back to show the calm room, smooth gimbal move',
  ],
}

export const reelParts = (seconds) => PARTS[seconds] || PARTS[10]

export function reelPlan(idea, seconds) {
  const s = idea.story
  const parts = reelParts(seconds)
  if (!s) return { scene: idea.scene, beats: idea.beats, moves: PATH[seconds] || PATH[10], parts, product: idea.product || null }
  const phases = PHASES[seconds] || PHASES[10]
  const beats = seconds <= 5 ? [s.hook.text, s.solution.text] : phases.map((p) => s[p].text)
  return {
    scene: `${s.solution.shot}, ${SCENE_FRAMING}`,
    beats,
    moves: (PATH[seconds] || PATH[10]).map((m) => `${m}, ${ONE_TAKE}`),
    parts,
    // the real product photo goes along when the solution shows it
    product: (s.solution.product && idea.product) || null,
  }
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
