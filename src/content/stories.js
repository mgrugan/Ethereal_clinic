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
  'medium close shot, the subject centered with open space all around so the camera can circle them, a few soft out-of-focus objects near the edges of the frame for depth'

// Rules every part repeats, so the model keeps one world while the camera moves.
const ONE_TAKE =
  'the camera never stops moving, one unbroken shot, the room, the person and the light stay exactly the same, only the camera moves through the space'

// The camera path, part by part. Big, specific 3D moves (orbits, swoops,
// crane up), the kind a gimbal or drone operator would do, not a slow zoom.
const ORBIT =
  'Orbit shot: the camera sweeps in a wide 180 degree arc around the subject, from the front, past three-quarter, to full profile, while dollying in close, strong parallax as foreground objects slide past the lens'
const SWOOP =
  'The camera keeps circling past the profile, then swoops down and in to a close-up of the hands and the product, quick rack focus'
const PATH = {
  5: ['Orbit shot: the camera circles 90 degrees around the subject, from the front to three-quarter profile, while pushing in close, strong parallax, fast confident gimbal move'],
  10: [ORBIT],
  15: [ORBIT, SWOOP],
  20: [ORBIT, `${SWOOP}, then cranes up high and pulls back fast to reveal the whole room from above`],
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
